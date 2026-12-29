
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
// 7-limit intervals, stored as exact ratios. Preserve the native sound at unison.
const jiScale=[[1,1],[16,15],[9,8],[8,7],[7,6],[6,5],[5,4],[4,3],[7,5],[10,7],[3,2],[8,5],[5,3],[12,7],[7,4],[16,9],[15,8]]
const jiSpan=jiScale.length*2
const jiIntervals=Array.from({length:jiSpan*2+1},(_,i)=>{
 const k=i-jiSpan,oct=Math.floor(k/jiScale.length)
 let [a,b]=jiScale[(k+jiSpan)%jiScale.length]
 if(oct>0)a*=2**oct;else b*=2**(-oct)
 while(a%2===0&&b%2===0){a/=2;b/=2}
 return {label:a+':'+b,mult:a/b}
})
// One shared pitch offset for all partials within an element, updated once per sound frame.
function advancePitch(host,now){
 const dt=host.lastPitchTime==null?0:Math.max(0,now-host.lastPitchTime)
 host.lastPitchTime=now
 const mult=(host.pitchRatio||1)*(host.inputPitch?.()||1),depth=host.driftAmplitude||0
 if(!depth){host.driftedRatio=mult;return}
 host.driftPhase=((host.driftPhase||0)+dt*host.driftSpeed)%1
 host.driftedRatio=mult*2**(depth*Math.sin(2*Math.PI*host.driftPhase)/1200)
}
// One oscillator per ring, shared by every listener even with percussion muted.
const multipliers=new Map(jiIntervals.map(q=>[q.label,q.mult]))
function ringPitch(voice,clock,time){
 clock.pitchRatio=multipliers.get(voice.ratio)??1
 clock.driftSpeed=voice.driftSpeed??.1
 clock.driftAmplitude=voice.driftAmplitude??0
 advancePitch(clock,time)
 return clock.driftedRatio
}
function initDrift(u){
 u.driftSpeed=Number.isFinite(u.driftSpeed)?clamp(u.driftSpeed,.01,2):.10
 u.driftAmplitude=Number.isFinite(u.driftAmplitude)?clamp(u.driftAmplitude,0,100):0
 u.host.driftSpeed=u.driftSpeed;u.host.driftAmplitude=u.driftAmplitude
 u.host.driftPhase=Math.random();u.host.lastPitchTime=null
}

export { jiSpan, jiIntervals, advancePitch, ringPitch, initDrift };
