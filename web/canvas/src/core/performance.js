import { jiIntervals } from './tuning.js';
import { ringStep, isHit } from '../elements/signal-math.js';

const defaults={form:'Hybrid',effect:'None',height:100,scale:100,density:56,grain:100,spin:14,react:36,yaw:25,pitch:19}
const bounds={height:[10,200],scale:[35,200],density:[5,100],grain:[30,230],spin:[-90,90],react:[0,100],yaw:[-180,180],pitch:[-85,85]}
const choices={form:['Wire','Particles','Hybrid'],effect:['None','Fold','Fault','Slit light']}
function performanceSettings(data){
 const out={...defaults}
 for(const [k,[a,b]] of Object.entries(bounds))if(Number.isFinite(data?.[k]))out[k]=Math.max(a,Math.min(b,data[k]))
 for(const [k,allowed] of Object.entries(choices))if(allowed.includes(data?.[k]))out[k]=data[k]
 return out
}
function ringSettings(v,legacy={}){
 const limit=(n,min,max,fallback)=>Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback
 const ratio=v.ratio??legacy.ratio
 return {...v,speed:limit(v.speed??legacy.speed,.1,3,1),
  ratio:jiIntervals.some(q=>q.label===ratio)?ratio:'1:1',
  driftSpeed:limit(v.driftSpeed??legacy.driftSpeed,.01,2,.1),
  driftAmplitude:limit(v.driftAmplitude??legacy.driftAmplitude,0,100,0),
  lengths:Array.from({length:32},(_,i)=>limit(v.lengths?.[i],25,400,100)),
  velocity:limit(v.velocity,0,100,100),
  accents:Array.from({length:32},(_,i)=>limit(v.accents?.[i],0,1,1)),
  attack:limit(v.attack,0,1000,0),decay:limit(v.decay,0,1000,0),
  sustain:limit(v.sustain,0,100,100),release:limit(v.release,0,2000,0)}
}
// The latest pulse retriggers the ring, even if the previous release is unfinished.
function ringLevel(v,position,bpm){
 if(!v.hits||!(bpm>0))return 0
 let pulse=Math.floor(position)
 for(let n=0;n<v.steps;n++,pulse--){
  const i=((pulse%v.steps)+v.steps)%v.steps
  if(!isHit(i,v.steps,v.hits,v.rotation))continue
  const gain=(v.velocity??100)/100*(v.accents?.[i]??1)
  if(!gain)continue
  const ms=15000/bpm,age=(position-pulse)*ms,gate=(v.lengths?.[i]??100)*ms/100
  const {attack=0,decay=0,sustain=100,release=0}=v
  if(age>=gate+release)return 0
  const t=Math.min(age,gate)
  const held=t<attack?t/attack:t<attack+decay?1-(1-sustain/100)*(t-attack)/decay:sustain/100
  return gain*(age<gate?held:held*(1-(age-gate)/release))
 }
 return 0
}
function isSequencer(id){return id==='SEQ-02'||id==='SEQ-03'}
function inputLevel(u){
 if(isSequencer(u.input.id)&&(!u.input.host.ringLevels||u.input.transportState&&u.input.transportState!=='playing'))return 0
 const host=u.input.host
 if(u.id==='PM-01')return u.host?.power??0
 return host.ringLevels?host.ringLevels[u.inputRing??0]??0:host.cv??1
}
function controlSignal(id,p,t,ring=0){
 if(id==='SEQ-03')return ringLevel(p.voices[ring],ringStep(p,t,ring),p.bpm)
 if(id==='WAV-01')return .5+.5*Math.sin(1.6*t+p.a/100*Math.PI*2)
 return 1
}
export { isSequencer, performanceSettings, controlSignal, bounds, choices, ringSettings, inputLevel };
