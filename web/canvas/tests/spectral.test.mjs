import test from 'node:test';
import assert from 'node:assert/strict';
import { spectralDSP } from '../src/audio/spectral-dsp.js';
import { items, filterShelf } from '../src/elements/catalog.js';
import { spectralAssignments, spectralMaterials, spectralSettings, spectralMaterial, MAX_SPECTRAL_VOICES } from '../src/audio/spectral.js';
const {SpectralEngine,compile,windowBounds}=spectralDSP();
test('Spectral shelf selects all ten assigned IDs without changing family membership or order',()=>{
 const spectral=filterShelf(items,'spectral',spectralAssignments);
 assert.equal(spectral.length,10);
 assert.deepEqual(new Set(spectral.map(t=>t[1])),new Set(Object.keys(spectralAssignments)));
 assert.deepEqual(spectral,items.filter(t=>Object.hasOwn(spectralAssignments,t[1])));
 assert.deepEqual(filterShelf(items,'',spectralAssignments),items);
 for(const family of new Set(items.map(t=>t[2])))assert.deepEqual(filterShelf(items,family,spectralAssignments),items.filter(t=>t[2]===family));
});
test('ten explicit assignments; CC0 metadata and compact fitted sources',()=>{
 assert.equal(Object.keys(spectralAssignments).length,10);assert.equal(MAX_SPECTRAL_VOICES,4);
 for(const [id,m] of Object.entries(spectralMaterials)){
  assert.equal(m.license,'CC0-1.0');assert.ok(/^https:\/\/(freesound\.org|github\.com\/sgossner\/VSCO-2-CE)\//.test(m.source));assert.match(m.sha256,/^[a-f0-9]{64}$/);assert.equal(m.model.source.channels,1);
  assert.ok(m.model.tracks.length>0&&m.model.noise.length===23);assert.ok(compile(m.model).frames.every(Array.isArray),id);
 }
 assert.deepEqual(Object.keys(spectralMaterials),['mechanism','air','friction','cello','trombone']);
 for(const [id,note] of [['cello',43],['trombone',46]]){const m=spectralMaterials[id];assert.equal(m.model.rootMidi,note);assert.equal(m.model.voices.length,1);assert.ok(Math.abs(1200*Math.log2(m.model.voices[0].measuredHz/m.model.voices[0].nominalHz))<35);assert.equal(spectralMaterial('SPC-01',id),id);assert.ok(m.mirror.includes('aba897a63e87398edec59a54ad88c713ff611111'));}
 assert.equal(spectralMaterial('SPC-01','invalid'),'mechanism');assert.equal(spectralMaterial('SPC-01','legacy'),'legacy');assert.equal(spectralMaterial('WAV-01',undefined),undefined)
});
for(const [id,m] of Object.entries(spectralMaterials))test('render and silence: '+id,()=>{
 const eng=new SpectralEngine(m.model,48000,1),p={density:1,pressure:.5,friction:1,volume:1,rate:.32,flow:true};
 eng.message({type:'params',params:p});eng.message({type:'noteon',id:'object',note:m.model.rootMidi,velocity:1});
 const l=new Float32Array(128),r=new Float32Array(128);let energy=0,peak=0,n=0;
 for(let i=0;i<320;i++){eng.render(l,r);for(const v of l){assert.ok(Number.isFinite(v));energy+=v*v;peak=Math.max(peak,Math.abs(v));n++}}
 assert.ok(Math.sqrt(energy/n)>.001, 'non-silent');assert.ok(peak<=.981);assert.equal(eng.status().count,1);
 eng.message({type:'params',params:{flow:false,freezeWindow:.1,position:.43}});
 const [lo,hi]=windowBounds(.43,.1,m.model.source.duration);
 for(let i=0;i<200;i++){eng.render(l,r);assert.ok(eng.position>=lo-1e-8&&eng.position<=hi+1e-8)}
 eng.message({type:'noteoff',id:'object'});for(let i=0;i<1000;i++)eng.render(l,r);
 assert.equal(eng.status().count,0);assert.ok(l.every(x=>x===0));
});
test('all mapped controls and motion produce finite, bounded DSP parameters',()=>{
 for(const [id,bank] of Object.entries(spectralAssignments)){
  const model=spectralMaterials[bank].model,p={a:55,b:50,center:2.7,range:2,speed:.23,width:.14,harm:.48,fund:110,drift:120,stretch:4,diffusion:.8};
  const sim={v:[0,.9,-1.2],map:new Map([['a',1]]),faces:[{v:[.2,.3,.4]}]};
  const a=spectralSettings(id,p,sim,1,1,1,.25,model);
  for(const [k,v] of Object.entries(a))if(typeof v==='number')assert.ok(Number.isFinite(v),id+':'+k);
  assert.equal(a.flow,false);assert.ok(a.freezeWindow<=model.source.duration);assert.ok(a.ratio>=.125&&a.ratio<=8)
 }
})
test('shared context reserves only four worklet slots, releases and switches cleanly',async()=>{
 const {createSpectralVoice}=await import('../src/audio/spectral.js');
 const instances=[];let loads=0,now=0;
 const gain=()=>({gain:{value:0,cancelScheduledValues(){},setTargetAtTime(){}},connect(){},disconnect(){}});
 const ctx={audioWorklet:{addModule:async url=>{loads++;assert.match(url,/^blob:/)}},get currentTime(){return now},createGain:gain};
 class MockNode{
  constructor(context,name,options){this.name=name;this.opts=options;this.messages=[];this.port={postMessage:m=>this.messages.push(m)};instances.push(this)}
  connect(){}disconnect(){this.closed=true}
 }
 const prior=globalThis.AudioWorkletNode;globalThis.AudioWorkletNode=MockNode;
 try{
  const hosts=Array.from({length:5},()=>({})),voices=hosts.map(h=>createSpectralVoice(ctx,gain(),h,()=>{},()=>Array(115).fill(0)));
  const study={id:'MEC-07',p:{a:60,b:50}},frame=v=>v.update(study,{v:[1,2]},0,1);
  voices.forEach(frame);await new Promise(r=>setTimeout(r,10));now=.1;
  assert.equal(loads,1);assert.equal(instances.length,4);assert.deepEqual(voices.map(frame),[true,true,true,true,false]);
  assert.match(hosts[4].spectralStatus,/voices full/);
  assert.ok(instances.every(n=>n.messages.some(m=>m.type==='noteon')));
  instances[0].port.onmessage({data:{position:.3,peaks:[[4,440,.1]],count:1}});
  assert.equal(hosts[0].spectralView.frames[0].peaks[0][1],440);
  voices[0].release();assert.equal(hosts[0].spectralView,null);
  await new Promise(r=>setTimeout(r,130));frame(voices[4]);await new Promise(r=>setTimeout(r,10));now=.2;
  assert.equal(frame(voices[4]),true);assert.equal(instances.length,5);assert.ok(instances[0].closed);assert.ok(instances[0].messages.some(m=>m.type==='shutdown'));
  hosts[4].spectralMaterial='friction';frame(voices[4]);await new Promise(r=>setTimeout(r,130));frame(voices[4]);await new Promise(r=>setTimeout(r,10));now=.3;
  assert.equal(frame(voices[4]),true);assert.equal(instances.at(-1).opts.processorOptions.model,spectralMaterials.friction.model);
  for(const v of voices)v.release();await new Promise(r=>setTimeout(r,130));assert.ok(instances.every(n=>n.closed));
 }finally{globalThis.AudioWorkletNode=prior}
});
test('generated AudioWorklet registration renders actual model',async()=>{
 const vm=await import('node:vm');let Processor,registration;
 class WorkletBase{constructor(){this.port={onmessage:null,postMessage(){}}}}
 const ctx=vm.createContext({AudioWorkletProcessor:WorkletBase,sampleRate:48000,currentTime:.1,registerProcessor:(name,p)=>{registration=name;Processor=p}});
 vm.runInContext('('+spectralDSP.toString()+')();',ctx);
 assert.equal(registration,'semaforms-spectral-matter');
 const model=spectralMaterials.mechanism.model,p=new Processor({processorOptions:{model}});
 p.port.onmessage({data:{type:'noteon',id:'object',note:model.rootMidi,velocity:1}});
 const l=new Float32Array(128),r=new Float32Array(128);
 for(let i=0;i<80;i++)p.process([],[[l,r]]);
 assert.ok(l.some(x=>Math.abs(x)>1e-5));assert.ok(l.every(Number.isFinite));
 p.port.onmessage({data:{type:'shutdown'}});assert.equal(p.process([],[[l,r]]),false);assert.ok(l.every(x=>x===0));
});
test('rejected AudioWorklet uses same spectral DSP through bounded buffered backend',async()=>{
 const {createSpectralVoice}=await import('../src/audio/spectral.js');
 let now=0,loads=0;const scripts=[];
 const gain=()=>({gain:{value:0,cancelScheduledValues(){},setTargetAtTime(){}},connect(){},disconnect(){}});
 const ctx={sampleRate:48000,audioWorklet:{addModule:async()=>{loads++;throw new Error('test blocked worklet')}},get currentTime(){return now},createGain:gain,
  createScriptProcessor(n,i,o){assert.equal(n,1024);assert.equal(o,2);const node={connect(){},disconnect(){this.closed=true},onaudioprocess:null};scripts.push(node);return node}};
 const old=globalThis.AudioWorkletNode;globalThis.AudioWorkletNode=class{};
 try{
  const hosts=Array.from({length:5},()=>({})),voices=hosts.map(h=>createSpectralVoice(ctx,gain(),h,()=>{},()=>Array(115).fill(0)));
  const study={id:'MEC-07',p:{a:60,b:50}},frame=v=>v.update(study,{v:[1,2]},0,1);
  voices.forEach(frame);await new Promise(r=>setTimeout(r,10));now=.1;
  assert.equal(loads,1);assert.equal(scripts.length,4);assert.deepEqual(voices.map(frame),[true,true,true,true,false]);
  assert.match(hosts[0].spectralStatus,/buffered/);
  const l=new Float32Array(1024),r=new Float32Array(1024);
  for(let i=0;i<8;i++){now+=1024/48000;scripts[0].onaudioprocess({outputBuffer:{getChannelData:n=>n?r:l}});}
  assert.ok(l.every(Number.isFinite)&&l.some(x=>Math.abs(x)>.0001));assert.ok(hosts[0].spectralView.status.partials>0);
  for(const v of voices)v.release();await new Promise(r=>setTimeout(r,130));assert.ok(scripts.every(n=>n.closed));
 }finally{globalThis.AudioWorkletNode=old}
});
