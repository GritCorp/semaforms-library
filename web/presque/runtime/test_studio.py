import io, wave, json, threading, unittest, http.client, re
from unittest.mock import patch
from studio import Studio, Handler, ThreadingHTTPServer, french_voices, safe, ROOT

class Voice:
    names={'A':'Estelle','B':'Stuart Bell'}
    mode='pocket'
    def render(self,v,t):
        out=io.BytesIO()
        with wave.open(out,'wb') as f:
            f.setparams((1,2,24000,0,'NONE',''))
            f.writeframes(bytes(4800))
        return out.getvalue()

class TestServer(unittest.TestCase):
    def setUp(self):
        self.server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
        self.server.lab=Studio(Voice())
        threading.Thread(target=self.server.serve_forever,daemon=True).start()
        self.client=http.client.HTTPConnection(*self.server.server_address,timeout=4)
    def tearDown(self):
        self.server.shutdown()
        self.server.lab.led.close()
        self.server.server_close()
        self.client.close()
    def request(self,path,d=None,origin=None):
        headers={'Origin':origin or 'http://127.0.0.1:'+str(self.server.server_port),'X-Presque':'1','Content-Type':'application/json'}
        self.client.request('POST' if d is not None else 'GET',path,json.dumps(d),headers)
        r=self.client.getresponse()
        return r.status,r.read()
    def test_audio(self):
        status,body=self.request('/')
        self.assertEqual(status,200)
        self.assertIn(b'data-studio data-presque',body)
        self.assertIn(b"connect-src 'self'",body)
        d=json.loads(re.search('^const DONNEES=(.*);$',body.decode(),re.M)[1])
        for k,v in d.items():self.assertEqual(v,(ROOT/(k+'.txt')).read_text())
        self.assertTrue(json.loads(self.request('/room',{})[1])['present'])
        self.assertEqual(self.request('/config.json')[0],404)
        self.assertEqual(self.request('/room',{},'http://invalid.local')[0],403)
        self.assertEqual(json.loads(self.request('/hear',{})[1]),{'word':''})
        for v in ['A','B']:
            for t in ['Les prêtres','cette ÉGLISE','GOD','[[voice x]]','La religion']:
                self.assertEqual(self.request('/speech',dict(text=t,voice=v))[0],400)
            status,b=self.request('/speech',dict(text='Tu as entendu ?',voice=v))
            self.assertEqual(status,200)
            with wave.open(io.BytesIO(b)) as f:self.assertEqual(f.getnframes(),2400)
        self.server.lab.present=lambda:False
        self.assertEqual(self.request('/speech',dict(text='Ici ?',voice='A'))[0],400)
    def test_local_voices(self):
        with patch('studio.subprocess.run') as run:
            run.return_value.stdout='Amélie (Enhanced)    fr_CA   # Bonjour\nThomas         fr_FR    # Salut\nKate   en_US   # Hello'
            self.assertEqual(list(french_voices()),['Amélie (Enhanced)','Thomas'])
if __name__=='__main__':unittest.main()
