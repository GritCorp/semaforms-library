"""Private Presque voice audition. Each engine runs in a separate environment."""
import io
import os
import wave
import time
import sys
import tempfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor


import os
ROOT=Path(__file__).resolve().parent
HOME=Path(os.environ.get("PRESQUE_HOME",ROOT))
MODEL='mlx-community/Voxtral-4B-TTS-2603-mlx-4bit'
WEIGHTS=HOME/'voxtral-4bit'
CAST={'A':'fr_female','B':'fr_male'}
# Deliberately unequal pauses, identical across the two engines.
LINES=(
    ('A','Tu laisses toujours une chaise vide.',.88),
    ('B','Ah bon ? Tu avais remarqué ?',.47),
    ('A','Oui. Même quand on est seuls.',1.76),
    ('B','Quand j’étais petit, on mettait une assiette de plus.',.77),
    ('A','Pour qui ?',2.23),
    ('B','Je sais pas. Un soir, je l’ai enlevée.',.60),
    ('A','Et alors ?',1.42),
    ('B','Ma mère a continué à servir à cet endroit-là.',1.4),
)

def check_files(folder):
    for name in ['config.json','tekken.json',*['voice_embedding/'+v+'.safetensors' for v in CAST.values()]]:
        if not (folder/name).is_file():
            raise FileNotFoundError('Missing Voxtral file '+name+'. Repeat setup.')
    if not any(folder.glob('*.safetensors')):
        raise FileNotFoundError('Missing Voxtral weights. Repeat setup.')

def pcm_wav(series,sr):
    import numpy as np
    x=np.asarray(series,dtype=np.float32).reshape(-1).copy()
    if not .1*sr<len(x)<32*sr or not np.isfinite(x).all():
        raise ValueError('Invalid or overlong take')
    x-=x.mean()
    peak=float(np.max(abs(x)))
    if peak<.0001:raise ValueError('Silent take')
    # Preserve quiet attacks, breaths and word endings. Remove only long edge silence.
    idx=np.flatnonzero(abs(x)>peak*.006)
    x=x[max(0,idx[0]-round(.11*sr)):idx[-1]+1+round(.18*sr)]
    active=x[abs(x)>peak*.035]
    gain=min(.83/peak,.105/max(.001,float(np.sqrt(np.mean(active**2)))))
    x*=gain
    n=min(round(sr*.004),len(x)//2)
    if n:
        fade=np.linspace(0,1,n)
        x[:n]*=fade
        x[-n:]*=fade[::-1]
    out=io.BytesIO()
    with wave.open(out,'wb') as f:
        f.setparams((1,2,sr,0,'NONE',''))
        f.writeframes(np.rint(x*32767).astype('<i2').tobytes())
    return out.getvalue()

def synthesize(model,letter,text):
    import numpy as np
    chunks=[]
    for result in model.generate(text=text,voice=CAST[letter],max_tokens=350,stream=False):
        if getattr(result,'sample_rate',24000)!=24000:
            raise ValueError('Unexpected Voxtral sample rate')
        chunks.append(np.array(result.audio,dtype=np.float32).reshape(-1))
    if not chunks:raise ValueError('Empty Voxtral take')
    return pcm_wav(np.concatenate(chunks),24000)

class Voxtral:
    def __init__(self):
        # Load and infer on a single MLX thread even when the HTTP client reconnects.
        check_files(WEIGHTS)
        self.worker=ThreadPoolExecutor(max_workers=1,thread_name_prefix='presque')
        self.model=self.worker.submit(self.load).result()
    @staticmethod
    def load():
        from mlx_audio.tts.utils import load
        # Validate by synthesizing both presets in the worker, not by inspecting private fields.
        return load(str(WEIGHTS))
    def render(self,v,text):
        return self.worker.submit(synthesize,self.model,v,text).result()

def audition(speech,folder,guard):
    folder.mkdir(exist_ok=True,parents=True)
    total=0
    chunks=[]
    for k,(v,t,pause) in enumerate(LINES):
        if not guard(t):raise ValueError('Line excluded. Check the vocabulary.')
        print(f'{v}   {t}',flush=True)
        start=time.monotonic()
        data=speech.render(v,t)
        elapsed=time.monotonic()-start
        with wave.open(io.BytesIO(data),'rb') as f:
            if (f.getframerate(),f.getsampwidth(),f.getnchannels())!=(24000,2,1):
                raise ValueError('Expected mono 24 kHz PCM')
            count=f.getnframes()
            chunks.extend((f.readframes(count),bytes(2*round(24000*pause))))
        total+=count/24000
        print(f'    {elapsed:.2f} s to render {count/24000:.2f} s of speech',flush=True)
    if not all(guard(t) for _,t,_ in LINES):raise ValueError('Exclusions changed')
    with tempfile.NamedTemporaryFile(prefix='Presque-'+speech.mode+'-',suffix='.wav',dir=folder,delete=False) as outf:
        with wave.open(outf,'wb') as f:
            f.setparams((1,2,24000,0,'NONE',''))
            f.writeframes(b''.join(chunks))
        result=Path(outf.name)
    with wave.open(str(result)) as f:
        assert f.getnframes()==sum(map(len,chunks))//2
    print('Saved',result,flush=True)
    return result

if __name__=='__main__':
    mode,cmd=sys.argv[1:3]
    assert mode in ('pocket','voxtral')
    if cmd=='setup':
        if mode=='voxtral':
            from huggingface_hub import snapshot_download
            snapshot_download(repo_id=MODEL,local_dir=str(WEIGHTS))
            check_files(WEIGHTS)
        else:
            from voix import Voix
            Voix()
    elif cmd=='listen':
        os.environ['HF_HUB_OFFLINE']='1'
        from studio import Speech,safe
        audition(Speech(mode),ROOT.parent/'Auditions',safe)
    else:raise SystemExit('Choose setup or listen')
