import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {ensembleDSP} from '../src/audio/ensemble-dsp.js'
import {ensembleSettings, ensembleParams, attachEnsemble} from '../src/audio/ensemble.js'
import {spectralMaterials} from '../src/audio/spectral-materials.js'
import {record} from '../src/core/composition.js'
const Engine=ensembleDSP()
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
const sr=24000
const block=()=>new Float32Array(128)
const params=data=>ensembleParams(ensembleSettings(data),false,true)
test('packed mono tracks expand to the complete original spectral bank',()=>{
 const source=read('index.html').split('const module_src_audio_spectral_materials_js=(()=>{')[1].split('})();')[0]
 const decoded=vm.runInNewContext('(()=>{'+source+'})()',{atob,btoa})
 assert.deepEqual(JSON.parse(JSON.stringify(decoded.spectralMaterials)),spectralMaterials)
})
test('FX legacy defaults, bounds, groups and independent duplication',()=>{
 assert.equal(ensembleSettings().enabled,false)
 const p=ensembleSettings({enabled:true,voices:999,grain:-1,groups:[{}, {count:40,interval:17},{count:90}]})
 assert.equal(p.voices,64)
 assert.equal(p.grain,10)
 assert.deepEqual(p.groups.map(g=>g.count),[1,40,23,0])
 assert.equal(ensembleParams(p).groups[1].ratio,2)
 const copy=record({ensemble:p,api:{state:()=>({})},fxOpen:true})
 assert.deepEqual(ensembleSettings(JSON.parse(JSON.stringify(copy)).ensemble),p)
 copy.ensemble.groups[1].level=0
 assert.equal(p.groups[1].level,40)
 assert.equal(copy.fxOpen,true)
})
function render(engine,blocks=100,input=true){
 const a=block(),l=block(),r=block()
 let power=0,side=0,peak=0
 for(let b=0;b<blocks;b++){
  if(input)for(let i=0;i<128;i++)a[i]=.15*Math.sin(2*Math.PI*98*(b*128+i)/sr)
  engine.render(a,a,l,r)
  for(let i=0;i<128;i++){
   power+=l[i]**2+r[i]**2;side+=(l[i]-r[i])**2
   peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
  }
 }
 assert.ok(Number.isFinite(power)&&peak<=1)
 return {power,side,peak}
}
test('unity stays centred and does not pulse, width decorrelates the ensemble',()=>{
 const e=new Engine(sr)
 e.configure(params({voices:1,detune:0,wander:0,delay:0,grain:50,dynamics:0,width:0}))
 render(e)
 const a=render(e)
 assert.ok(a.power>130&&a.power<155)
 assert.ok(a.side<1e-10)
 e.configure(params({}))
 assert.ok(render(e).side>1)
 assert.equal(e.view().length,8)
})
test('freeze recirculates through a buffer wrap, then releases to silence',()=>{
 const e=new Engine(sr),p=params({grain:80,delay:10})
 e.configure(p);render(e)
 e.configure({...p,freeze:true})
 render(e,2100,false)
 assert.ok(render(e,100,false).power>1)
 e.configure(p);render(e,100,false)
 assert.equal(render(e,10,false).power,0)
})
test('64 reverse and mixed voices stay bounded under extreme settings',()=>{
 const e=new Engine(sr)
 for(const direction of ['Mixed','Reverse']){
  e.configure(params({direction,voices:64,grain:15,groups:[{interval:34}],wander:50,detune:100,overlap:100}))
  assert.ok(render(e).power>0)
  assert.equal(e.view().length,64)
 }
})
test('generated worklet renders stereo, reports real voices and shuts down',()=>{
 let Processor,view
 vm.runInNewContext(read('spectral-worklet.js'),{sampleRate:sr,AudioWorkletProcessor:class{port={postMessage:v=>view=v}},
  registerProcessor:(name,C)=>{if(name==='sf-ensemble')Processor=C;else assert.equal(name,'semaforms-spectral-matter')}})
 const w=new Processor({processorOptions:params({voices:6,delay:0})})
 const input=block().fill(.1),l=block(),r=block()
 for(let n=0;n<80;n++)assert.equal(w.process([[input]],[[l,r]]),true)
 assert.ok(l.some(x=>x!==0)&&r.some(x=>x!==0))
 assert.equal(view.length,6)
 w.port.onmessage({data:null})
 assert.equal(w.process([[input]],[[l,r]]),false)
})
test('bypass and zero mix never allocate a processor, buffered fallback retires',async()=>{
 const node=()=>({connect(){},disconnect(){},gain:{setTargetAtTime(){}}})
 let created=0,processor
 const ctx={sampleRate:sr,currentTime:0,createGain:node,createScriptProcessor(){created++;return processor=node()}}
 const host={ensemble:ensembleSettings(),fxVersion:0,watchFX:true}
 const effect=attachEnsemble(ctx,node(),node(),host)
 effect.update()
 host.ensemble.enabled=true;host.ensemble.mix=0;effect.update()
 assert.equal(created,0)
 host.ensemble.mix=60;effect.update()
 await Promise.resolve()
 assert.equal(created,1)
 processor.onaudioprocess({inputBuffer:{getChannelData:block},outputBuffer:{getChannelData:block}})
 assert.equal(host.ensembleView.length,8)
 effect.stop()
 await new Promise(resolve=>setTimeout(resolve,130))
 assert.equal(processor.onaudioprocess,null)
 assert.equal(host.ensembleView,null)
})
