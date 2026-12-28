import { chaoticDSP } from './chaotic-dsp.js';

// The sound models are independent; no cross-object routing or World influence.
const {ChaoticCore,CM_PRESETS,CM_DEFAULT,cmSanitize}=chaoticDSP();
const chaoticPresets=Object.fromEntries(CM_PRESETS.map(p=>[p.name.toLowerCase().replace(/ /g,'-'),p]));
const chaoticAssignments={
 'MEC-01':['intermittence','equilibrium'],
 'WAV-08':['coil','threshold'],
 'SK-06':['beating','rupture'],
 'WAV-09':['intermittence','flow','twin-wings','equilibrium']
};
const MAX_CHAOTIC_VOICES=4;
const pools=new WeakMap();
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,Number.isFinite(v)?v:l));
function chaoticPreset(id,choice,existing=false){
 const options=chaoticAssignments[id];
 if(!options)return undefined;
 if(choice==='legacy'||options.includes(choice))return choice;
 return existing?'legacy':options[0];
}
function chaoticSeed(seed){return Number.isInteger(seed)&&seed>=1&&seed<=2147483647?seed:1+Math.floor(Math.random()*2147483646)}
function chaoticSettings(id,p,sim,ratio,speed,preset,seed){
 const base={...CM_DEFAULT,...chaoticPresets[preset]},a=clamp(Number(p.a)/100),b=clamp(Number(p.b)/100);
 const motion=sim?.v?.length?clamp(Math.sqrt(sim.v.reduce((s,v)=>s+v*v,0)/sim.v.length)*.48):0;
 let result={...base,seed,volume:.55,drift:0,attack:.16,release:.24};
 switch(id){
  case 'MEC-01':result.coupling=clamp(base.coupling+(a-.48)*.9);result.damping=clamp(base.damping+(b-.09)*.8);result.energy=clamp(base.energy+.28*motion);result.instability=clamp(base.instability+.18*motion);break;
  case 'WAV-08':result.memory=clamp(base.memory+(a-.58)*.85);result.instability=clamp(base.instability+(a-.58)*.55);result.coupling=clamp(base.coupling+(b-.62)*.6);result.rate=base.rate*2**((b-.62)*1.5);break;
  case 'SK-06':result.instability=clamp(base.instability+(a-.36)*.65);result.coupling=clamp(base.coupling+(.65-b)*.42);result.body=clamp(base.body+(b-.65)*.3);break;
  case 'WAV-09':result.coupling=clamp(base.coupling+(.63-a)*.48);result.instability=clamp(base.instability+(b-.62)*.8+(a-.63)*.22);result.body=clamp(base.body+(b-.62)*.3);break;
 }
 // Honor Canvas just intonation and pitch drift, without adding another LFO.
 const semitones=12*Math.log2(clamp(ratio,.20,5));
 result.transpose=clamp(semitones,-24,24);result.pitch=base.pitch*2**((semitones-result.transpose)/12);
 result.rate=(result.rate??base.rate)*clamp(speed,.1,3)*(Number.isFinite(p.speed)?clamp(p.speed/100,.1,3):1);
 return cmSanitize(result);
}
function stateFor(ctx){let s=pools.get(ctx);if(!s){s={slots:new Set(),module:null,mode:null,failed:false};pools.set(ctx,s)}return s}
function loadModule(ctx,s){
 if(!s.module)s.module=(async()=>{
  if(ctx.audioWorklet&&typeof AudioWorkletNode!=='undefined'){
   const url=URL.createObjectURL(new Blob(['('+chaoticDSP.toString()+')();'],{type:'text/javascript'}));
   try{await ctx.audioWorklet.addModule(url);s.mode='worklet';return}
   catch(err){console.warn('Chaotic Matter: inline worklet unavailable',err?.message??err)}
   finally{URL.revokeObjectURL(url)}
   if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)){
    try{await ctx.audioWorklet.addModule(new URL('chaotic-worklet.js',location.href).href);s.mode='worklet';return}
    catch(err){console.warn('Chaotic Matter: hosted worklet unavailable',err?.message??err)}
   }
  }
  if(typeof ctx.createScriptProcessor==='function'){s.mode='buffered';return}
  s.failed=true;throw Error('No supported chaotic audio processor');
 })().catch(err=>{s.failed=true;throw err});
 return s.module;
}
function bufferedNode(ctx,params){
 const core=new ChaoticCore(ctx.sampleRate,params),node=ctx.createScriptProcessor(1024,0,2);let retired=false,frames=0;
 const port={onmessage:null,postMessage(m){
  if(m.type==='shutdown'){retired=true;node.onaudioprocess=null;return}
  if(retired)return;
  if(m.type==='params')core.configure(m.params);else if(m.type==='gate')core.setGate(m.on);else if(m.type==='excite')core.excite();
 }};
 node.onaudioprocess=e=>{const l=e.outputBuffer.getChannelData(0),r=e.outputBuffer.getChannelData(1);if(retired){l.fill(0);r.fill(0);return}
  core.render(l,r);frames+=l.length;if(frames>=2048){frames=0;const {trace,...status}=core.telemetry();port.onmessage?.({data:status})}};
 return {port,connect:d=>node.connect(d),disconnect:()=>{node.onaudioprocess=null;node.disconnect()}};
}
function createChaoticVoice(ctx,destination,host,report){
 const pool=stateFor(ctx);let slot=null,stamp=-Infinity,previousKick=0,previousImpulse=0;
 function status(value){if(host.chaoticStatus!==value){host.chaoticStatus=value;report(value);host.dispatchEvent?.(new Event('chaoticstatus'))}}
 function release(){
  if(!slot)return;
  const old=slot;slot=null;host.chaoticView=null;stamp=-Infinity;previousKick=0;previousImpulse=0;
  if(!old.node||!old.gate){old.node?.disconnect();pool.slots.delete(old);return}
  const now=ctx.currentTime;old.gate.gain.cancelScheduledValues(now);old.gate.gain.setTargetAtTime(0,now,.025);
  old.node.port.postMessage({type:'gate',on:false});
  setTimeout(()=>{old.node.port.postMessage({type:'shutdown'});old.node.port.onmessage=null;old.node.disconnect();old.gate.disconnect();pool.slots.delete(old)},150)
 }
 function acquire(choice,params){
  if(pool.failed||pool.slots.size>=MAX_CHAOTIC_VOICES)return;
  const current={choice,node:null};slot=current;pool.slots.add(current);
  loadModule(ctx,pool).then(()=>{
   if(slot!==current)return;
   if(pool.mode==='worklet'){
    try{current.node=new AudioWorkletNode(ctx,'semaforms-chaotic-matter',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{params}});current.mode='worklet'}
    catch(err){if(typeof ctx.createScriptProcessor!=='function')throw err;pool.mode='buffered'}
   }
   if(!current.node){current.node=bufferedNode(ctx,params);current.mode='buffered'}
   const gain=current.gate=ctx.createGain();gain.gain.value=0;current.node.connect(gain);gain.connect(destination);
   current.node.onprocessorerror=()=>{if(slot!==current)return;if(typeof ctx.createScriptProcessor==='function')pool.mode='buffered';else pool.failed=true;release();status(pool.failed?'Chaotic error · classic sound':'Switching to buffered chaotic synthesis')};
   current.node.port.onmessage=({data})=>{if(slot===current)host.chaoticView=data};
   status('Chaotic · '+chaoticPresets[choice].name+(current.mode==='buffered'?' (buffered)':''));
  }).catch(err=>{if(slot===current){console.warn('Chaotic Matter: setup failed',err?.message??err);pool.failed=true;release();status('Chaotic unavailable · classic sound')}});
 }
 function update(study,sim,ratio){
  const choice=chaoticPreset(study.id,host.chaoticPreset,true);
  if(!choice||choice==='legacy'){release();status('Classic sound');return false}
  if(pool.failed){release();status('Chaotic unavailable · classic sound');return false}
  const params=chaoticSettings(study.id,study.p,sim,ratio,host.chaoticSpeed??1,choice,host.chaoticSeed??137);
  if(slot&&slot.choice!==choice)release();
  if(!slot){acquire(choice,params);if(!slot){status('Chaotic voices full · classic sound');return false}}
  if(!slot.node){status('Loading chaotic synthesis');return false}
  if(ctx.currentTime-stamp>=.035||!slot.started){
   stamp=ctx.currentTime;slot.node.port.postMessage({type:'params',params});
   if(!slot.started){slot.node.port.postMessage({type:'gate',on:true});slot.gate.gain.setTargetAtTime(.9,ctx.currentTime,.045);slot.started=true}
  }
  const kick=sim?.kick??0,impulse=host.chaoticImpulse??0;
  if(kick>previousKick+.25||impulse!==previousImpulse){slot.node.port.postMessage({type:'excite'})}
  previousKick=kick;previousImpulse=impulse;
  status('Chaotic · '+chaoticPresets[choice].name+(slot.mode==='buffered'?' (buffered)':''));
  return true;
 }
 return {update,release};
}
export { chaoticAssignments, chaoticPresets, chaoticPreset, chaoticSeed, chaoticSettings, MAX_CHAOTIC_VOICES, createChaoticVoice };
