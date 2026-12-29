const masterDefaults={volume:80,drive:0}
function masterSettings(data){
 const out={...masterDefaults}
 for(const key of Object.keys(out)){
  if(Number.isFinite(data?.[key]))out[key]=Math.max(0,Math.min(100,Math.round(data[key])))
 }
 return out
}

function masterGains({volume,drive}){
 const amount=drive/100
 const boost=320**(amount**.7)
 const mix=1-(1-amount)**3
 // Above the original 80% reference, split the extra 18 dB around compression.
 const top=Math.max(0,(volume-80)/20)
 // Match the shaped path at a reference peak of 0.18. Keep zero drive fully dry.
 return {dry:1-mix,boost,wet:mix*.18/Math.tanh(.18*boost),
  volume:.7*(volume/80)**2*10**(.5*top),trim:10**(.4*top)}
}

function createMaster(ctx,settings){
 const input=ctx.createGain(),dry=ctx.createGain(),boost=ctx.createGain()
 const shape=ctx.createWaveShaper(),wet=ctx.createGain(),volume=ctx.createGain()
 // Scale the shaper domain to +/- 4 so high input levels approach saturation smoothly.
 shape.curve=Float32Array.from({length:8193},(_,i)=>Math.tanh((i-4096)/1024))
 shape.oversample='2x'
 input.connect(dry);dry.connect(volume)
 input.connect(boost);boost.connect(shape);shape.connect(wet);wet.connect(volume)
 const lim=ctx.createDynamicsCompressor()
 lim.threshold.value=-12;lim.ratio.value=12
 // Both speakers and recorder share the final soft ceiling. Pass quiet samples unchanged.
 const trim=ctx.createGain(),ceiling=ctx.createWaveShaper()
 ceiling.curve=Float32Array.from({length:8193},(_,i)=>{
  const x=(i-4096)/4096,a=Math.abs(x)
  return a<=.8?x:Math.sign(x)*(.8+.15*Math.tanh((a-.8)/.15))
 })
 volume.connect(lim);lim.connect(trim);trim.connect(ceiling)
 ceiling.connect(ctx.destination);ctx.captureBus=ceiling
 function apply(settings,initial=false){
  const values=masterGains(settings)
  values.boost/=4
  for(const [key,node] of Object.entries({dry,boost,wet,volume,trim})){
   if(initial)node.gain.value=values[key]
   else node.gain.setTargetAtTime(values[key],ctx.currentTime,.012)
  }
 }
 apply(settings,true)
 return {input,apply}
}

let ac,graph,settings=masterSettings()
function setMaster(data){
 settings=masterSettings(data)
 graph?.apply(settings)
 return settings
}
function sharedAudio(){
 if(!ac){
  const ctx=new (window.AudioContext||window.webkitAudioContext)()
  graph=createMaster(ctx,settings)
  ac=ctx
 }
 return ac
}
function getMaster(){return graph.input}

// A read-only tap after the soft ceiling, shared by Canvas and Stage.
function stereoMeter(ctx,output){
 const split=ctx.createChannelSplitter(2)
 output.connect(split)
 const channels=[0,1].map(i=>{
  const analyser=ctx.createAnalyser()
  analyser.fftSize=ctx.sampleRate>60000?4096:2048
  split.connect(analyser,i)
  return {analyser,samples:new Float32Array(analyser.fftSize),level:0,peak:0,hold:0}
 })
 let last
 return now=>{
  const dt=last===undefined?33:Math.max(0,now-last)
  last=now
  for(const channel of channels){
   const {analyser,samples}=channel
   analyser.getFloatTimeDomainData(samples)
   let sum=0,peak=0
   for(let i=0;i<samples.length;i++){
    const v=samples[i]
    sum+=v*v;peak=Math.max(peak,Math.abs(v))
   }
   const rms=Math.sqrt(sum/samples.length)
   // Approach 99% of a sustained level in 300 ms. Hold peaks for half a second.
   channel.level+= (rms-channel.level)*(1-Math.exp(-dt/(rms>channel.level?65:180)))
   if(peak>=channel.peak){channel.peak=peak;channel.hold=now+500}
   else if(now>channel.hold)channel.peak=Math.max(peak,channel.peak*10**(-dt*.0012))
  }
  return channels
 }
}
let meter
function readMaster(now){
 if(!ac)return null
 meter??=stereoMeter(ac,ac.captureBus)
 return meter(now)
}

export { sharedAudio, getMaster, masterDefaults, masterSettings, masterGains, createMaster, setMaster, stereoMeter, readMaster };
