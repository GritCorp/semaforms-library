import { sharedAudio, getMaster } from './master.js';
import { attachEnsemble } from './ensemble.js';
import { attachDelay } from './delay.js';

// Waveform-similarity overlap-add. Match phases across adjacent windows, keeping
// the read clock independent of the alignment correction. Input is mono speech.
function stretch(input, sr, factor){
 if(Math.abs(factor-1)<.0001)return input
 const hop=Math.round(sr*.021),radius=Math.round(sr*.008)
 const size=Math.max(1,Math.round(input.length*factor))
 const out=new Float32Array(size),window=new Float32Array(hop)
 for(let i=0;i<hop;i++)window[i]=.5-.5*Math.cos(Math.PI*i/hop)
 out.set(input.subarray(0,Math.min(size,hop*2)))
 for(let at=hop;at<size;at+=hop){
  const pos=Math.floor(at/factor),overlap=Math.min(hop,size-at)
  const left=Math.max(0,pos-radius),right=Math.min(pos+radius,input.length-overlap)
  let pick=Math.min(pos,Math.max(0,right)),best=-2
  function match(a,b,step,stride){
   for(let j=a;j<=b;j+=step){
    let cross=0,xx=1e-8,yy=1e-8
    for(let i=0;i<overlap;i+=stride){
     const x=out[at+i],y=input[j+i]
     cross+=x*y;xx+=x*x;yy+=y*y
    }
    const score=cross/Math.sqrt(xx*yy)-.09*((j-pos)/radius)**2
    if(score>best){best=score;pick=j}
   }
  }
  const jump=Math.max(2,Math.round(sr/7000))
  match(left,right,jump,5)
  best=-2;match(Math.max(left,pick-jump),Math.min(right,pick+jump),1,2)
  for(let i=0;i<overlap;i++)out[at+i]+=window[i]*((input[pick+i]||0)-out[at+i])
  if(at+hop<size)out.set(input.subarray(pick+hop,pick+hop+Math.min(hop,size-at-hop)),at+hop)
 }
 return out
}
function pitchTime(data,sr,rate,st){
 const speed=2**(st/12)
 return {pcm:stretch(data,sr,speed/rate),speed}
}
// A diffuse stereo field with sparse early reflections. Tail is RT60 in seconds.
function chamber(sr,seconds,side){
 const a=new Float32Array(Math.round(sr*seconds))
 let seed=side?23129:503459,low=0,energy=0
 for(let i=0;i<a.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const t=i/sr
  low+=(seed/2147483648-1-low)*.44
  const v=low*Math.min(1,t/.028)*Math.exp(-6.908*t/seconds)
  a[i]=v;energy+=v*v
 }
 const k=.74/Math.sqrt(energy||1)
 for(let i=0;i<a.length;i++)a[i]*=k
 for(const [j,t] of [.007,.0127,.019,.027,.034].entries()){
  a[Math.round(sr*(t+side*.0019))]+=(j%2?-.23:.29)/(1+j*.31)
 }
 return a
}
function gains(wet){const v=wet*Math.PI/200;return [Math.cos(v),Math.sin(v)]}
function voiceBus(host,p){
 const ctx=sharedAudio(),n=()=>ctx.createGain(),mix=n(),output=n(),dry=n(),wet=n()
 const predelay=ctx.createDelay(.3),analyse=ctx.createAnalyser()
 analyse.fftSize=512
 const samples=new Float32Array(512)
 let ir=null,tail=0,timer,level=0,current=null,alive=true
 const voices=['A','B'].map(w=>{
  const gain=n(),pan=ctx.createStereoPanner()
  gain.connect(pan);pan.connect(dry);pan.connect(predelay)
  return {w,gain,pan}
 })
 dry.connect(mix);wet.connect(mix);mix.connect(analyse);mix.connect(output);output.connect(getMaster(host))
 const fx=attachEnsemble(ctx,mix,output,host),delay=attachDelay(ctx,output,getMaster(host),host)
 const ramp=(param,v)=>param.setTargetAtTime(v,ctx.currentTime,.018)
 function replace(){
  if(!alive)return
  const conv=ctx.createConvolver(),data=ctx.createBuffer(2,Math.round(ctx.sampleRate*p.tail),ctx.sampleRate)
  for(let j=0;j<2;j++)data.getChannelData(j).set(chamber(ctx.sampleRate,p.tail,j))
  conv.normalize=false;conv.buffer=data
  const v=n();v.gain.value=0;predelay.connect(conv);conv.connect(v);v.connect(wet);ramp(v.gain,1)
  if(ir){
   const old=ir;ramp(old.v.gain,0)
   setTimeout(()=>{try{predelay.disconnect(old.conv)}catch{}old.conv.disconnect();old.v.disconnect()},145)
  }
  ir={conv,v}
 }
 function controls(){
  const [a,b]=gains(p.wet)
  ramp(dry.gain,a);ramp(wet.gain,b);ramp(predelay.delayTime,p.pre/1000)
  for(const {w,gain,pan} of voices){
   ramp(gain.gain,p['level'+w]/100);ramp(pan.pan,p['pan'+w]/100)
  }
  if(p.tail!==tail){tail=p.tail;clearTimeout(timer);if(ir)timer=setTimeout(replace,190);else replace()}
 }
 controls()
 function stopSource(){
  if(current){current.onended=null;try{current.stop()}catch{}current.disconnect();current=null}
 }
 return {
  controls,ctx,
  volume(v){ramp(output.gain,(v/100)**1.35)},
  power(){
   fx.update();delay.update();analyse.getFloatTimeDomainData(samples)
   let sum=0;for(const x of samples)sum+=x*x
   level=.58*level+.42*Math.min(1,Math.sqrt(sum/samples.length)*8);return level
  },
  play(raw,w,finished){
   stopSource()
   const {pcm,speed}=pitchTime(raw.getChannelData(0),raw.sampleRate,p['rate'+w],p['pitch'+w])
   const audio=ctx.createBuffer(1,pcm.length,raw.sampleRate)
   audio.getChannelData(0).set(pcm)
   const src=ctx.createBufferSource()
   src.buffer=audio;src.playbackRate.value=speed
   src.connect(voices[+(w==='B')].gain);current=src
   src.onended=()=>{src.disconnect();if(current===src){current=null;finished()}}
   src.start()
  },
  stopSource,
  close(){
   alive=false;clearTimeout(timer);stopSource();fx.stop();delay.stop()
   output.gain.value=0;setTimeout(()=>{mix.disconnect();output.disconnect()},240)
   for(const node of [dry,wet,predelay,ir?.conv,ir?.v,analyse,...voices.flatMap(x=>[x.gain,x.pan])])node?.disconnect()
  }
 }
}
export { stretch, pitchTime, chamber, gains, voiceBus };
