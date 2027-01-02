const stripBounds={trim:[-24,12],low:[-12,12],mid:[-12,12],high:[-12,12],pan:[-100,100],level:[-60,6],room:[0,100],echo:[0,100]}
function stripSettings(data,master=false){
 const values={}
 for(const [key,[min,max]] of Object.entries(stripBounds)){
  if(master&&['pan','level'].includes(key))continue
  const v=data?.[key]
  values[key]=Number.isFinite(v)?Math.max(min,Math.min(max,v)):master&&['room','echo'].includes(key)?65:0
 }
 if(!master){values.mute=data?.mute===true;values.solo=data?.solo===true}
 return values
}
function dbGain(db){return db<=-60?0:10**(db/20)}
function equalizer(ctx,destination){
 const input=ctx.createGain(),bands={}
 let last=input
 for(const [name,type,hz] of [['low','lowshelf',110],['mid','peaking',1200],['high','highshelf',6500]]){
  const f=bands[name]=ctx.createBiquadFilter()
  f.type=type;f.frequency.value=hz
  last.connect(f);last=f
 }
 last.connect(destination)
 return {input,apply(v,init){
  setValue(ctx,input.gain,dbGain(v.trim),init)
  for(const name in bands)setValue(ctx,bands[name].gain,v[name],init)
 },close(){input.disconnect();for(const f of Object.values(bands))f.disconnect()}}
}
function setValue(ctx,param,value,init){
 if(init)param.value=value
 else param.setTargetAtTime(value,ctx.currentTime,.009)
}
// Post-fader sends share one stereo room and one filtered feedback delay.
function effects(ctx,destination){
 const returns={}
 let values=stripSettings(null,true)
 function send(key){
  if(returns[key])return returns[key].input
  const input=ctx.createGain(),out=ctx.createGain(),nodes=[input,out]
  if(key==='room'){
   const conv=ctx.createConvolver(),ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*2.35),ctx.sampleRate)
   for(let c=0;c<2;c++){
    const a=ir.getChannelData(c)
    let seed=8129+c,y=0
    for(let i=0;i<a.length;i++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0
     y+=.34*(seed/2147483648-1-y)
     a[i]=y*Math.min(1,i/(ctx.sampleRate*.025))*Math.exp(-6.9*i/a.length)
    }
   }
   conv.buffer=ir;input.connect(conv);conv.connect(out);nodes.push(conv)
  }else{
   const tap=ctx.createDelay(),tone=ctx.createBiquadFilter(),feed=ctx.createGain()
   tap.delayTime.value=.375;tone.frequency.value=4300;feed.gain.value=.36
   input.connect(tap);tap.connect(tone);tone.connect(out);tone.connect(feed);feed.connect(tap)
   nodes.push(tap,tone,feed)
  }
  out.gain.value=values[key]/100;out.connect(destination)
  returns[key]={input,out,nodes}
  return input
 }
 return {send,apply(v){
  values=v
  for(const key in returns)setValue(ctx,returns[key].out.gain,v[key]/100)
 },clear(){
  for(const key in returns){
   for(const node of returns[key].nodes)node.disconnect()
   delete returns[key]
  }
 }}
}
function channel(ctx,host,destination,fx){
 const pan=ctx.createStereoPanner(),eq=equalizer(ctx,pan),post=ctx.createGain(),sends={}
 pan.connect(post);post.connect(destination)
 function apply(init=false){
  const v=host.strip
  eq.apply(v,init)
  setValue(ctx,pan.pan,v.pan/100,init)
  setValue(ctx,post.gain,host.stripSilent?0:dbGain(v.level),init)
  for(const key of ['room','echo']){
   if(!sends[key]&&v[key]){
    const node=sends[key]=ctx.createGain()
    node.gain.value=0;post.connect(node);node.connect(fx.send(key))
   }
   if(sends[key])setValue(ctx,sends[key].gain,v[key]/100,init)
  }
 }
 apply(true)
 return {input:eq.input,pre:pan,post,apply,close(){
  eq.close();pan.disconnect();post.disconnect()
  for(const node of Object.values(sends))node.disconnect()
 }}
}
export { stripSettings, stripBounds, dbGain, equalizer, effects, channel };
