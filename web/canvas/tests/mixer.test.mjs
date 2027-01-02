import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {stripSettings,dbGain,channel} from '../src/audio/mixer.js'
import {masterSettings} from '../src/audio/master.js'
import {LinkedLimiter} from '../src/audio/limiter.js'

test('neutral strips, independent copies, finite controls and saved returns',()=>{
 const a=stripSettings(),b=stripSettings(a)
 b.solo=true
 assert.equal(a.solo,false)
 assert.equal(dbGain(a.level),1);assert.equal(dbGain(-60),0)
 const c=stripSettings({pan:-999,level:Infinity,trim:999,echo:-30,room:'4',solo:'yes'})
 assert.deepEqual(c,{...a,pan:-100,trim:12})
 assert.deepEqual(masterSettings({mix:{low:-9,room:20,high:999}}).mix,
  {low:-9,high:12,mid:0,trim:0,room:20,echo:65})
})
test('routing includes instrument FX, independent pan and post-fader sends, with cleanup',()=>{
 const param=()=>({value:0,setTargetAtTime(v){this.value=v}})
 const node=()=>({outputs:[],gain:param(),pan:param(),frequency:param(),connect(n){this.outputs.push(n)},disconnect(){this.outputs=[]}})
 const ctx={createBiquadFilter:node,createGain:node,createStereoPanner:node,currentTime:0}
 const host={strip:stripSettings({pan:-55,room:40,echo:25,level:-6})}
 const dest=node(),fx={send:key=>key}
 const ch=channel(ctx,host,dest,fx)
 assert.equal(ch.pre.pan.value,-.55)
 assert.equal(ch.post.outputs[0],dest)
 assert.deepEqual(ch.post.outputs.slice(1).map(n=>n.outputs[0]),['room','echo'])
 assert.deepEqual(ch.post.outputs.slice(1).map(n=>n.gain.value),[.4,.25])
 assert.equal(ch.post.gain.value,dbGain(-6))
 host.stripSilent=true;ch.apply();assert.equal(ch.post.gain.value,0)
 ch.close();assert.equal(ch.post.outputs.length,0)
})
test('stereo limiter leaves quiet samples unchanged and catches a spike at every block boundary',()=>{
 for(const rate of [24000,44100,48000,96000]){
  const m=new LinkedLimiter(rate),n=m.n
  const x=new Float32Array(14*n).fill(.0125),y=x.map(v=>-v*.5)
  for(const i of [3*n-1,4*n,6*n+1,7*n,8*n-1,9*n,10*n+1])x[i]=8+i%6
  const l=x.slice(),r=x.slice()
  m.render(x,y,l,r)
  assert.deepEqual(l.slice(n,2*n),x.slice(0,n))
  for(let i=n;i<l.length;i++){
   assert.ok(Math.abs(l[i])<.780001)
   assert.ok(Math.abs(l[i]/x[i-n]-r[i]/y[i-n])<.000001)
  }
 }
})
test('hosted worklet keeps a quiet voice-band signal steady against a 26.1 Hz kick',t=>{
 const sampleRate=48000
 let Processor
 vm.runInNewContext(readFileSync(new URL('../chaotic-worklet.js',import.meta.url),'utf8'),{
  sampleRate,AudioWorkletProcessor:class{port={postMessage(){}}},
  registerProcessor(name,C){if(name==='sf-linked-peak')Processor=C}
 })
 const node=new Processor(),a=new Float32Array(128),b=a.slice(),l=a.slice(),r=b.slice()
 // Identical sub on both sides. A difference signal isolates the voice-band probe.
 let min=1,max=0
 for(let k=0;k<sampleRate;k+=128){
  for(let j=0;j<a.length;j++){
   const t=(k+j)/sampleRate,sub=2.4*Math.sin(2*Math.PI*26.1*t),voice=.06*Math.sin(2*Math.PI*1000*t)
   a[j]=sub+voice;b[j]=sub-voice
  }
  node.process([[a,b]],[[l,r]])
  for(let j=0;j<l.length;j++){
   assert.ok(Math.abs(l[j])<=.780001&&Math.abs(r[j])<=.780001)
   if(k<sampleRate/4||(j+k)%24!==12)continue
   const gain=Math.abs(l[j]-r[j])/.12
   min=Math.min(min,gain);max=Math.max(max,gain)
  }
 }
 const ripple=20*Math.log10(max/min)
 t.diagnostic('Peak-to-peak probe variation '+ripple.toFixed(4)+' dB')
 assert.ok(min>.3&&ripple<.05)
})
