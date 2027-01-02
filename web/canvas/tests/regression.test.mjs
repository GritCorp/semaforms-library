import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { items } from '../src/elements/catalog.js';
import { jiIntervals, jiSpan, advancePitch, initDrift } from '../src/core/tuning.js';
import { serializeComposition, parseComposition } from '../src/core/composition.js';
import { attachDelay, delaySettings } from '../src/audio/delay.js';
import { attachEnsemble, ensembleSettings } from '../src/audio/ensemble.js';
import { createSound } from '../src/audio/engine.js';
import { mountSpace } from '../src/elements/space.js';
import { mountMatter } from '../src/elements/matter.js';
import { mountSeries } from '../src/elements/series.js';
import { initRecorder } from '../src/ui/recorder.js';
import { initThemes } from '../src/ui/themes.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const baseline=read('baseline/SEMAFORMS-Canvas-Recorder.html');
const old=baseline.match(/function createSound\(\)\{[\s\S]*?\n\}(?=\nconst audioEngine)/g);
const stripped=p=>read(p).replace(/^import .*;$/gm,'').replace(/^export \{ .* \};$/gm,'');
const audio=stripped('src/audio/engine.js');
const signal=stripped('src/elements/signal-math.js');
const tuning=stripped('src/core/tuning.js');
const catalog=new Map(items.map(t=>[t[1],t]));
const defs=new Map();
for(const name of ['space','matter','series']){
 const source=read('src/elements/'+name+'.js');
 const definition=source.slice(source.indexOf('const studies='),source.indexOf('const clone='));
 const entries=vm.runInNewContext("const R=()=>({}),S=()=>({});\n"+definition+"\nJSON.stringify(studies.map(s=>[s.id,s.defaults]))");
 for(const [id,p] of JSON.parse(entries))defs.set(id,p);
}
test('original sound implementations are byte-identical; catalogue and defaults preserved',()=>{
 assert.equal(old.length,3); assert.ok(old.every(s=>s===old[0]));
 assert.equal(items.length,75); assert.equal(catalog.size,75); assert.equal(defs.size,74);
 const original=JSON.parse(baseline.match(/^const items=(.*);$/m)[1]);
 assert.deepEqual(items.slice(0,74),original);assert.equal(items[74][1],'PM-01');
 for(const [,id] of original)assert.ok(defs.has(id),id);
 assert.ok([createSound,mountSpace,mountMatter,mountSeries,initRecorder,initThemes].every(fn=>typeof fn==='function'));
});
test('existing 7-limit tuning, drift and defaults',()=>{
 assert.equal(jiIntervals.length,69);
 assert.deepEqual(jiIntervals[jiSpan],{label:'1:1',mult:1});
 assert.deepEqual(jiIntervals[0],{label:'1:4',mult:.25});
 assert.deepEqual(jiIntervals.at(-1),{label:'4:1',mult:4});
 assert.ok(jiIntervals.every((x,i)=>i===0||x.mult>jiIntervals[i-1].mult));
 const h={pitchRatio:1.5,driftAmplitude:0};
 advancePitch(h,0); assert.equal(h.driftedRatio,1.5);
 Object.assign(h,{driftAmplitude:100,driftSpeed:1,driftPhase:0});
 advancePitch(h,.25); assert.ok(Math.abs(h.driftedRatio-1.5*2**(1/12))<1e-12);
 const u={host:{},driftSpeed:9,driftAmplitude:-1};initDrift(u);
 assert.equal(u.host.driftSpeed,2);assert.equal(u.host.driftAmplitude,0);
});
test('v1 project format is byte-for-byte compatible; invalid projects rejected',()=>{
 const state={zoom:1,yaw:-29,pitch:24,projection:'persp',params:defs.get('WAV-01')};
 const unit={id:'WAV-01',x:-160,y:0,w:310,h:310,gain:40,muted:false,speed:1,ratio:'3:2',driftSpeed:.1,driftAmplitude:10,expanded:false,api:{state:()=>state}};
 const expected={version:1,paper:false,x:512,y:224,z:.8,units:[{id:'WAV-01',x:-160,y:0,w:310,h:310,muted:false,gain:40,speed:1,ratio:'3:2',driftSpeed:.1,driftAmplitude:10,expanded:false,state}]};
 const serialized=serializeComposition({...expected,units:[unit]});
 assert.equal(serialized,JSON.stringify(expected));
 assert.deepEqual(parseComposition(serialized,catalog),expected);
 for(const bad of [{version:2},{z:0},{units:[{...expected.units[0],id:'UNKNOWN'}]},{units:[{...expected.units[0],gain:101}]}])assert.throws(()=>parseComposition(JSON.stringify({...expected,...bad}),catalog),/Invalid canvas/);
});
test('reproducible, dependency-free single HTML build; approved Prism shell and stylesheet',()=>{
 const before=read('index.html');
 execFileSync(process.execPath,['build.mjs'],{cwd:new URL('../',import.meta.url)});
 const after=read('index.html');
 assert.equal(after,before);
 const shell=read('shell.html');
 // Presque portraits change log, Canvas mixer, strip controls, guide and compact toolbar. Retain the original Recorder as the audio and catalogue reference.
 assert.equal(createHash('sha256').update(shell).digest('hex'),'c39928e9996503750b8be8591f471f57fef6980411f57973ed200d1b36c0c6bc');
 const marker=after.match(/<script type="module">\n\/\/ Canvas build SHA-256: ([a-f0-9]{64})\n([\s\S]*?)\n<\/script>/);
 assert.ok(marker,'Canvas release fingerprint');
 assert.equal(marker[1],createHash('sha256').update(shell).update('\0').update(marker[2]).digest('hex'));
 assert.equal(after.replace(/<script type="module">[\s\S]*?<\/script>/,'<!-- INLINE_APP -->'),shell);
 assert.equal((after.match(/function createSound\(/g)||[]).length,1);
 assert.equal((after.match(/<script\b/g)||[]).length,1);
 assert.ok(!/<script[^>]+src=/.test(after));
 // Prism r1.1 with the spectral bank, chaotic engine and three faces is 589,894 bytes.
 const bank=read('src/audio/pm-bank.js');
 assert.ok(Buffer.byteLength(bank)<540000,'lossless PM transients budget');
 const voices=['audio/takes','audio/dialogue','core/presque','elements/presque','ui/dialogue'].reduce((n,f)=>n+Buffer.byteLength(read('src/'+f+'.js')),0)
 assert.ok(voices<743000,'Presque code and 18 mono takes')
 assert.ok(Buffer.byteLength(after)<1970000,'standalone Canvas size')
 // Reserve 23 KB for the desk, audio graph, linked limiter and panel styles.
 assert.ok(Buffer.byteLength(after)-Buffer.byteLength(bank)-voices<686000+5000+23000,'Canvas, VOX-01 integration and mixer');
});
function runEngine(id,migrated){
 const trace=[];let serial=0,randomSeed=12345678, time=0;
 const math=Object.create(Math);
 math.random=()=>((randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0)/4294967296);
 function param(tag){let value=0;return {
  get value(){return value},set value(v){value=v;trace.push([tag,'=',v])},
  cancelScheduledValues(...v){trace.push([tag,'cancel',...v])},
  setTargetAtTime(...v){trace.push([tag,'target',...v])},
  setValueAtTime(...v){trace.push([tag,'set',...v])},
  linearRampToValueAtTime(...v){trace.push([tag,'linear',...v])},
  exponentialRampToValueAtTime(...v){trace.push([tag,'exponential',...v])}
 }}
 function node(kind){
  const tag=kind+'#'+serial++;trace.push(['create',tag]);
  return {tag,...Object.fromEntries(['gain','frequency','pan','threshold','ratio','attack','release','Q'].map(k=>[k,param(tag+'.'+k)])),
   connect(n){trace.push([tag,'connect',n.tag])},disconnect(){trace.push([tag,'disconnect'])},
   start(...v){trace.push([tag,'start',...v,this.buffer?.hash()])},stop(...v){trace.push([tag,'stop',...v])},
   setPeriodicWave(w){trace.push([tag,'wave',w])},getFloatTimeDomainData(a){a.fill(0)}
  };
 }
 const ctx={sampleRate:24000,state:'running',get currentTime(){return time},resume:async()=>{},
  createBuffer:(channels,n,sr)=>{const a=new Float32Array(n);return{getChannelData:()=>a,hash:()=>createHash('sha256').update(Buffer.from(a.buffer)).digest('hex')}},
  createPeriodicWave:(real,imag)=>[...real,...imag]
 };
 for(const [fn,kind] of Object.entries({createGain:'gain',createAnalyser:'analyser',createDynamicsCompressor:'comp',createOscillator:'osc',createStereoPanner:'pan',createBufferSource:'source',createBiquadFilter:'filter'}))ctx[fn]=()=>node(kind);
 const master=node('master'),host={pitchRatio:1.5,driftAmplitude:15,driftSpeed:.1,driftPhase:.25},camera={yaw:-29,zoom:1};
 if(migrated){host.ensemble=ensembleSettings();host.delay=delaySettings()}
 const study={id,p:structuredClone(defs.get(id))};
 const fakeBodies=Array.from({length:10},(_,i)=>({x:[.2*i,.1*i,.3],v:[.3+i*.2,.2,.1],r:.2+i*.02,flash:i}));
 const sim={t:0,bodies:fakeBodies,particles:fakeBodies,y:Array.from({length:24},(_,i)=>i/24),v:Array.from({length:24},(_,i)=>Math.sin(i)),hits:1,strikes:1,last:.1,events:1,grown:.6,map:new Map([['a',1]]),faces:[{v:[.5,.4,.8]}]};
 const nodes=new Map();
 const $=i=>{if(!nodes.has(i))nodes.set(i,{textContent:'',value:i==='loudness'?40:0,setAttribute(k,v){this[k]=v}});return nodes.get(i)};
 const context=vm.createContext({Math:math,attachDelay,attachEnsemble,$,host,camera,current:()=>study,sharedAudio:()=>ctx,getMaster:()=>master,master,playing:true,held:false,time:0,impulses:[0],sim:catalog.get(id)[0]==='space'?undefined:sim,
  syncTransport(){},updateControls(){},document:{hidden:false,addEventListener(){},removeEventListener(){}},window:{addEventListener(){},removeEventListener(){}},navigator:{},performance:{now:()=>time*1000},setTimeout:()=>0,clearTimeout(){}});
 // Evaluate the source with the same deterministic test environment. Old engine's
 // family-scoped dependencies are supplied exactly as they were in the original file.
 const helper='\nconst mag=a=>Math.hypot(...a);\n';
 vm.runInContext('const {advancePitch}=(()=>{'+tuning+'\nreturn {advancePitch}})();\n'+signal+(migrated?'':helper),context);
 if(migrated){
  // The actual shared module declares its own math helpers; they have exactly the
  // same definitions. Use its own lexical scope to avoid duplicate names in VM.
  vm.runInContext('const newEngine=(()=>{'+audio+'\nreturn createSound})();',context);
  context.engine=vm.runInContext('newEngine({$,host,camera,current,transport:{get playing(){return playing},get held(){return held},resume(){playing=true;held=false;syncTransport();updateControls()}},getSimulation:()=>sim??null,getTime:()=>time,getImpulses:()=>impulses})',context);
 }else{
  vm.runInContext(old[0],context);context.engine=vm.runInContext('createSound()',context);
 }
 return (async()=>{
  await context.engine.startAudio(true);
  for(let i=0;i<25;i++){
   time=i*.051;context.time=time;sim.t=time;sim.hits=i+1;sim.strikes=i+1;sim.events=i+1;sim.grown=i*.1;
   sim.v=sim.v.map((_,j)=>Math.sin(j+i*.37));
   if(i===9)context.playing=false;
   if(i===11)context.playing=true;
   if(i===15)context.held=true;
   if(i===17)context.held=false;
   if(i===20)host.pitchRatio=2;
   context.engine.update();
  }
  context.engine.mute();context.engine.detach();
  return {trace,ratio:host.driftedRatio,ui:[...nodes].map(([k,v])=>[k,v.textContent,v['aria-pressed']])};
 })();
}
for(const [,id] of items){
 if(id.startsWith('SEQ-')||id==='PM-01')continue
 test('sound event/automation parity: '+id,async()=>{
  const prior=await runEngine(id,false),next=await runEngine(id,true);
  assert.ok(prior.trace.length>100,'expected active DSP');
  assert.deepEqual(next,prior);
 });
}


test('Change log follows About and lists the archive newest first',()=>{
 const shell=read('shell.html');
 assert.match(shell,/About<\/a><button id="changes"/);
 const log=shell.split('<dialog id="changeLog"')[1].split('</dialog>')[0];
 const dates=Array.from(log.matchAll(/<time datetime="([0-9-]+)"/g),m=>m[1]);
 assert.deepEqual(dates,[...new Set(dates)].sort().reverse());
 for(const day of [31,30,29,28,25,23,21])assert.ok(dates.includes('2026-12-'+day));
 const sections=new Map(Array.from(log.matchAll(/<section><h3><time datetime="([0-9-]+)"[^>]*>[\s\S]*?<\/section>/g),m=>[m[1],m[0]]));
 for(const [date,entry] of [['2027-01-02','Canvas mixer'],['2027-01-02','Stereo limiter'],['2027-01-01','Presque'],['2026-12-31','Triptych beat loop']]){
  const label='<b>'+entry+'.</b>';
  assert.ok(sections.get(date)?.includes(label),entry+' belongs under '+date);
  assert.equal(log.split(label).length,2,entry+' must appear once');
 }
 assert.ok(sections.get('2027-01-01').includes('href="?element=VOX-01"'));
});
