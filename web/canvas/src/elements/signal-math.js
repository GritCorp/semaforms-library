
const TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mod=(x,n)=>((x%n)+n)%n;
function sweepOct(p,t){return clamp(p.center+p.range*Math.sin(TAU*p.speed*t),.06,5.9)}
function partial(p,n,t){const cents=p.drift*(.65*Math.sin(t*.84+n*.73)+.35*Math.sin(t*1.93+n*1.21));const f=p.fund*n*(1+p.stretch/100*(n-1)/5)*2**(cents/1200);const amp=clamp((1-.10*(n-1))*(.70+.30*Math.sin(t*1.23+n*.82)),0,1);return {f,amp,cents}}
function headPhase(p,k,t){const beat=t*p.bpm/60*p['speed'+k];return mod(beat*Number(p['dir'+k])+(p['offset'+k]||0),p['len'+k])}
function masterBeat(p,t){return t*p.bpm/60+(p.masterOffset||0)}
// Keep live phase corrections out of saved patterns.
const offsets=new WeakMap()
function clockStep(p,t){return t*p.bpm/60*4+(p.stepOffset||0)}
function ringStep(p,t,i=0){
 const v=p.voices[i]
 return clockStep(p,t)*(v.speed??1)+(offsets.get(v)??0)
}
function setRingSpeed(p,t,i,speed){
 const v=p.voices[i]
 offsets.set(v,ringStep(p,t,i)-clockStep(p,t)*speed)
 v.speed=speed
}
function alignRings(p,start){for(const v of p.voices)offsets.set(v,-start*v.speed)}
function resetRingPhase(p){for(const v of p.voices)offsets.delete(v)}
const isHit=(i,n,k,r)=>k>0&&mod(mod(i-r,n)*k,n)<k;

export { alignRings, sweepOct, partial, headPhase, masterBeat, clockStep, setRingSpeed, resetRingPhase, ringStep, isHit };
