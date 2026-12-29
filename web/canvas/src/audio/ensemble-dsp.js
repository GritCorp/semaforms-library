// Self-contained so the inline worklet and buffered fallback run identical code.
function ensembleDSP(){
 const tau=2*Math.PI
 class Ensemble {
  constructor(sr){
   this.sr=sr
   const size=2**Math.ceil(Math.log2(sr*7))
   this.mask=size-1
   this.left=new Float32Array(size)
   this.right=new Float32Array(size)
   this.write=0
   this.time=0
   this.voices=[]
   this.scale=0
  }
  configure(p){
   if(this.p?.seed!==p.seed){
    this.rng=p.seed||1
    this.voices=[]
   }
   if(p.freeze&&!this.p?.freeze){
    // Recirculate a recent slice, with a crossfade across its loop point.
    this.captureEnd=this.write
    this.loop=Math.max(1,Math.min(this.write,Math.round(this.sr*p.grain*.001)))
    this.cross=Math.min(Math.floor(this.loop*.2),Math.floor(.025*this.sr))
    this.cursor=0
   }
   this.p=p
   let i=0
   for(const g of p.groups){
    for(let j=0;j<g.count&&i<64;j++,i++){
     const v=this.voices[i]??=this.voice()
     v.ratio=g.ratio
     v.level=g.level
    }
   }
   this.voices.length=i
  }
  random(){
   this.rng=(Math.imul(this.rng,1664525)+1013904223)>>>0
   return this.rng/4294967296
  }
  voice(){
   const offset=this.random()
   return {pan:this.random()*2-1,tune:this.random()*2-1,lag:this.random(),
    phase:this.random()*tau,rate:.65+.7*this.random(),motion:this.random()*tau,
    heads:[{phase:offset},{phase:(offset+.5)%1}]}
  }
  // Start far enough behind the writer that even an upward shift cannot overtake it.
  grain(h,v,phase){
   const p=this.p,sr=this.sr
   const reverse=p.direction==='Reverse'||(p.direction==='Mixed'&&this.random()<.5)
   const length=v.length
   h.rate=(reverse?-1:1)*v.pitch
   h.inc=1/length
   const lag=sr*.001*(p.delay*v.lag+p.scatter*this.random())
   h.read=this.write-2-lag-Math.max(0,h.rate-1)*length+phase*length*(h.rate-1)
   h.gain=10**(-p.dynamics*this.random()/20)
  }
  render(l,r,L,R){
   const p=this.p,n=L.length,sr=this.sr,mask=this.mask
   L.fill(0);R.fill(0)
   if(p.freeze){
    for(let i=0;i<n;i++){
     const k=(this.write+i)&mask
     const a=(this.captureEnd-this.loop+this.cursor)&mask
     const b=(this.captureEnd-this.cross+this.cursor)&mask
     const mix=this.cursor<this.cross?this.cursor/this.cross:1
     this.left[k]=this.left[b]*(1-mix)+this.left[a]*mix
     this.right[k]=this.right[b]*(1-mix)+this.right[a]*mix
     if(++this.cursor===this.loop-this.cross){
      // Once the first seam has been blended, repeat that exact period.
      this.captureEnd=this.write+i+1
      this.loop-=this.cross
      this.cross=0
      this.cursor=0
     }
    }
   }else{
    for(let i=0;i<n;i++){
     const k=(this.write+i)&mask
     this.left[k]=l?.[i]||0;this.right[k]=r?.[i]||0
    }
   }
   const dt=n/sr
   for(const v of this.voices){
    v.phase=(v.phase+tau*dt*p.wanderSpeed*v.rate)%tau
    v.motion=(v.motion+tau*dt*p.speed*v.rate)%tau
    v.cents=v.tune*p.detune+p.wander*Math.sin(v.phase)
    v.pitch=v.ratio*2**(v.cents/1200)
    v.x=Math.max(-1,Math.min(1,(v.pan+p.movement*.01*Math.sin(v.motion))*p.width*.01))
    const a=(1+v.x)*Math.PI/4,gl=Math.cos(a)*v.level,gr=Math.sin(a)*v.level
    v.length=sr*.001*p.grain*(.85+.15*v.lag)
    v.power=0
    for(const h of v.heads){
     if(h.read===undefined)this.grain(h,v,h.phase)
     let energy=0
     for(let i=0;i<n;i++){
      if(h.phase>=1){
       h.phase-=1
       this.grain(h,v,h.phase)
       h.read+=i
      }
      const k=Math.floor(h.read),f=h.read-k,b=k&mask,c=(k+1)&mask
      const x=Math.max(0,Math.min(1,.5+(.25-Math.abs(h.phase-.5))*p.edge))
      const w=x*x*(3-2*x)
      const left=this.left[b]*(1-f)+this.left[c]*f,right=this.right[b]*(1-f)+this.right[c]*f
      const mid=.5*(left+right),side=.005*p.width*(left-right),amp=w*h.gain
      L[i]+=(mid+side)*amp*gl;R[i]+=(mid-side)*amp*gr
      energy+=(mid*mid+side*side)*amp*amp
      h.phase+=h.inc
      h.read+=h.rate
     }
     v.power+=energy*v.level*v.level/n
    }
   }
   this.write+=n
   // Interpolate between coherent and uncorrelated summation. Bound extreme peaks.
   const count=this.voices.length
   const target=1/Math.sqrt(count*(1+.045*(count-1)))
   const smoothing=1-Math.exp(-1/(.012*sr))
   for(let i=0;i<n;i++){
    this.scale+=(target-this.scale)*smoothing
    L[i]=Math.tanh(L[i]*this.scale);R[i]=Math.tanh(R[i]*this.scale)
   }
   this.time+=dt
  }
  view(){
   return this.voices.map(v=>[v.x,v.cents,Math.sqrt(v.power),v.heads[0].phase,v.ratio])
  }
 }
 if(typeof AudioWorkletProcessor!=='undefined'){
  registerProcessor('sf-ensemble',class extends AudioWorkletProcessor{
   constructor(options){
    super()
    this.engine=new Ensemble(sampleRate)
    this.engine.configure(options.processorOptions)
    this.next=0
    this.port.onmessage=({data})=>{
     if(data===null)this.done=true
     else this.engine.configure(data)
    }
   }
   process([input],[[L,R]]){
    if(this.done)return false
    this.engine.render(input[0],input[1]??input[0],L,R)
    if(this.engine.p.watch&&this.engine.time>=this.next){
     this.next=this.engine.time+.05
     this.port.postMessage(this.engine.view())
    }
    return true
   }
  })
 }
 return Ensemble
}
export { ensembleDSP };
