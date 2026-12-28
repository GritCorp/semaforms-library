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
function controlSignal(id,p,t){
 if(id==='SEQ-03'){
  const v=p.voices[0],step=Math.floor(ringStep(p,t))
  return isHit(step%v.steps,v.steps,v.hits,v.rotation)?1:0
 }
 if(id==='WAV-01')return .5+.5*Math.sin(1.6*t+p.a/100*Math.PI*2)
 return 1
}
export { performanceSettings, controlSignal, bounds, choices };
