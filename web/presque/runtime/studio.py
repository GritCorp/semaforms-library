"""Loopback-only speech source for the private VOX-01 Canvas."""
from engines import Engines
import sys, traceback, time
import argparse, io, json, os, re, socket, subprocess
import tempfile, threading, unicodedata, wave, webbrowser
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
os.environ['HF_HUB_DISABLE_TELEMETRY']='1'
os.environ['HF_HUB_OFFLINE']='1'
ROOT=Path(__file__).resolve().parent
CFG=json.loads((ROOT/'config.json').read_text())
INDEX=ROOT.parent/'Presque.html'
def normalize(s):
    s=unicodedata.normalize("NFD",s.lower().replace("œ","oe"))
    return ' '.join(re.findall('[a-z]+',''.join(c for c in s if not unicodedata.combining(c))))
def bans():
    return (ROOT/'interdits.txt').read_text(encoding="utf-8")
def safe(text):
    test=" "+normalize(text)+" "
    for line in bans().splitlines():
        x=line.strip()
        if not x or x.startswith('#'):continue
        if ' '+normalize(x)+('' if x.endswith('*') else ' ') in test:return False
    return True
def french_voices():
    result=subprocess.run(['/usr/bin/say','-v','?'],capture_output=True,check=True,encoding="utf-8")
    voices={}
    for line in result.stdout.splitlines():
        row=re.match(r"^(.+?)\s+fr[_-][A-Z]{2}\s+",line)
        if row:voices[row[1].strip()]=row[1].strip()
    return voices
class Speech:
    def __init__(self,mode):
        self.mode=mode
        if mode=='voxtral':
            from casting import Voxtral
            self.synth=Voxtral()
            self.names={'A':'Femme · FR','B':'Homme · FR'}
        elif mode=='mac':
            self.names=french_voices()
            if len(self.names)<2:raise ValueError("Install two French system voices in macOS Accessibility, or use option 2 for Pocket TTS.")
        else:
            from voix import Voix
            self.synth=Voix()
            self.names={k:CFG[k].replace('_',' ').title() for k in 'AB'}
    def render(self,voice,text):
        if self.mode=='voxtral':return self.synth.render(voice,text)
        if self.mode=='mac':
            with tempfile.TemporaryDirectory() as tmp:
                out=Path(tmp)/'line.wav'
                subprocess.run(['/usr/bin/say','-v',self.names[voice],'-o',str(out),'--file-format=WAVE','--data-format=LEI16@24000'],input=text,encoding="utf-8",check=True,timeout=40)
                return out.read_bytes()
        m=self.synth.model
        samples=m.generate_audio(self.synth.states[voice],text).detach().cpu().numpy()
        from casting import pcm_wav
        return pcm_wav(samples,m.sample_rate)

class Studio:
    def __init__(self,speech,mode='essai',micro=False):
        self.speech=speech
        self.room_mode=mode
        self.input_status='ready'
        self.input_message=''
        self.input_lock=threading.Lock()
        self.led_on=True
        self.last_seen=time.monotonic()
        self.micro=micro
        self.sensor=None
        self.voiceLock=threading.Lock()
        self.micLock=threading.Lock()
        self.led=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
        self.words={normalize(x.split('|')[0].replace('’',' ').split()[-1]) for x in (ROOT/'monde.txt').read_text().splitlines() if x and not x.startswith('#')}
        if micro or mode!='essai':
            from room import Presence
            self.sensor=Presence(mode)
        if micro:
            from room import transcribe
            import numpy as np
            transcribe(np.zeros(64000,dtype=np.float32))
    def present(self):return self.input_status=='ready' and (self.sensor is None or self.sensor.active())
    def configure(self,mode,micro):
        if mode not in ('essai','osc','camera') or type(micro)!=bool:return 400
        if not self.input_lock.acquire(False):return 409
        self.input_status='busy'
        self.input_message='Preparing room'
        self.room_mode=mode
        self.micro=False
        if self.sensor:self.sensor.close()
        self.sensor=None
        threading.Thread(target=self.prepare_inputs,args=(mode,micro),daemon=True).start()
        return 200
    def prepare_inputs(self,mode,micro):
        try:
            from room import Presence,ASR
            env=dict(os.environ)
            env.pop('HF_HUB_OFFLINE',None)
            deps=[]
            if mode=='camera' and not (Path(sys.prefix)/'.camera-ready').exists():deps.append('opencv-python-headless>=4.10,<5')
            if micro and not (Path(sys.prefix)/'.micro-ready').exists():
                deps.extend(['mlx-whisper','sounddevice','numpy','scipy','huggingface_hub'])
            if deps:
                self.input_message='Installing room tools'
                subprocess.run([sys.executable,'-m','pip','install',*deps],env=env,check=True)
            if micro:
                self.input_message='Preparing local French recognition'
                if not (Path(sys.prefix)/'.micro-ready').exists():
                    subprocess.run([sys.executable,str(ROOT/'voix.py'),'micro'],env=env,check=True)
                import sounddevice as sd
                sd.query_devices(CFG['input_device'],'input')
                (Path(sys.prefix)/'.micro-ready').touch()
            if time.monotonic()-self.last_seen>15:raise RuntimeError('No open studio')
            if mode!='essai' or micro:self.sensor=Presence(mode)
            if mode=='camera':(Path(sys.prefix)/'.camera-ready').touch()
            self.micro=micro
            self.input_status='ready'
            self.input_message=''
        except Exception as exc:
            traceback.print_exc()
            self.input_status='error'
            self.input_message='Input unavailable. Check permissions or choose Studio.'
        finally:self.input_lock.release()
    def unattended(self):
        while True:
            time.sleep(3)
            if (self.sensor or self.micro) and time.monotonic()-self.last_seen>15:
                self.configure('essai',False)
    def hear(self,tail):
        if not self.micro or not self.present() or not self.micLock.acquire(blocking=False):return ''
        try:
            import sounddevice as sd
            from room import listen
            sensor=self.sensor
            if not sensor.wait(max(CFG["reverb_tail"],min(7,float(tail))*.74)):return ''
            if not self.micro or sensor is not self.sensor:return ''
            text=listen(sd,sensor)
            if not self.present() or not text:return ''
            return next((w for w in normalize(text).split() if w in self.words and safe(w)),'')
        except Exception as exc:
            self.micro=False
            self.input_message='Microphone stopped. Check input permission.'
            print('Microphone off ·',type(exc).__name__)
            return ''
        finally:self.micLock.release()
    def light(self,who,value):
        if who not in ('A','B') or type(value)!=int or value not in (0,1):return
        if CFG['led_osc_port'] and (self.led_on or not value):
            from struct import pack
            packet=b'/voix/'+who.encode()+b'\0,i\0\0'+pack('>i',value)
            self.led.sendto(packet,('127.0.0.1',CFG['led_osc_port']))
    def status(self):
        if isinstance(self.speech,Engines):
            return dict(micro=self.micro,present=self.present(),ban=bans(),switchable=True,roomMode=self.room_mode,
                inputState=self.input_status,inputMessage=self.input_message,led=self.led_on,**self.speech.status())
        return dict(mode=self.speech.mode,state='ready',generation=0,switchable=False,micro=self.micro,present=self.present(),name={'voxtral':'Voxtral · FR','pocket':'Pocket TTS','mac':'macOS · local'}[self.speech.mode],ban=bans(),
                    voices=[dict(id=k,name=v) for k,v in self.speech.names.items()])

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def send(self,data,content='application/json',code=200):
        if not isinstance(data,bytes):data=json.dumps(data).encode()
        self.send_response(code)
        for k,v in [('Content-Type',content),('Content-Length',str(len(data))),('Cache-Control','no-store'),('X-Content-Type-Options','nosniff'),('X-Frame-Options','DENY')]:
            self.send_header(k,v)
        self.end_headers()
        try:self.wfile.write(data)
        except (BrokenPipeError,ConnectionResetError):pass
    def valid(self):return self.headers.get("Host")=='127.0.0.1:'+str(self.server.server_port)
    def do_GET(self):
        if not self.valid():return self.send({},code=403)
        if self.path=='/presque-version':return self.send(b'presque-03','text/plain')
        if self.path=='/':
            page=INDEX.read_text().replace('connect-src \'none\'',"connect-src 'self'").replace('<html data-presque','<html data-studio data-presque')
            texts={key:(ROOT/(key+'.txt')).read_text(encoding='utf-8') for key in ('monde','interdits','regles','pensees','notions')}
            embedded=json.dumps(texts,ensure_ascii=True).replace('<',r'\u003c')
            page=re.sub('^const DONNEES=.*$',lambda match:'const DONNEES='+embedded+';',page,count=1,flags=re.M)
            return self.send(page.encode(),'text/html; charset=utf-8')
        if self.path in ['/spectral-worklet.js','/chaotic-worklet.js']:
            return self.send((ROOT/self.path[1:]).read_bytes(),'text/javascript')
        return self.send({},code=404)
    def do_POST(self):
        if not self.valid() or self.headers.get('Origin')!='http://'+self.headers['Host'] or self.headers.get('X-Presque')!='1' or self.headers.get_content_type()!='application/json':
            return self.send({},code=403)
        lab=self.server.lab
        try:
            length=int(self.headers.get("Content-Length",0))
            if not 0<length<=4096:return self.send({},code=413)
            d=json.loads(self.rfile.read(length))
            if not isinstance(d,dict):return self.send({},code=400)
            if self.path=='/room':
                lab.last_seen=time.monotonic()
                return self.send(lab.status())
            if self.path=='/inputs' and isinstance(lab.speech,Engines):
                code=lab.configure(d.get('mode'),d.get('micro'))
                return self.send(lab.status(),code=code)
            if self.path=='/led':
                if type(d.get('enabled'))!=bool:return self.send({},code=400)
                lab.led_on=d['enabled']
                if not lab.led_on:
                    for side in 'AB':lab.light(side,0)
                return self.send(lab.status())
            if self.path=='/audition' and isinstance(lab.speech,Engines):
                with lab.voiceLock:
                    if lab.speech.mode=='recorded' or lab.speech.state!='ready' or d.get('generation')!=lab.speech.generation or lab.room_mode!='essai' or lab.micro:return self.send({},code=409)
                    from casting import audition
                    with tempfile.TemporaryDirectory() as tmp:
                        data=audition(lab.speech,Path(tmp),safe).read_bytes()
                return self.send(data,'audio/wav')
            if self.path=='/light':
                lab.light(d.get('who'),d.get('value'))
                return self.send({})
            if self.path=='/hear':return self.send(dict(word=lab.hear(d.get('tail',0))))
            if self.path=='/engine' and isinstance(lab.speech,Engines):
                with lab.voiceLock:
                    code=lab.speech.select(d.get('mode'),d.get('install'),d.get('repair') is True)
                return self.send(lab.status(),code=code)
            if self.path=='/speech':
                t,v=d.get('text'),d.get('voice')
                if v not in lab.speech.names or not isinstance(t,str) or not 1<=len(t)<=180 or not safe(t) or '[' in t or ']' in t or not lab.present():return self.send({},code=400)
                with lab.voiceLock:
                    if isinstance(lab.speech,Engines) and (d.get('generation')!=lab.speech.generation or d.get('mode')!=lab.speech.mode or lab.speech.state!='ready'):
                        return self.send({},code=409)
                    if not lab.present():return self.send({},code=409)
                    b=lab.speech.render(v,t)
                if not safe(t) or not lab.present():return self.send({},code=409)
                return self.send(b,'audio/wav')
            return self.send({},code=404)
        except Exception as exc:
            print('Local synthesis ·',type(exc).__name__,str(exc),flush=True)
            return self.send({},code=500)

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('voice',choices=['studio','pocket','voxtral'])
    args.add_argument('mode',choices=['essai','osc','camera'],default='essai',nargs='?')
    args.add_argument('--micro',action='store_true')
    opt=args.parse_args()
    print('Preparing voices…',flush=True)
    lab=Studio(Engines() if opt.voice=='studio' else Speech(opt.voice),opt.mode,opt.micro)
    with ThreadingHTTPServer(('127.0.0.1',8743),Handler) as server:
        server.lab=lab
        if isinstance(lab.speech,Engines):lab.speech.resume()
        threading.Thread(target=lab.unattended,daemon=True).start()
        print('http://127.0.0.1:8743/ · Enable Sound in Canvas. Ctrl+C to stop.',flush=True)
        webbrowser.open('http://127.0.0.1:8743/')
        try:server.serve_forever()
        except KeyboardInterrupt:pass
        finally:
            for k in 'AB':lab.light(k,0)
            if isinstance(lab.speech,Engines):lab.speech.close()
            if lab.sensor:lab.sensor.close()
            lab.led.close()
