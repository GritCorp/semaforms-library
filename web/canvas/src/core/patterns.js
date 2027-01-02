import { ringSettings } from './performance.js';
import { isHit, ringStep, clockStep, alignRings } from '../elements/signal-math.js';
import { ringPitch } from './tuning.js';

const letters='ABCDEFGHIJKLMNOP'
const validRings=vs=>Array.isArray(vs)&&vs.length>=1&&vs.length<=16&&vs.every(v=>
 v&&Number.isInteger(v.steps)&&v.steps>=1&&v.steps<=32&&Number.isInteger(v.hits)&&v.hits>=0&&v.hits<=v.steps&&Number.isInteger(v.rotation)&&Math.abs(v.rotation)<=32)
const pad=i=>String(i+1).padStart(2,'0')
function patternBank(p,raw){
 const current=Number.isInteger(raw?.current)&&raw.current>=0&&raw.current<16?raw.current:0
 const slots=Array.from({length:16},(_,i)=>{
  const vs=i===current?p.voices:raw?.slots?.[i]
  return validRings(vs)?vs.map(v=>ringSettings(v)):null
 })
 p.voices=slots[current]
 const filled=()=>slots.flatMap((v,i)=>v?[i]:[])
 const names=slots.map((_,i)=>String(raw?.names?.[i]||'').slice(0,20))
 const list=v=>Array.isArray(v)?v.filter(i=>Number.isInteger(i)&&slots[i]).slice(0,64):[]
 const chain=list(raw?.chain),pool=[...new Set(list(raw?.pool))]
 const choice=(v,allowed)=>allowed.includes(v)?v:allowed[0]
 const data={current,slots,names,chain:chain.length?chain:[current],pool:pool.length?pool:filled(),
  mode:choice(raw?.mode,['Manual','Chain','Random','External']),bars:choice(raw?.bars,[1,2,4,8,16]),
  quant:choice(raw?.quant,[16,4,0]),action:choice(raw?.action,['Next','Chain','Random'])}
 return data
}
// The master sixteenth-note clock continues when a pattern restarts its local rings.
// Plan note onsets ahead of presentation and tag them with their destination kit.
function createPatterns(p,host,refresh,now,isPlaying){
 let data=patternBank(p),plan=null,cursor=-1,heads=[],pitch=[],last=-1
 const filled=()=>data.slots.flatMap((v,i)=>v?[i]:[])
 const step=()=>clockStep(p,now())
 const method=()=>data.mode==='External'?data.action:data.mode
 function next(at){
  const mode=method()
  let slot,ptr=-1
  if(mode==='Chain'){ptr=(cursor+1)%data.chain.length;slot=data.chain[ptr]}
  else if(mode==='Random'){
   const pool=data.pool.filter(i=>i!==data.current)
   slot=pool.length?pool[Math.floor(Math.random()*pool.length)]:data.pool[0]
  }else{const list=filled();slot=list[(list.indexOf(data.current)+1)%list.length]}
  return {at,slot,ptr,heads:[]}
 }
 function auto(t){
  if(data.mode!=='Random'&&data.mode!=='Chain')return null
  const size=16*data.bars
  return next((Math.floor((t+1e-8)/size)+1)*size)
 }
 function notify(changed=true){
  if(changed)refresh()
  host.patternChanged?.(changed)
 }
 function cancel(){
  host.cancelPulses?.()
  heads=p.voices.map((_,i)=>last<0?0:Math.floor(ringStep(p,now(),i)+1e-6)+1)
  if(plan)plan.heads=[]
 }
 function resetPlan(){
  cancel();cursor=method()==='Chain'?data.chain.indexOf(data.current):-1
  plan=auto(step());notify(false)
 }
 function switchTo(e){
  const changed=e.slot!==data.current
  data.current=e.slot;cursor=e.ptr;heads=e.heads
  p.voices=data.slots[e.slot];if(!heads.length)heads=p.voices.map(()=>0)
  p.voice=String(Math.min(+p.voice,p.voices.length-1))
  alignRings(p,e.at);plan=auto(e.at);notify(changed)
 }
 function launch(slot){
  if(!data.slots[slot]){
   data.slots[slot]=structuredClone(p.voices);data.pool.push(slot)
   host.copyKit?.(data.current,slot)
  }
  const b=step(),q=data.quant,at=isPlaying()&&q?(Math.floor(b/q)+1)*q:b
  cancel()
  if(plan?.manual&&plan.slot===slot){plan=auto(b);notify(false);return}
  const e={slot,at,manual:true,ptr:method()==='Chain'?data.chain.indexOf(slot):-1,heads:[]}
  if(at<=b)switchTo(e)
  else{plan=e;notify(false)}
 }
 function resize(n){
  if(n<1||n>16)return
  cancel()
  while(p.voices.length<n){
   const i=p.voices.length
   p.voices.push(ringSettings({steps:16,hits:[4,3,7,5,2,3,1,5][i%8],rotation:i%4}))
   heads[i]=Math.ceil(ringStep(p,now(),i))
  }
  p.voices.length=n;p.voice=String(n-1);notify()
 }
 function clear(){
  const i=data.current
  if(filled().length===1)return
  cancel();data.slots[i]=null;data.names[i]=''
  const first=filled()[0]
  for(const key of ['pool','chain']){
   data[key]=data[key].filter(n=>n!==i)
   if(!data[key].length)data[key]=[first]
  }
  switchTo({slot:first,at:step(),ptr:-1,heads:[]});host.clearKit?.(i)
 }
 function send(vs,slot,start,indices,limit,b,time,horizon){
  if(!host.pulse)return
  const seconds=15/p.bpm
  for(let i=0;i<vs.length;i++){
   const v=vs[i],speed=v.speed||1
   const pos=start==null?ringStep(p,time,i):(b-start)*speed
   let j=Math.max(indices[i]??(last<0||start!=null?0:Math.ceil(pos-1e-7)),Math.ceil(pos-.04*speed/seconds))
   for(;;j++){
    const at=b+(j-pos)/speed
    if(at>=limit-1e-7||at>horizon+1e-7)break
    const n=((j%v.steps)+v.steps)%v.steps,accent=v.accents[n]
    if(!accent||!v.velocity||!isHit(n,v.steps,v.hits,v.rotation))continue
    const delay=Math.max(0,(at-b)*seconds)
    const ratio=ringPitch(v,pitch[i]??={},time+delay)
    host.pulse({i,delay,slot,count:vs.length,ratio,amp:v.velocity*.01*accent})
   }
   indices[i]=j
  }
 }
 function advance(time){
  const b=clockStep(p,time)
  if(last<0&&!plan)plan=auto(b)
  if(b-last>128&&last>=0){heads=[];plan=auto(b)}
  while(plan&&plan.at<=b+1e-7)switchTo(plan)
  const horizon=b+.055*p.bpm/15
  send(p.voices,data.current,null,heads,plan?.at??Infinity,b,time,horizon)
  if(plan&&plan.at<=horizon){
   const size=16*data.bars
   send(data.slots[plan.slot],plan.slot,plan.at,plan.heads,
    ['Chain','Random'].includes(data.mode)?(Math.floor(plan.at/size)+1)*size:Infinity,b,time,horizon)
  }
  last=b
 }
 function external(delay){
  if(data.mode!=='External'||!isPlaying()||plan?.manual)return
  cancel();plan=next(step()+delay*p.bpm/15);notify(false)
 }
 function rewind(){
  host.cancelPulses?.();last=-1;heads=[];pitch=[]
  const chain=method()==='Chain'
  switchTo({at:0,slot:chain?data.chain[0]:data.current,heads:[],ptr:chain?0:-1})
 }
 return {get data(){return data},get plan(){return plan},get cursor(){return cursor},filled,advance,resize,launch,clear,external,rewind,cancel,resetPlan,
  restore(raw){data=patternBank(p,raw);plan=null;cursor=method()==='Chain'?data.chain.indexOf(data.current):-1
   p.voice=String(Math.min(Math.max(0,parseInt(p.voice)||0),p.voices.length-1));last=-1;heads=[];refresh()},
  save(){return structuredClone({...data,slots:data.slots.map((v,i)=>i===data.current?null:v)})}}
}
export { createPatterns, validRings, pad, letters };
