import unittest, tempfile, time, io, wave
from pathlib import Path
import numpy as np
from unittest.mock import patch
from types import SimpleNamespace
import casting as c
from studio import Speech,Studio,safe

class Engine:
    def __init__(self):self.calls=[]
    def generate(self,**params):
        self.calls.append(params)
        for k in range(2):
            yield SimpleNamespace(audio=np.sin(np.arange(6000)*.05)[None,:],sample_rate=24000)

class CastingTests(unittest.TestCase):
    def test_matched(self):
        for mode in ('pocket','voxtral'):
            with tempfile.TemporaryDirectory() as tmp:
                mock=Engine()
                s=SimpleNamespace(mode=mode,render=lambda v,t:c.synthesize(mock,v,t))
                path=c.audition(s,Path(tmp),safe)
                self.assertIn(mode,path.name)
                with wave.open(str(path)) as f:
                    self.assertEqual(f.getframerate(),24000)
                    self.assertEqual(f.getnchannels(),1)
                    self.assertEqual(f.getnframes(),sum(12000+round(p*24000) for v,t,p in c.LINES))
                self.assertEqual([x['voice'] for x in mock.calls],['fr_female','fr_male']*4)
                self.assertEqual([x['text'] for x in mock.calls],[t for _,t,_ in c.LINES])
                with self.assertRaises(ValueError):c.audition(s,Path(tmp),lambda t:False)
    def test_voxtral(self):
        with patch.object(c,'check_files'),patch.object(c.Voxtral,'load',return_value=Engine()):
            speech=Speech('voxtral')
            lab=Studio(speech)
            try:
                self.assertIn('Voxtral',lab.status()['name'])
                self.assertEqual([x['id'] for x in lab.status()['voices']],['A','B'])
                self.assertTrue(speech.render('A','Pour qui ?').startswith(b'RIFF'))
                self.assertTrue(speech.render('B','Personne.').startswith(b'RIFF'))
            finally:
                lab.led.close()
                speech.synth.worker.shutdown()
    def test_guardrails(self):
        for x in [np.zeros(24000),np.array([np.nan]*24000),np.ones(10)]:
            with self.assertRaises(ValueError):c.pcm_wav(x,24000)
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(FileNotFoundError):c.check_files(Path(tmp))
if __name__=='__main__':unittest.main()
