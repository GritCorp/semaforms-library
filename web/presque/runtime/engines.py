"""One resident neural engine. Each runs in its own Python environment."""
from pathlib import Path
import json, os, subprocess, threading, traceback, sys, socket, struct
from contextlib import closing

ROOT=Path(__file__).resolve().parent
HOME=Path(os.environ.get("PRESQUE_HOME",ROOT))
LABELS={'pocket':'Pocket TTS','voxtral':'Mistral Voxtral'}
def send(sock,b):
    sock.sendall(struct.pack('!I',len(b))+b)
def receive(sock):
    def read(n):
        data=bytearray()
        while len(data)<n:
            part=sock.recv(n-len(data))
            if not part:raise EOFError('Voice worker stopped')
            data.extend(part)
        return bytes(data)
    n=struct.unpack('!I',read(4))[0]
    if n>8000000:raise ValueError('Unexpected audio length')
    return read(n)

def worker(sock,mode):
    from studio import Speech
    model=Speech(mode)
    # Verify both voice presets can produce actual PCM offline before enabling Sound.
    for side,line in [('A','Tu es là ?'),('B','Oui.')]:
        if not model.render(side,line).startswith(b'RIFF'):raise RuntimeError('No WAV')
    send(sock,json.dumps(model.names).encode())
    while True:
        try:side,text=json.loads(receive(sock))
        except EOFError:return
        try:send(sock,model.render(side,text))
        except Exception:
            traceback.print_exc()
            send(sock,b'')

class Engines:
    def __init__(self):
        self.mode='recorded'
        self.names={'A':'Elle','B':'Lui'}
        self.generation=0
        self.state='ready'
        self.lock=threading.RLock()
        self.process=self.channel=None
        self.cancelled=False
    def remember(self):
        if 'PRESQUE_HOME' not in os.environ:return
        try:(HOME/'last-model').write_text(self.mode)
        except OSError:pass
    def resume(self):
        try:mode=(HOME/'last-model').read_text().strip()
        except OSError:return
        if mode in LABELS and self.installed(mode):self.select(mode,False)
    def installed(self,mode):
        env=HOME/('.env-'+mode)
        return (env/'ready').is_file() and (env/'bin/python').is_file()
    def close_worker(self):
        if self.channel:self.channel.close()
        if self.process and self.process.poll() is None:
            self.process.terminate()
            try:self.process.wait(timeout=3)
            except subprocess.TimeoutExpired:self.process.kill();self.process.wait()
        self.channel=self.process=None
    def close(self):
        with self.lock:
            self.cancelled=True
            self.close_worker()
    def status(self):
        with self.lock:
            if self.state=='ready' and self.process and self.process.poll() is not None:
                self.state='error'
            return dict(mode=self.mode,state=self.state,generation=self.generation,
                name=LABELS.get(self.mode,'Recorded · Elle + Lui'),
                installed=[m for m in LABELS if self.installed(m)],
                voices=[dict(id=k,name=v) for k,v in self.names.items()])
    def select(self,mode,install,repair=False):
        if mode not in ('pocket','voxtral','recorded'):return 400
        with self.lock:
            if self.state in ('setup','loading'):return 409
            setup=mode!='recorded' and (repair or not self.installed(mode))
            if setup and install is not True:return 412
            self.generation+=1
            self.mode=mode
            self.close_worker()
            if mode=='recorded':
                self.remember()
                self.names={'A':'Elle','B':'Lui'}
                self.state='ready'
            else:
                self.names={}
                self.state='setup' if setup else 'loading'
                threading.Thread(target=self.start,args=(mode,setup),daemon=True).start()
        return 200
    def start(self,mode,setup):
        try:
            if setup:subprocess.run(['/bin/bash','setup.sh',mode],cwd=ROOT,check=True)
            with self.lock:
                if self.cancelled:return
                self.state='loading'
                self.channel,child=socket.socketpair()
                self.channel.settimeout(240)
                with closing(child):
                    self.process=subprocess.Popen([str(HOME/('.env-'+mode)/'bin/python'),str(ROOT/'engines.py'),mode,str(child.fileno())],
                        pass_fds=(child.fileno(),),cwd=ROOT,env=dict(os.environ,HF_HUB_OFFLINE='1'))
            names=json.loads(receive(self.channel))
            if set(names)!={'A','B'}:raise ValueError('Expected two voice presets')
            with self.lock:
                self.remember()
                self.names=names
                self.state='ready'
            print(LABELS[mode],'ready · both voices verified',flush=True)
        except Exception:
            traceback.print_exc()
            with self.lock:
                self.close_worker()
                self.state='error'
    def render(self,voice,text):
        if self.state!='ready' or self.mode=='recorded':raise ValueError('No live model')
        try:
            send(self.channel,json.dumps([voice,text]).encode())
            data=receive(self.channel)
        except (OSError,EOFError,ValueError):
            with self.lock:
                self.close_worker()
                self.state='error'
            raise
        if not data.startswith(b'RIFF'):raise ValueError('Voice rendering failed')
        return data
if __name__=='__main__':
    with socket.socket(fileno=int(sys.argv[2])) as connection:worker(connection,sys.argv[1])
