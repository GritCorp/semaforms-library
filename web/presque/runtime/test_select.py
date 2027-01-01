"""Exercise the actual HTTP and child-process path with two simulated model packages."""
import tempfile, os, sys, time, socket, struct, json, io, wave
from pathlib import Path
from unittest.mock import patch
import test_studio
from engines import Engines
from room import pad

class Selector(test_studio.TestServer):
    def test_select(self):
        lab=self.server.lab
        m=lab.speech=Engines()
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            for mode in ('pocket','voxtral'):
                env=root/('.env-'+mode)
                (env/'bin').mkdir(parents=True)
                (env/'bin/python').symlink_to(sys.executable)
                (env/'ready').touch()
            (root/'pocket_tts.py').write_text("""
import numpy as np
class TTSModel:
    sample_rate=24000
    @staticmethod
    def load_model(language):
        assert language=='french'
        return TTSModel()
    def get_state_for_audio_prompt(self,v):return v
    def generate_audio(self,v,t):return self
    def detach(self):return self
    def cpu(self):return self
    def numpy(self):return np.sin(np.arange(8400)*.05)
""")
            mlx=root/'mlx_audio'/'tts';mlx.mkdir(parents=True)
            (mlx/'utils.py').write_text("""
import numpy as np
from types import SimpleNamespace
def load(path):return Model()
class Model:
    tokenizer=True
    def generate(self,**params):
        assert params['voice'] in ['fr_female','fr_male']
        yield SimpleNamespace(audio=np.sin(np.arange(9600)*.05),sample_rate=24000)
""")
            w=root/'voxtral-4bit';(w/'voice_embedding').mkdir(parents=True)
            for f in ('model.safetensors','config.json','tekken.json','voice_embedding/fr_female.safetensors','voice_embedding/fr_male.safetensors'):(w/f).touch()
            def post(path,d={}):
                status,data=self.request('/'+path,d)
                self.assertEqual(status,200,(path,data[:60]))
                return json.loads(data) if data.startswith(b'{') else data
            def ready():
                for _ in range(120):
                    r=post('room')
                    if r['state']=='ready' and r['inputState']=='ready':return r
                    time.sleep(.05)
                self.fail(str(r))
            try:
                self.assertEqual(post('room')['mode'],'recorded')
                self.assertEqual(self.request('/engine',{'mode':'mac'})[0],400)
                self.assertEqual(self.request('/engine',{'mode':'pocket'})[0],412)
                self.assertEqual(self.request('/engine',{'mode':'voxtral'},'http://invalid.local')[0],403)
                with patch('engines.HOME',root),patch.dict(os.environ,{'PRESQUE_HOME':tmp,'PYTHONPATH':tmp}):
                    for mode,count in [('pocket',8400),('voxtral',9600)]:
                        post('engine',dict(mode=mode));info=ready()
                        self.assertEqual(info['mode'],mode)
                        for v in 'AB':
                            d=dict(voice=v,text='Pour qui ?',mode=mode,generation=info['generation'])
                            wav=post('speech',d)
                            with wave.open(io.BytesIO(wav)) as f:self.assertEqual(f.getnframes(),count)
                            self.assertEqual(self.request('/speech',{**d,'generation':-1})[0],409)
                        self.assertTrue(post('audition',dict(generation=info['generation'])).startswith(b'RIFF'))
                    self.assertFalse(post('led',dict(enabled=False))['led'])
                    post('inputs',dict(mode='osc',micro=False))
                    self.assertFalse(ready()['present'])
                    with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as sender:
                        sender.sendto(pad('/presence')+pad(',i')+struct.pack('>i',1),('127.0.0.1',9010))
                    time.sleep(.1)
                    self.assertTrue(ready()['present'])
                    post('inputs',dict(mode='essai',micro=False))
                    self.assertTrue(ready()['present'])
                    self.assertEqual(post('engine',dict(mode='recorded'))['mode'],'recorded')
            finally:
                if lab.sensor:lab.sensor.close()
                m.close()
