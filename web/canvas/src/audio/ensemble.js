import { ensembleDSP } from './ensemble-dsp.js';
import { jiIntervals, jiSpan } from '../core/tuning.js';

// Label, minimum, maximum, increment, initial value, unit.
const parameters={
 voices:['Voices',1,64,1,8,''],detune:['Detune',0,100,1,8,' ¢'],
 delay:['Time spread',0,500,1,35,' ms'],grain:['Grain size',10,1000,5,250,' ms'],
 dynamics:['Dynamics',0,24,.5,4,' dB'],width:['Stereo width',0,100,1,70,'%'],
 movement:['Movement',0,100,1,15,'%'],speed:['Movement speed',0,5,.01,.1,' Hz'],
 mix:['Mix',0,100,1,50,'%'],wander:['Pitch wander',0,50,.5,2,' ¢'],
 wanderSpeed:['Wander speed',.01,2,.01,.18,' Hz'],overlap:['Grain overlap',0,100,1,50,'%'],
 scatter:['Grain scatter',0,500,1,0,' ms'],gain:['Output gain',-24,6,.5,0,' dB']
}
const presets={
 'Cello section':[6,6,25,600,3,60,3,.06,65],
 'Chamber orchestra':[16,12,55,450,5,85,8,.12,80],
 'Massive cloud':[48,35,160,280,8,100,35,.25,90],
 'Spectral mist':[32,70,350,80,12,100,80,.65,100]
}
const limit=(v,min,max,d)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):d
function ensembleSettings(data){
 const p={enabled:data?.enabled===true,seed:Math.round(limit(data?.seed,1,4294967295,173)),
  direction:['Forward','Reverse','Mixed'].includes(data?.direction)?data.direction:'Forward'}
 for(const [k,[,min,max,step,d]] of Object.entries(parameters)){
  const value=limit(data?.[k],min,max,d)
  p[k]=Number((min+Math.round((value-min)/step)*step).toFixed(2))
 }
 let available=p.voices-1
 p.groups=[0,10,17,-17].map((interval,i)=>{
  const g=data?.groups?.[i]
  const count=i?Math.round(limit(g?.count,0,available,0)):0
  available-=count
  return {count,interval:Math.round(limit(g?.interval,-jiSpan,jiSpan,interval)),level:5*Math.round(limit(g?.level,0,100,[100,40,25,50][i])/5)}
 })
 p.groups[0].count=available+1
 return p
}
function ensembleParams(p,freeze,watch){
 return {...p,freeze,watch,edge:2/Math.max(.04,p.overlap*.01),
  groups:p.groups.map(g=>({count:g.count,level:g.level*.01,ratio:jiIntervals[g.interval+jiSpan].mult}))}
}
const registrations=new WeakMap()
async function load(ctx){
 if(!ctx.audioWorklet||typeof AudioWorkletNode==='undefined')return false
 const url=URL.createObjectURL(new Blob(['('+ensembleDSP.toString()+')();'],{type:'text/javascript'}))
 try{await ctx.audioWorklet.addModule(url);return true}
 catch{
  if(/^https?:$/.test(location.protocol)){
   try{await ctx.audioWorklet.addModule(new URL('spectral-worklet.js',location.href).href);return true}catch{}
  }
  return false
 }finally{URL.revokeObjectURL(url)}
}
function buffered(ctx,p,view){
 const Engine=ensembleDSP(),engine=new Engine(ctx.sampleRate)
 engine.configure(p)
 const node=ctx.createScriptProcessor(1024,2,2)
 let next=0
 node.onaudioprocess=({inputBuffer:a,outputBuffer:b})=>{
  engine.render(a.getChannelData(0),a.getChannelData(1),b.getChannelData(0),b.getChannelData(1))
  if(engine.p.watch&&engine.time>=next){next=engine.time+.05;view(engine.view())}
 }
 return {node,send:data=>{if(data)engine.configure(data);else node.onaudioprocess=null}}
}
// Preserve the normal comp → output path until an effect is requested.
function attachEnsemble(ctx,input,output,host){
 let dry,slot,version=-1,pending=false,failed=false
 const ramp=(gain,value)=>gain.gain.setTargetAtTime(value,ctx.currentTime,.015)
 function stop(){
  pending=false
  if(!slot)return
  const old=slot
  slot=null
  ramp(dry,1);ramp(old.wet,0)
  host.ensembleView=null
  host.ensembleFrozen=false
  setTimeout(()=>{
   old.send(null)
   input.disconnect(old.node);old.node.disconnect();old.wet.disconnect()
  },100)
 }
 function update(){
  const p=host.ensemble
  if(!p.enabled||!p.mix){stop();return}
  if(slot){
   if(version===host.fxVersion)return
   version=host.fxVersion
   if(!host.watchFX)host.ensembleView=null
   slot.send(ensembleParams(p,host.ensembleFrozen,host.watchFX))
   const angle=p.mix*Math.PI/200,gain=10**(p.gain/20)
   ramp(dry,gain*Math.cos(angle));ramp(slot.wet,gain*Math.sin(angle))
   return
  }
  if(pending||failed)return
  if(!registrations.has(ctx))registrations.set(ctx,load(ctx))
  const token=pending={}
  host.fxStatus='Loading'
  registrations.get(ctx).then(ready=>{
   if(pending!==token)return
   pending=false
   const params=ensembleParams(host.ensemble,false,host.watchFX)
   const view=data=>{if(slot===current)host.ensembleView=data}
   const current={}
   if(ready){
    const node=new AudioWorkletNode(ctx,'sf-ensemble',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],processorOptions:params})
    node.port.onmessage=e=>view(e.data)
    current.node=node;current.send=data=>node.port.postMessage(data)
    node.onprocessorerror=()=>{if(slot===current){failed=true;stop();host.fxStatus='FX unavailable'}}
   }else Object.assign(current,buffered(ctx,params,view))
   if(!dry){
    dry=ctx.createGain();input.disconnect(output);input.connect(dry);dry.connect(output)
   }
   current.wet=ctx.createGain();current.wet.gain.value=0
   input.connect(current.node);current.node.connect(current.wet);current.wet.connect(output)
   slot=current;version=-1;host.fxStatus=ready?'Live':'Buffered'
   update()
  }).catch(err=>{failed=true;stop();host.fxStatus='FX unavailable';console.warn('Ensemble',err)})
 }
 return {update,stop}
}
export { parameters, presets, ensembleSettings, ensembleParams, attachEnsemble };
