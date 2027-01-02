import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { chaoticDSP } from '../src/audio/chaotic-dsp.js';
import { chaoticAssignments, chaoticPresets, chaoticPreset, chaoticSeed, chaoticSettings, MAX_CHAOTIC_VOICES, createChaoticVoice } from '../src/audio/chaotic.js';
import { spectralAssignments } from '../src/audio/spectral.js';
import { items, filterShelf } from '../src/elements/catalog.js';
import { serializeComposition, parseComposition } from '../src/core/composition.js';
const {ChaoticCore,CM_RANGES}=chaoticDSP(),wait=ms=>new Promise(r=>setTimeout(r,ms));
const def={'MEC-01':{a:48,b:9,speed:100},'WAV-08':{a:58,b:62,speed:100},'SK-06':{a:36,b:65},'WAV-09':{a:63,b:62,speed:100}};
test('four independent hosts, unchanged family membership and Spectral filter',()=>{
 assert.equal(MAX_CHAOTIC_VOICES,4);assert.deepEqual(Object.keys(chaoticAssignments),Object.keys(def));
 assert.deepEqual(filterShelf(items,'chaotic',spectralAssignments,chaoticAssignments),items.filter(t=>Object.hasOwn(def,t[1])));
 assert.equal(filterShelf(items,'spectral',spectralAssignments,chaoticAssignments).length,10);
 assert.equal(items.length,75);assert.ok(Object.keys(def).every(id=>!Object.hasOwn(spectralAssignments,id)));
 for(const [id,choices] of Object.entries(chaoticAssignments)){
  assert.equal(chaoticPreset(id),choices[0]);assert.equal(chaoticPreset(id,undefined,true),'legacy');assert.equal(chaoticPreset(id,'legacy'),'legacy');
  for(const choice of choices){assert.ok(chaoticPresets[choice]);assert.equal(chaoticPreset(id,choice,true),choice)}
 }
 assert.equal(chaoticPreset('FRQ-01'),undefined);
});
test('version-1 preset and seed recall, invalid options and legacy migration',()=>{
 const state={zoom:1,yaw:0,pitch:0,params:def['WAV-08']};
 const unit={id:'WAV-08',x:0,y:0,w:310,h:310,gain:40,muted:false,speed:1,api:{state:()=>state},chaoticPreset:'threshold',chaoticSeed:54321};
 const composition={paper:false,x:0,y:0,z:1,units:[unit]};
 const cat=new Map(items.map(t=>[t[1],t]));
 let u=parseComposition(serializeComposition(composition),cat).units[0];
 assert.equal(chaoticPreset(u.id,u.chaoticPreset,true),'threshold');assert.equal(chaoticSeed(u.chaoticSeed),54321);
 delete unit.chaoticPreset;delete unit.chaoticSeed;
 u=parseComposition(serializeComposition(composition),cat).units[0];
 assert.equal(chaoticPreset(u.id,u.chaoticPreset,true),'legacy');
 assert.equal(chaoticPreset(u.id,'rupture',true),'legacy');assert.ok(chaoticSeed(-1)>=1);
});
for(const [id,choices] of Object.entries(chaoticAssignments))for(const choice of choices)test(id+' / '+choice+' finite sound and release at 44.1/48 kHz',()=>{
 for(const sr of [44100,48000]){
  const params=chaoticSettings(id,def[id],{v:[0,.2,-.4]},1.5,1,choice,137);
  assert.ok(Math.abs(params.pitch*2**(params.transpose/12)/(chaoticPresets[choice].pitch*1.5)-1)<1e-8);
  const c=new ChaoticCore(sr,params),l=new Float32Array(512),r=new Float32Array(512);
  c.setGate(true);let squares=0,peak=0,n=0;
  for(let i=0;i<80;i++){c.render(l,r);for(const v of l){assert.ok(Number.isFinite(v));squares+=v*v;peak=Math.max(peak,Math.abs(v));n++}}
  assert.ok(Math.sqrt(squares/n)>.005);assert.ok(peak<.7);
  c.setGate(false);for(let i=0;i<80;i++)c.render(l,r);assert.ok(l.every(v=>Math.abs(v)<.001));
 }
});
test('control extremes and drift ratios remain finite and bounded',()=>{
 for(const [id,choices] of Object.entries(chaoticAssignments))for(const choice of choices)for(const a of [0,100])for(const b of [0,100])for(const ratio of [.235,1,4.24]){
  const p=chaoticSettings(id,{a,b,speed:100},{v:[-2,3]},ratio,3,choice,137);
  for(const [key,[min,max]] of Object.entries(CM_RANGES))assert.ok(Number.isFinite(p[key])&&p[key]>=min&&p[key]<=max,id+' '+key);
  assert.ok(Math.abs(p.pitch*2**(p.transpose/12)/(chaoticPresets[choice].pitch*ratio)-1)<1e-8);
  assert.equal(p.drift,0);
 }
});
test('generated worklet registration, actual DSP output and shutdown',()=>{
 let Proc;class Base{constructor(){this.port={onmessage:null,postMessage(){}}}}
 const ctx=vm.createContext({AudioWorkletProcessor:Base,sampleRate:48000,registerProcessor:(name,p)=>{if(name==='semaforms-chaotic-matter')Proc=p;else assert.equal(name,'sf-linked-peak')}});
 const src=readFileSync(new URL('../chaotic-worklet.js',import.meta.url),'utf8');
 vm.runInContext(src,ctx);
 const p=new Proc({processorOptions:{params:chaoticSettings('WAV-08',def['WAV-08'],null,1,1,'coil',137)}});
 p.port.onmessage({data:{type:'gate',on:true}});const l=new Float32Array(128),r=new Float32Array(128);
 for(let i=0;i<100;i++)p.process([],[[l,r]]);
 assert.ok(l.some(x=>Math.abs(x)>1e-5));assert.ok(l.every(Number.isFinite));
 p.port.onmessage({data:{type:'shutdown'}});assert.equal(p.process([],[[l,r]]),false);assert.ok(l.every(x=>x===0));
});
function gain(){return {gain:{value:0,cancelScheduledValues(){},setTargetAtTime(){}},connect(){},disconnect(){}}}
test('slot cap, pending cancellation, independent choices, switching, trigger and cleanup',async()=>{
 const nodes=[];let loads=0,now=0;
 const ctx={audioWorklet:{addModule:async()=>{loads++}},get currentTime(){return now},createGain:gain};
 class Mock{constructor(ctx,name,opts){this.opts=opts;this.messages=[];this.port={postMessage:m=>this.messages.push(m)};nodes.push(this)}connect(){}disconnect(){this.closed=true}}
 const old=globalThis.AudioWorkletNode;globalThis.AudioWorkletNode=Mock;
 try{
  const hosts=Array.from({length:5},(_,i)=>({chaoticPreset:'coil',chaoticSeed:i+1})),voices=hosts.map(h=>createChaoticVoice(ctx,gain(),h,()=>{}));
  const frame=v=>v.update({id:'WAV-08',p:def['WAV-08']},null,1);
  voices.forEach(frame);await wait(5);now=.1;
  assert.equal(loads,1);assert.equal(nodes.length,4);assert.deepEqual(voices.map(frame),[true,true,true,true,false]);
  assert.match(hosts[4].chaoticStatus,/voices full/);
  assert.deepEqual(nodes.map(n=>n.opts.processorOptions.params.seed),[1,2,3,4]);
  hosts[0].chaoticImpulse=1;frame(voices[0]);assert.ok(nodes[0].messages.some(m=>m.type==='excite'));
  hosts[0].chaoticPreset='legacy';assert.equal(frame(voices[0]),false);await wait(170);
  assert.equal(nodes[0].closed,true);frame(voices[4]);await wait(5);assert.equal(frame(voices[4]),true);
  hosts[4].chaoticPreset='threshold';frame(voices[4]);await wait(170);frame(voices[4]);await wait(5);now=.2;assert.equal(frame(voices[4]),true);
  assert.equal(nodes.at(-1).opts.processorOptions.params.memory,chaoticPresets.threshold.memory);
  for(const v of voices)v.release();await wait(170);assert.ok(nodes.every(n=>n.closed));
  const v=createChaoticVoice(ctx,gain(),hosts[1],()=>{});frame(v);v.release();await wait(5);assert.equal(nodes.filter(n=>!n.closed).length,0);
 }finally{globalThis.AudioWorkletNode=old}
});
test('blocked AudioWorklet uses same-core buffered backend',async()=>{
 let now=0;const scripts=[];
 const ctx={sampleRate:48000,audioWorklet:{addModule:async()=>{throw Error('test blocked worklet')}},get currentTime(){return now},createGain:gain,
 createScriptProcessor(n,i,o){assert.equal(n,1024);assert.equal(o,2);const node={connect(){},disconnect(){this.closed=true},onaudioprocess:null};scripts.push(node);return node}};
 const old=globalThis.AudioWorkletNode;globalThis.AudioWorkletNode=class{};
 try{
  const h={chaoticPreset:'beating',chaoticSeed:137},v=createChaoticVoice(ctx,gain(),h,()=>{}),frame=()=>v.update({id:'SK-06',p:def['SK-06']},null,1);
  frame();await wait(5);now=.1;assert.equal(frame(),true);assert.match(h.chaoticStatus,/buffered/);
  const l=new Float32Array(1024),r=new Float32Array(1024);
  for(let i=0;i<12;i++){now+=1024/48000;scripts[0].onaudioprocess({outputBuffer:{getChannelData:n=>n?r:l}})}
  assert.ok(l.every(Number.isFinite)&&l.some(x=>Math.abs(x)>.0001));assert.ok(h.chaoticView.peak>0);
  v.release();await wait(170);assert.ok(scripts[0].closed);
 }finally{globalThis.AudioWorkletNode=old}
});
