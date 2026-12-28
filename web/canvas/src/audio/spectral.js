import { spectralDSP } from './spectral-dsp.js';
import { spectralMaterials } from './spectral-materials.js';

// The Canvas owns one audio context. Reserve at most four single-voice processors,
// including pending loads and fade-outs, across all mounted instruments.
const spectralAssignments={
 'SPC-01':'mechanism','SPC-09':'mechanism','FRQ-01':'mechanism','FRQ-08':'mechanism','FRQ-09':'air',
 'MEC-04':'mechanism','MEC-07':'air','MEC-09':'friction','PHY-06':'friction','PHY-07':'mechanism'
};
const MAX_SPECTRAL_VOICES=4;
const pools=new WeakMap(),clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,Number.isFinite(v)?v:l));
function stateFor(ctx){let s=pools.get(ctx);if(!s){s={slots:new Set(),module:null,mode:null,failed:false};pools.set(ctx,s)}return s}
function loadModule(ctx,s){
 if(!s.module){
  s.module=(async()=>{
   if(ctx.audioWorklet&&typeof AudioWorkletNode!=='undefined'){
    // Prefer the self-contained Blob. Some browser policies disallow Blob
    // worklet modules; the identical same-origin generated module is available
    // on the hosted distribution. Both use the same DSP and model data.
    const url=URL.createObjectURL(new Blob(['('+spectralDSP.toString()+')();'],{type:'text/javascript'}));
    try{await ctx.audioWorklet.addModule(url);s.mode='worklet';return}
    catch(err){console.warn('Spectral Matter: inline AudioWorklet unavailable',err?.message??err)}
    finally{URL.revokeObjectURL(url)}
    if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)){
     try{await ctx.audioWorklet.addModule(new URL('spectral-worklet.js',location.href).href);s.mode='worklet';return}
     catch(err){console.warn('Spectral Matter: hosted AudioWorklet unavailable',err?.message??err)}
    }
   }
   if(typeof ctx.createScriptProcessor==='function'){s.mode='buffered';return}
   s.failed=true;throw Error('No supported spectral audio processor');
  })().catch(err=>{s.failed=true;throw err});
 }return s.module
}
function bufferedNode(ctx,model){
 const {SpectralEngine}=spectralDSP(),engine=new SpectralEngine(model,ctx.sampleRate,1);
 const node=ctx.createScriptProcessor(1024,0,2);let last=-Infinity,retired=false;
 const port={onmessage:null,postMessage(m){
  if(m.type==='shutdown'){engine.message({type:'panic'});retired=true;node.onaudioprocess=null;return}
  if(!retired)engine.message(m)
 }};
 node.onaudioprocess=event=>{
  const l=event.outputBuffer.getChannelData(0),r=event.outputBuffer.getChannelData(1);
  if(retired){l.fill(0);r.fill(0);return}
  engine.render(l,r);const now=ctx.currentTime;
  if(now-last>=.05){last=now;port.onmessage?.({data:engine.status()})}
 };
 return {port,connect:destination=>node.connect(destination),disconnect:()=>{node.onaudioprocess=null;node.disconnect()}};
}
function spectralMaterial(id,chosen){return chosen==='legacy'?'legacy':Object.hasOwn(spectralMaterials,chosen)?chosen:spectralAssignments[id]}
function spectralSettings(id,p,sim,t,ratio,speed,freeze,model){
 const a=clamp(Number(p.a)/100),b=clamp(Number(p.b)/100),v=sim?.v;
 const motion=Array.isArray(v)||ArrayBuffer.isView(v)?clamp(Math.sqrt(v.reduce((sum,x)=>sum+x*x,0)/Math.max(1,v.length))*.75):0;
 let density=.86,pressure=.52,instability=.18,friction=.88,diffusion=1,rate=.32,volume=.83,pitch=1,mode='field';
 switch(id){
  case 'SPC-01':density=.55+.45*clamp(p.harm);pressure=.38+.34*clamp(p.width/.5);friction=.35+1.1*clamp(p.width/.5);rate=.12+1.2*clamp(p.speed);pitch=2**(p.center-2.7+.3*p.range*Math.sin(t*p.speed*2*Math.PI));break;
  case 'SPC-09':density=.95;pressure=.56;instability=clamp(p.drift/300);pitch=p.fund/model.voices[0].measuredHz;friction=.38;rate=.16+.045*p.stretch;break;
  case 'FRQ-01':density=1-.6*a;pressure=.55+.25*a;instability=.1+.4*b;friction=.3+.3*b;rate=.13+.33*b;break;
  case 'FRQ-08':density=1-.38*b;instability=.15+.85*a;friction=.42+.55*a;rate=.15+.4*a;pressure=.4+.2*b;break;
  case 'FRQ-09':density=.4+.6*a;diffusion=.45+1.4*a;friction=.8+.8*a;pressure=.4+.33*b;rate=.18+.5*a;break;
  case 'MEC-04':density=.73+.27*motion;pressure=.43+.53*motion;instability=.23*motion;friction=.45+.6*motion;rate=.12+.55*a+.25*motion;volume=.48+.65*motion;break;
  case 'MEC-07':density=.62+.38*a;pressure=.24+.57*a+.19*motion;friction=.68+.52*motion;diffusion=.7+.5*b;rate=.09+.3*motion;volume=.55+.48*motion;break;
  case 'MEC-09':density=.65+.35*motion;pressure=.34+.5*motion;instability=.15+.75*motion;friction=.7+.9*a*motion;rate=.08+.64*motion;volume=.32+.8*motion;break;
  case 'PHY-06':{const growth=clamp((sim?.map?.size??0)/350),mob=clamp(p.diffusion/2);density=.45+.55*growth;pressure=.40+.42*growth;rate=.07+.5*mob;instability=.12+.5*mob;friction=.58+.65*mob;volume=.5+.4*growth;break}
  case 'PHY-07':{const e=clamp(Math.hypot(...(sim?.faces?.[0]?.v??[0,0,0]))*.65);density=.7+.3*e;pressure=.37+.61*e;instability=.15+.85*e;friction=.65+1.15*e;rate=.15+.85*e;volume=.42+.76*e;break}
 }
 return {density:clamp(density),pressure:clamp(pressure),instability:clamp(instability),friction:clamp(friction,0,2),
  diffusion:clamp(diffusion,0,2),rate:clamp(rate*speed,.025,3),ratio:clamp(ratio*pitch,.125,8),volume:clamp(volume,0,1.3),
  attack:.16,release:.24,mode,flow:freeze===0,freezeWindow:Math.min(freeze,model.source.duration)};
}
function createSpectralVoice(ctx,destination,host,report,readSpectrum){
 const pool=stateFor(ctx);
 let slot=null,stamp=-Infinity,previousFreeze=-1,lastId='';
 function status(value){if(host.spectralStatus!==value){host.spectralStatus=value;report(value);host.dispatchEvent?.(new Event('spectralstatus'))}}
 function release(){
  if(!slot)return;
  const old=slot;slot=null;host.spectralView=null;stamp=-Infinity;previousFreeze=-1;
  if(!old.node||!old.gate){old.node?.disconnect();pool.slots.delete(old);return}
  const now=ctx.currentTime;old.gate.gain.cancelScheduledValues(now);old.gate.gain.setTargetAtTime(0,now,.014);
  old.node.port.postMessage({type:'noteoff',id:'object'});
  setTimeout(()=>{old.node.port.postMessage({type:'shutdown'});old.node.port.onmessage=null;old.node.disconnect();old.gate.disconnect();pool.slots.delete(old);},105)
 }
 function acquire(material){
  if(pool.failed||pool.slots.size>=MAX_SPECTRAL_VOICES)return;
  const current={material,node:null};slot=current;pool.slots.add(current);
  loadModule(ctx,pool).then(()=>{
   if(slot!==current)return;
   const model=spectralMaterials[material].model;
   if(pool.mode==='worklet'){
    try{current.node=new AudioWorkletNode(ctx,'semaforms-spectral-matter',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{model}});current.mode='worklet'}
    catch(err){console.warn('Spectral Matter: worklet node unavailable',err?.message??err);if(typeof ctx.createScriptProcessor!=='function')throw err;pool.mode='buffered'}
   }
   if(!current.node){current.node=bufferedNode(ctx,model);current.mode='buffered'}
   const gain=current.gate=ctx.createGain();gain.gain.value=0;current.node.connect(gain);gain.connect(destination);
   current.node.onprocessorerror=()=>{
    if(slot!==current)return;
    console.warn('Spectral Matter: processor error');
    if(typeof ctx.createScriptProcessor==='function')pool.mode='buffered';else pool.failed=true;
    release();status(pool.failed?'Spectral error · classic sound':'Switching to buffered spectral synthesis')
   };
   current.node.port.onmessage=({data})=>{
    if(slot!==current)return;
    const view=host.spectralView??(host.spectralView={material,frames:[],status:null});
    view.status=data;view.frames.push({time:ctx.currentTime,peaks:data.peaks??[],bins:readSpectrum()});
    while(view.frames.length>230||view.frames[0].time<ctx.currentTime-10)view.frames.shift();
   };
   status('Spectral · '+spectralMaterials[material].title+(current.mode==='buffered'?' (buffered)':''));
  }).catch(err=>{if(slot===current){console.warn('Spectral Matter: processor setup failed',err?.message??err);pool.failed=true;release();status('Spectral unavailable · classic sound')}});
 }
 function update(study,sim,t,ratio){
  const id=study.id,material=spectralMaterial(id,host.spectralMaterial);
  if(!material||material==='legacy'){release();status('Classic sound');return false}
  if(pool.failed){release();status('Spectral unavailable · classic sound');return false}
  if(slot&&(slot.material!==material||lastId!==id))release();
  lastId=id;
  if(!slot){acquire(material);if(!slot){status('Spectral voices full · classic sound');return false}}
  if(!slot.node){status('Loading spectral material');return false}
  const freeze=clamp(Number(host.spectralFreeze??0),0,2),speed=clamp(Number(host.spectralSpeed??1),.1,3);
  if(ctx.currentTime-stamp>=.045||previousFreeze!==freeze||!slot.started){
   stamp=ctx.currentTime;
   const model=spectralMaterials[material].model,params=spectralSettings(id,study.p,sim,t,ratio,speed,freeze,model);
   if(!slot.started)params.position=.43;
   slot.node.port.postMessage({type:'params',params});
   if(!slot.started){
    slot.node.port.postMessage({type:'noteon',id:'object',note:model.rootMidi,velocity:1});
    slot.gate.gain.setTargetAtTime(.90,ctx.currentTime,.045);slot.started=true
   }
   previousFreeze=freeze
  }
  status('Spectral · '+spectralMaterials[material].title+(slot.mode==='buffered'?' (buffered)':''));return true
 }
 return {update,release};
}
export { spectralAssignments, spectralMaterials, MAX_SPECTRAL_VOICES, spectralMaterial, spectralSettings, createSpectralVoice };
