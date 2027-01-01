"""Local presence receiver, optional human detector and gap-only microphone."""
import time
import socket
import os
import struct
import threading
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent
CFG=json.loads((ROOT/'config.json').read_text())
ASR=Path(os.environ.get("PRESQUE_HOME",ROOT))/'reconnaissance'

os.environ["HF_HUB_OFFLINE"]="1"
os.environ["HF_HUB_DISABLE_TELEMETRY"]="1"

def pad(s):
    data = s.encode()+b"\0"
    return data+bytes(-len(data)%4)

def packet(address,value):
    return pad(address)+pad(",i")+struct.pack(">i",value)

def decode(data):
    if data.startswith(b"#bundle\x00"):
        pos=16
        while pos+4<=len(data):
            size = int.from_bytes(data[pos:pos+4],"big")
            pos+=4
            if not size or size>len(data)-pos: break
            msg = data[pos:pos+size]
            if not msg.startswith(b"#bundle"):
                yield from decode(msg)
            pos+=size
    elif data.startswith(pad("/presence")):
        data = data[len(pad("/presence")):]
        if len(data)==8 and data[:4] in (pad(",i"),pad(",f")):
            value = struct.unpack(">i" if data[1]==105 else ">f",data[4:])[0]
            if 0<=value<=1: yield value>=.5
        elif data in (pad(",T"),pad(",F")):
            yield data==pad(",T")

class Presence:
    until = 0
    def __init__(self,mode):
        self.closed=threading.Event()
        self.sock=None
        self.thread=None
        if mode=="essai":
            self.until = float("inf")
        elif mode=="osc":
            s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
            s.bind(("127.0.0.1",CFG["presence_port"]))
            self.sock=s
            s.settimeout(.3)
            self.thread=threading.Thread(target=self.receive,args=(s,),daemon=True)
            self.thread.start()
        else:
            import cv2
            camera = cv2.VideoCapture(CFG["camera_index"])
            if not camera.isOpened(): raise RuntimeError("Caméra inaccessible")
            self.thread=threading.Thread(target=self.detect,args=(cv2,camera),daemon=True)
            self.thread.start()
    def close(self):
        self.closed.set()
        if self.sock:self.sock.close()
        if self.thread:self.thread.join(timeout=1.5)

    def receive(self,s):
        while not self.closed.is_set():
            try:msg=s.recvfrom(65535)[0]
            except socket.timeout:continue
            except OSError:return
            for state in decode(msg):
                self.until=time.monotonic()+CFG['presence_timeout'] if state else 0
    def detect(self,cv2,cam):
        hog = cv2.HOGDescriptor()
        hog.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())
        hits=0
        try:
            while not self.closed.is_set():
                ok,frame=cam.read()
                if not ok:
                    self.until=0
                    time.sleep(.5)
                    continue
                h,w=frame.shape[:2]
                small=cv2.resize(frame,(640,round(640*h/w)))
                boxes,_=hog.detectMultiScale(small,winStride=(8,8),padding=(8,8),scale=1.06)
                hits=hits+1 if len(boxes) else 0
                if hits>=2: self.until=time.monotonic()+CFG['camera_hold']
                time.sleep(.14)
        finally:
            cam.release()
    def active(self):
        return not self.closed.is_set() and time.monotonic()<self.until
    def wait(self,delay):
        end=time.monotonic()+delay
        while self.active():
            left=end-time.monotonic()
            if left<=0: return True
            time.sleep(min(left,.06))
        return False

def transcribe(x):
    import mlx_whisper
    if not ASR.is_dir(): raise RuntimeError("Préparer le micro avant la séance.")
    result=mlx_whisper.transcribe(x,path_or_hf_repo=str(ASR),language="fr",
        condition_on_previous_text=False,temperature=0.0,verbose=None)
    for segment in result["segments"]:
        if segment["no_speech_prob"]<.4 and segment["avg_logprob"]>-.85:
            return segment["text"]

def listen(sd,sensor):
    import numpy as np
    device=CFG["input_device"]
    rate=int(sd.query_devices(device,"input")["default_samplerate"])
    n=round(rate*CFG["listen_seconds"])
    data=sd.rec(n,samplerate=rate,device=device,channels=1,dtype="float32",blocking=False)
    try:
        if not sensor.wait(n/rate):
            sd.stop()
            return None
        sd.wait()
        if not sensor.active(): return None
        x=data[:,0]
        if np.sqrt(np.mean(x*x))<CFG["minimum_rms"]: return None
        from scipy.signal import resample_poly
        audio=resample_poly(x,16000,rate).astype("float32")
        try: return transcribe(audio)
        finally: audio.fill(0)
    finally:
        data.fill(0)

