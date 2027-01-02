import { hat } from './classic-drums.js';
import { sharedAudio, getMaster } from './master.js';
import { attachDelay } from './delay.js';
import { attachEnsemble } from './ensemble.js';
import { advancePitch } from '../core/tuning.js';
import { dynamics, soundBuffer, pack } from './pm-synthesis.js';

async function readSample(file){
 if(!file?.size||file.size>35e6)throw Error('Choose an audio file under 35 MB.')
 const ctx=sharedAudio(),src=await ctx.decodeAudioData(await file.arrayBuffer())
 const length=Math.floor(Math.min(4,src.duration)*48000)
 if(length<480)throw Error('Choose at least 10 ms of audio.')
 const x=new Float32Array(length)
 for(let c=0;c<src.numberOfChannels;c++){
  const a=src.getChannelData(c)
  for(let j=0;j<length;j++){
   const p=j*src.sampleRate/48000,k=Math.floor(p)
   x[j]+=(a[k]+((a[k+1]??a[k])-a[k])*(p-k))/src.numberOfChannels
  }
 }
 return {name:file.name.slice(0,64),data:pack(x)}
}
const impulses=new WeakMap()
function impulse(ctx){
 if(!impulses.has(ctx)){
  const len=Math.floor(ctx.sampleRate*2.2),ir=ctx.createBuffer(2,len,ctx.sampleRate)
  let seed=493
  for(let j=0;j<2;j++){
   const a=ir.getChannelData(j)
   for(let i=0;i<len;i++)if(i>=.009*ctx.sampleRate){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    a[i]=(seed/2147483648-1)*(1-i/len)**3.6
   }
  }
  impulses.set(ctx,ir)
 }
 return impulses.get(ctx)
}
// The sequencer schedules each ring independently, sometimes out of time order.
function choke(a,b){
 if(a.cancelled||b.cancelled||!a.audible||!b.audible)return
 const bass=a.i===b.i&&a.bass&&b.bass&&(a.long||b.long)
 if(!bass&&(!hat(a.v.id)||!hat(b.v.id)))return
 const simultaneous=Math.abs(a.when-b.when)<.00025
 const first=simultaneous?(a.v.id.endsWith('CH')&&b.v.id.endsWith('OH')?b:a):a.when<b.when?a:b
 const at=Math.max(a.when,b.when)
 if(first.end&&first.end<=at+.013)return
 first.end=at+.013
 first.g.gain.setTargetAtTime(0,at,.002)
 if(first===a)first.s.stop(first.end)
}
function percussionAudio(host){
 let ctx,input,out,rev,fx,delay,enabled=false,playing=true,volume=40
 const live=new Set(),counts=Array(16).fill(0)
 function setup(){
  if(ctx)return
  ctx=sharedAudio()
  input=ctx.createDynamicsCompressor();input.threshold.value=-5;input.ratio.value=14
  input.knee.value=3;input.attack.value=.002;input.release.value=.13
  rev=ctx.createConvolver();rev.buffer=impulse(ctx);rev.connect(input)
  out=ctx.createGain();out.gain.value=0;input.connect(out);out.connect(getMaster(host))
  fx=attachEnsemble(ctx,input,out,host);delay=attachDelay(ctx,out,getMaster(host),host)
 }
 function update(){
  if(!ctx||!enabled||!playing)return
  fx.update();delay.update()
 }
 function level(){
  if(ctx)out.gain.setTargetAtTime(enabled&&playing?.68*(volume/100)**1.5:0,ctx.currentTime,.007)
 }
 function cancel(all=false){
  if(!ctx)return
  const t=ctx.currentTime
  for(const a of live)if(all||a.when>t+.001){
   a.cancelled=true;a.g.gain.setTargetAtTime(0,t,.002);a.s.stop(t+(all?.01:0))
  }
 }
 function gate(){
  level()
  if(!enabled||!playing){cancel(true);fx?.stop();delay?.stop();host.lastPitchTime=null}
  else update()
 }
 function mix(a,init=false){
  const {v,voices,count}=a
  const solo=voices.some((x,i)=>i<count&&x.solo)
  const adjust=(p,value)=>{if(init)p.value=value;else p.setTargetAtTime(value,ctx.currentTime,.006)}
  adjust(a.g.gain,v.mute||solo&&!v.solo?0:a.amp*v.vol/100)
  adjust(a.pan.pan,v.pan*.01);adjust(a.send.gain,v.rev*.0076)
 }
 function hit(voices,{i,count,amp=1,ratio=1,delay=0}){
  if(!enabled||!playing||!ctx)return false
  const v=voices[i],when=ctx.currentTime+delay
  const d=dynamics(v,i,counts[i]++)
  advancePitch(host,ctx.currentTime)
  const s=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner(),send=ctx.createGain()
  s.buffer=soundBuffer(ctx,v,d.take)
  s.playbackRate.value=Math.max(.01,Math.min(32,ratio*d.ratio*(host.driftedRatio||1)))
  const bass=v.id==='8BD'&&v.blend<100
  const a={s,g,pan,send,amp:amp*d.gain,when,voices,v,count,i,bass,long:v.release>110}
  mix(a,true)
  a.audible=g.gain.value>0
  if(bass||hat(v.id))for(const other of live)choke(other,a)
  s.connect(g);g.connect(pan);pan.connect(input);pan.connect(send);send.connect(rev)
  live.add(a)
  s.onended=()=>{live.delete(a);for(const n of [s,g,pan,send])n.disconnect()}
  s.start(when);if(a.end)s.stop(a.end)
  return true
 }
 return {hit,update,cancel,remix(){for(const a of live)if(!a.cancelled&&!a.end)mix(a)},
  volume(n){volume=n;level()},play(on){playing=on;gate()},
  sound(on){if(on)setup();enabled=on;gate()},
  stop(){enabled=false;gate();out?.disconnect();rev?.disconnect();input?.disconnect()}}
}
export { percussionAudio, readSample, choke };
