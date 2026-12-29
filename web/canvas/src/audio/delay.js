// Quarter-note multiples. The linked ring's playback speed scales its tempo.
const divisions={'1/32':.125,'1/16':.25,'1/8 T':1/3,'1/8':.5,'1/8 D':.75,'1/4 T':2/3,'1/4':1,'1/4 D':1.5,'1/2':2,'1 bar':4}
const delayModes=['Stereo','Ping-pong','Tape','Diffuse']
const delayRanges={
 wobble:['Wobble',0,100,1,18,'%'],rate:['Wobble rate',.1,3,.1,.6,' Hz'],
 diffusion:['Diffusion',0,100,1,75,'%'],
 time:['Time',10,4000,5,375,' ms'],feedback:['Feedback',0,92,1,32,'%'],
 width:['Width',0,100,1,85,'%'],warmth:['Warmth',0,100,1,35,'%'],
 lowCut:['Low cut',20,1000,5,100,' Hz'],mix:['Mix',0,100,1,23,'%'],
 bpm:['Tempo',40,240,1,120,' BPM']
}
const delayPresets={
 'Soft echo':{},
 'Ping-pong':{mode:'Ping-pong',time:300,feedback:45,width:100,warmth:20,mix:30},
 'Tape slap':{mode:'Tape',time:110,feedback:12,warmth:78,lowCut:155,width:55,mix:22},
 'Long dusk':{mode:'Diffuse',time:840,feedback:62,warmth:70,lowCut:160,width:90,mix:32}
}
function delaySettings(data){
 const p={enabled:data?.enabled===true,mode:delayModes.includes(data?.mode)?data.mode:'Stereo',
  sync:data?.sync===true,division:Object.hasOwn(divisions,data?.division)?data.division:'1/8'}
 for(const [k,[,min,max,step,d]] of Object.entries(delayRanges)){
  const value=Number.isFinite(data?.[k])?data[k]:d
  p[k]=Number(Math.max(min,Math.min(max,min+Math.round((value-min)/step)*step)).toFixed(2))
 }
 return p
}
function delayTime(p,tempo){
 return p.sync?Math.min(8000,60000*divisions[p.division]/(tempo>0?tempo:p.bpm)):p.time
}
// A shared, deterministic stereo impulse. Keep convolution outside the feedback
// loop so changing diffusion cannot increase the loop gain.
const impulses=new WeakMap()
function diffuseImpulse(ctx){
 if(impulses.has(ctx))return impulses.get(ctx)
 const size=Math.round(ctx.sampleRate*1.8),buffer=ctx.createBuffer(2,size,ctx.sampleRate)
 let seed=2177
 for(let ch=0;ch<2;ch++){
  const data=buffer.getChannelData(ch)
  let energy=0
  for(let i=0;i<size;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   data[i]=(seed/2147483648-1)*Math.min(1,i/(.008*ctx.sampleRate))*Math.exp(-6*i/size)
   energy+=data[i]**2
  }
  const scale=1/Math.sqrt(energy)
  for(let i=0;i<size;i++)data[i]*=scale
 }
 impulses.set(ctx,buffer)
 return buffer
}
// Take the send after the ring-controlled level so a closing gate leaves the echoes intact.
function attachDelay(ctx,input,output,host){
 let dry,active,lastVersion,lastTime
 function ramp(param,target,initial=false){
  if(initial)param.value=target
  else param.setTargetAtTime(target,ctx.currentTime,.018)
 }
 function build(mode){
  const nodes=[]
  function keep(n){nodes.push(n);return n}
  function gain(value=1){const g=keep(ctx.createGain());g.gain.value=value;return g}
  function filter(type){
   const f=keep(ctx.createBiquadFilter())
   f.type=type;f.Q.value=-3.1
   return f
  }
  const send=gain(),split=keep(ctx.createChannelSplitter(2)),merge=keep(ctx.createChannelMerger(2)),wet=gain(0)
  send.channelCount=2;send.channelCountMode='explicit'
  send.connect(split)
  const direct=gain()
  merge.connect(direct);direct.connect(wet)
  let wash,osc,depth
  if(mode==='Diffuse'){
   const convolver=keep(ctx.createConvolver())
   convolver.normalize=false;convolver.buffer=diffuseImpulse(ctx)
   wash=gain(0);merge.connect(convolver);convolver.connect(wash);wash.connect(wet)
  }
  if(mode==='Tape'){
   osc=keep(ctx.createOscillator());depth=gain(0)
   osc.connect(depth);osc.start()
  }
  const lanes=[0,1].map(()=>{
   const tap=keep(ctx.createDelay(8.01)),hp=filter('highpass'),lp=filter('lowpass')
   tap.connect(hp)
   if(osc){
    depth.connect(tap.delayTime)
    const shape=keep(ctx.createWaveShaper())
    shape.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh(3*(i/512-1))/3)
    hp.connect(shape);shape.connect(lp)
   }else hp.connect(lp)
   return {tap,hp,lp,straight:gain(0),cross:gain(0),feed:gain(0),bleed:gain(0),near:gain(0),far:gain(0)}
  })
  for(const [i,lane] of lanes.entries()){
   const {tap,lp,straight,cross,feed,bleed,near,far}=lane
   split.connect(feed,i);feed.connect(tap)
   split.connect(bleed,1-i);bleed.connect(tap)
   lp.connect(straight);straight.connect(tap)
   lp.connect(cross);cross.connect(lanes[1-i].tap)
   lp.connect(near);near.connect(merge,0,i)
   lp.connect(far);far.connect(merge,0,1-i)
  }
  if(!dry){
   dry=ctx.createGain();input.disconnect(output);input.connect(dry);dry.connect(output)
  }
  input.connect(send);wet.connect(output)
  return {lanes,wet,send,nodes,mode,osc,depth,direct,wash}
 }
 function stop(){
  if(!active)return
  const old=active;active=null
  ramp(dry.gain,1);ramp(old.wet.gain,0);ramp(old.send.gain,0)
  setTimeout(()=>{
   old.osc?.stop()
   input.disconnect(old.send)
   for(const node of old.nodes)node.disconnect()
  },130)
 }
 function update(){
  const p=host.delay
  if(!p.enabled||!p.mix){stop();return}
  const time=delayTime(p,p.sync?host.delayTempo?.():0)
  if(active&&lastVersion===host.delayVersion&&lastTime===time)return
  if(active&&active.mode!==p.mode)stop()
  const initial=!active
  active??=build(p.mode)
  lastVersion=host.delayVersion;lastTime=time
  if(active.osc){
   ramp(active.osc.frequency,p.rate,initial)
   ramp(active.depth.gain,p.wobble*.00004,initial)
  }
  if(active.wash){
   const angle=p.diffusion*Math.PI/200
   ramp(active.direct.gain,Math.cos(angle),initial)
   ramp(active.wash.gain,Math.sin(angle),initial)
  }
  const ping=p.mode==='Ping-pong',fb=p.feedback*.01,width=p.width*.01
  for(const [i,v] of active.lanes.entries()){
   ramp(v.tap.delayTime,time*.001,initial)
   ramp(v.hp.frequency,p.lowCut,initial)
   ramp(v.lp.frequency,Math.min(ctx.sampleRate*.45,18000*10**(-1.1*p.warmth/100)),initial)
   ramp(v.feed.gain,ping?(i?0:.5):1,initial)
   ramp(v.bleed.gain,ping&&!i ? .5 : 0,initial)
   ramp(v.straight.gain,ping?0:fb,initial)
   ramp(v.cross.gain,ping?fb:0,initial)
   ramp(v.near.gain,(1+width)*.5,initial)
   ramp(v.far.gain,(1-width)*.5,initial)
  }
  const mix=p.mix*Math.PI/200
  ramp(dry.gain,Math.cos(mix));ramp(active.wet.gain,Math.sin(mix))
 }
 return {update,stop}
}
export { divisions, delayModes, delayRanges, delayPresets, delaySettings, delayTime, attachDelay };
