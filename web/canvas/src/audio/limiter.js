// One envelope for both channels. A complete block of advance warning lets
// the gain settle before a peak reaches the output, including at block edges.
class LinkedLimiter {
 constructor(rate){
  this.n=Math.ceil(rate*.005)
  this.l=new Float32Array(this.n)
  this.r=new Float32Array(this.n)
  this.g=new Float64Array(this.n).fill(1)
  this.sum=this.n
  this.pos=0
  this.last=this.peak=this.block=0
  this.history=new Float64Array(6)
  this.gain=1
  this.release=Math.exp(-1/(rate*.2))
 }
 render(a,b,l,r){
  const n=this.n
  for(let i=0;i<l.length;i++){
   const j=this.pos,x=a?.[i]||0,y=b?.[i]||0
   this.peak=Math.max(this.peak,Math.abs(x),Math.abs(y))
   // Retain every peak for at least n more samples. The moving average
   // smooths attacks and the release bridges successive sub-bass cycles.
   const target=.78/Math.max(.78,this.last,this.peak)
   this.gain=Math.min(target,1-(1-this.gain)*this.release)
   this.sum+=this.gain-this.g[j]
   this.g[j]=this.gain
   l[i]=this.l[j]*this.sum/n
   r[i]=this.r[j]*this.sum/n
   this.l[j]=x;this.r[j]=y
   if(++this.pos===n){
    // Hold six 5 ms blocks so deep fundamentals never retrigger the release.
    this.history[this.block]=this.peak
    this.block=(this.block+1)%this.history.length
    this.last=this.peak=this.pos=0
    for(let k=0;k<this.history.length;k++)this.last=Math.max(this.last,this.history[k])
   }
  }
 }
}
function limiterCode(){
 return LinkedLimiter.toString()+`
 registerProcessor('sf-linked-peak',class extends AudioWorkletProcessor{
  constructor(){super();this.lim=new LinkedLimiter(sampleRate);this.timer=0}
  process([src],[[l,r]]){
   this.lim.render(src[0],src[1]||src[0],l,r)
   if((this.timer+=l.length)>sampleRate/25){
    this.timer=0
    this.port.postMessage(20*Math.log10(this.lim.sum/this.lim.n))
   }
   return true
  }
 })`
}
async function installLimiter(ctx,input,fallback,output){
 if(!ctx.audioWorklet||typeof AudioWorkletNode==='undefined')return
 if(!/^https?:$/.test(globalThis.location?.protocol))return
 try{
  await ctx.audioWorklet.addModule(new URL('chaotic-worklet.js',location.href).href)
  const node=new AudioWorkletNode(ctx,'sf-linked-peak',{outputChannelCount:[2],channelCount:2,channelCountMode:'explicit'})
  node.port.onmessage=e=>{if(ctx.peakLimiter===node)node.reduction=e.data}
  node.onprocessorerror=()=>{
   node.disconnect();input.disconnect(node);fallback.connect(output);ctx.peakLimiter=fallback
  }
  input.connect(node);fallback.disconnect(output);node.connect(output)
  ctx.peakLimiter=node
 }catch{/* Native protection stays connected when worklets are unavailable. */}

}
export { limiterCode, LinkedLimiter, installLimiter };
