// Original 48 kHz voice models. No sampled drum ROMs.
// See PERCUSSIVE-MATTER.md for signal paths, reference tunings and approximations.
const rate=48000,tau=2*Math.PI,table=new Map()
const spec={
 BD:['Kick',1.8,94,.84],SD:['Snare',.53,79,.78],CH:['Closed hat',.16,55,.54],
 OH:['Open hat',.89,57,.56],CP:['Clap',.55,77,.76],RS:['Rim',.19,64,.62],
 LT:['Low tom',.86,80,.72],MT:['Mid tom',.72,77,.71],HT:['High tom',.57,75,.69],
 CY:['Cymbal',1.95,57,.57],CB:['Cowbell',.53,62,.57],LC:['Low conga',.48,73,.66],
 MC:['Mid conga',.37,72,.65],HC:['High conga',.32,70,.63],CL:['Clave',.14,58,.65],
 MA:['Maracas',.15,59,.55],RD:['Ride',1.85,59,.60],CR:['Crash',2.24,56,.60]
}
const shared=['BD','SD','CH','OH','CP','RS','LT','MT','HT']
const kits={
 '808':[...shared,'CY','CB','LC','MC','HC','CL','MA'].map(k=>'8'+k),
 '909':[...shared,'RD','CR','BD','SD','CH','OH','CP'].map(k=>'9'+k)
}
const classicIds=[...new Set([...kits['808'],...kits['909']])]
const classicName=id=>spec[id.slice(1)][0]
const classicLevel=id=>spec[id.slice(1)][2]
const hat=id=>/^[89][CO]H$/.test(id)
function preset(name,i){
 if(name!=='909'||i<11)return {}
 return [
  {tune:-3,body:68,sat:24,impact:82},{tune:4,body:70,texture:74,impact:63},
  {tune:-5,body:88,texture:26},{tune:3,body:29,texture:62},{tune:-4,rev:24,texture:38}
 ][i-11]
}
function noise(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
}
// Constant peak biquad responses. Each filter's memory belongs to one source.
function filter(f,q,high=false){
 const w=tau*f/rate,c=Math.cos(w),a=Math.sin(w)/(2*q),z=1/(1+a)
 const b=(high?(1+c)/2:a)*z,d=2*c*z,e=(a-1)*z
 let x1=0,x2=0,y1=0,y2=0
 return x=>{
  const y=b*(high?x-2*x1+x2:x-x2)+d*y1+e*y2
  x2=x1;x1=x;y2=y1;y1=y;return y
 }
}
const decay=(t,tau)=>Math.exp(-t/tau)
const sine=x=>Math.sin(tau*x)
const fall=(t,delta,time)=>delta*time*(1-decay(t,time))
// Nonlinear shaping of a reset triangle, used for the 909 drum oscillators.
function shaped(phase,drive){
 const triangle=1-4*Math.abs(phase+.25-Math.floor(phase+.75))
 return Math.tanh(drive*triangle)
}
function kick(nine,m,speed){
 const snap=filter(3250,1.15),rng=noise(492)
 if(nine)return (t,r)=>{
  const phase=51.5*t+fall(t,101+54*m,.017)+fall(t,390,.00135)+fall(t,9,.060)
  const skin=shaped(phase,1.47+m*2.7)*decay(r,.137)
  const click=(snap(rng())*.49+.43)*decay(t,.0024)
  return Math.tanh((skin+click)*(1.08+1.6*m))
 }
 // Once the pitch settles, advance the 56 Hz mode recursively. Each
 // sample feeds back slightly less energy than the last, even at 6 s.
 const pole=decay(1/rate,.211/speed),c=2*pole*Math.cos(tau*56/rate)
 let y1=0,y2=0
 return (t,r)=>{
  if(t>.5&&speed!==1){
   const y=c*y1-pole*pole*y2
   y2=y1;y1=y
   return Math.tanh(y)
  }
  // Shortened resonance for the first four milliseconds, then a smaller retrigger.
  const p=56*t+56*Math.min(t,.004)+fall(t,3.8+22*m,.037)
  const retrig=t>.004?.17*sine(56*(t-.004)):0
  y2=y1;y1=(sine(p)-retrig+.28*decay(t,.0009))*(1.04+2.7*m)*decay(r,.211)
  return Math.tanh(y1)
 }
}
function snare(nine,m){
 const n=noise(912),hp=filter(nine?1640:1980,.73,true),peak=filter(nine?3690:5160,1.05)
 return (t,r)=>{
  const x=n(),wire=hp(x),bright=peak(x),transient=decay(t,.004)
  if(nine){
   const b=fall(t,162,.0017)+fall(t,24,.024)
   const drum=.62*shaped(181*t+b,1.33)*decay(r,.069)+.44*shaped(334*t+b*1.6,1.25)*decay(r,.041)
   return drum+(.7+m)*wire*decay(r,.078)+.64*bright*decay(r,.032)+x*transient*.41
  }
  return .69*sine(238*t)*decay(r,.044)+.41*sine(476*t)*decay(r,.025)+
   (.66+m)*(.72*wire+.36*bright)*decay(r,.062)+x*transient*.19
 }
}
function clap(nine,m){
 const n=noise(3693),bp=filter(nine?1120:960,1.55),room=filter(nine?1660:1240,1.1)
 const gap=nine?.0104:.0096
 return (t,r)=>{
  const x=n(),local=t%gap
  const bursts=t<3*gap?decay(local,.0032):.93*decay(t-3*gap,.013)
  return bp(x)*bursts+(room(x)*.52+x*.075)*decay(r,.074+.05*m)
 }
}
function drums(k,nine,m){
 const idx=['LT','MT','HT','LC','MC','HC'].indexOf(k)
 const f=(nine?[108,157,212]:[90,135,185,185,280,400])[idx]
 const life=(nine?[.134,.109,.089]:[.121,.083,.061,.084,.063,.048])[idx]
 const n=noise(285+idx),skin=filter(f*3,1.1)
 return (t,r)=>{
  const p=t*f+fall(t,f*((nine?.49:.18)+m*.42),.037)+fall(t,101,.0015)
  const tone=nine?shaped(p,1.41+m)+.24*shaped(p*1.55,1.2)*decay(r,.056):sine(p)
  const air=idx<3?skin(n())*(nine?.64:.3)*decay(r,life*1.2):0
  return tone*decay(r,life)+air+.08*n()*decay(t,.0013)
 }
}
function squares(f,t){
 // Soften the edges over a sample to control aliasing in the metal bank.
 const u=f*t-Math.floor(f*t),dt=f/rate
 return Math.sign(.5-u)*Math.min(1,Math.min(u,1-u,Math.abs(.5-u))/dt)
}
function metal808(k,m){
 const top=filter(7100,2.4),low=filter(3440,1.7),high=filter(6800,.84,true),cut=filter(3250,.8,true)
 const hz=[800,540,522.7,369.6,304.4,205.3],cym=k==='CY'
 return (t,r)=>{
  let x=0
  for(let i=0;i<6;i++)x+=squares(hz[i]*(1+m*i*.032),t+.0047)
  const a=high(top(x)),b=cut(low(x))
  if(cym)return a*(.82*decay(r,.116)+.21*decay(r,.32))+b*.57*decay(r,.296)
  return (a+.24*b)*(k==='CH'?decay(r,.021):.67*decay(r,.19)+.33*decay(r,.032))
 }
}
// The hardware hats and cymbals were PCM. Generate an original inharmonic
// metal source, quantize its compressed signal, then reapply an analog-like envelope.
function metal909(k,m){
 const isHat=k==='CH'||k==='OH',ride=k==='RD',random=noise(isHat?882:ride?199:774)
 const center=isHat?[5960,7350,9340,11180,12650]:ride?[2840,3960,5170,6120,8890,10510]:[2200,3420,4770,5980,7390,9110,11750]
 const bands=center.map((f,i)=>filter(f*(1+m*.02*i),i%2?7:4))
 const cutoff=filter(isHat?5030:ride?2490:1900,.8,true)
 const pick=filter(7840,.69)
 let hold=0,phase=1
 return (t,r)=>{
  const n=random()
  let resonant=0
  for(const band of bands)resonant+=band(n)
  let x=cutoff(resonant*.49+n*.77)
  if(ride)x+=.76*sine(3150*t+1.02*sine(603*t))*decay(r,.17)+.25*sine(4152*t)*decay(r,.57)
  if(isHat)x+=.22*sine(8110*t+2.1*sine(1263*t))+.17*sine(10641*t)*decay(r,.052)
  phase+=30000/rate
  if(phase>=1){phase-=1;hold=Math.round(31*Math.tanh(x*1.35))/31}
  const env=isHat?(k==='CH'?decay(r,.026):.54*decay(r,.048)+.46*decay(r,.222)):
   ride?(.38*decay(r,.051)+.62*decay(r,.39)):(1-.83*decay(t,.012))*decay(r,.456)
  return (hold*.66+pick(hold)*.57)*env
 }
}
function makeSource(k,nine,m,speed){
 if(k==='BD')return kick(nine,m,speed)
 if(k==='SD')return snare(nine,m)
 if(k==='CP')return clap(nine,m)
 if(['OH','CH','CY','RD','CR'].includes(k))return nine?metal909(k,m):metal808(k,m)
 const bp=filter(2640,1.65),n=noise(583),hp=filter(4870,.74,true)
 if(k==='CB')return (t,r)=>bp(squares(540,t)+squares(800,t))*(decay(t,.018)+.29*decay(r,.124))
 if(k==='MA')return (t,r)=>hp(n())*(1-decay(t,.004))*decay(r,.017)
 if(k==='CL')return (t,r)=>sine(2500*t)*decay(r,.009)
 if(k==='RS')return nine?(t,r)=>Math.tanh(1.7*(sine(337*t)+.64*sine(509*t)+.31*sine(1780*t)))*decay(r,.018):
  (t,r)=>Math.tanh(1.29*(sine(455*t)+.56*sine(1667*t)))*decay(r,.008)
 return drums(k,nine,m)
}
// Release changes the damping of the resonant body, never the pitch clock.
const releaseLimit=id=>id==='8BD'?6000:1200
function classicWave(id,amount=0,release=110){
 const fixed=!amount&&release===110
 if(fixed&&table.has(id))return table.get(id)
 const k=id.slice(1),[_,duration,,peak]=spec[k]
 const kick=id==='8BD',extra=Math.max(0,release-110)*.001
 const length=Math.min(6,duration+extra),a=new Float32Array(Math.round(rate*length))
 // Exponential ring-down is the impulse response of the damped mode.
 // At full extension the pole approaches unity, but never reaches it.
 const speed=(110/release)**(kick?.88:.58),onset=kick?.004:.0008
 const create=makeSource(k,id[0]==='9',amount,speed)
 const fade=300+rate*Math.min(extra*.4,length*.24)
 let max=0,dc=0
 for(let j=0;j<a.length;j++){
  const t=j/rate
  const r=speed===1||t<=onset?t:onset+(t-onset)*speed
  let y=create(t,r)
  if(amount)y=Math.tanh(y*(1+3.5*amount)+amount*.61*Math.sin(y*7.7+3*sine(t*36))*Math.abs(y))
  dc+=.00092*(y-dc)
  a[j]=(y-dc)*Math.min(1,(j+1)/7,(a.length-j-1)/fade)
  max=Math.max(max,Math.abs(a[j]))
 }
 for(let j=0;j<a.length;j++)a[j]*=peak/Math.max(.001,max)
 if(fixed)table.set(id,a)
 return a
}
export { classicIds, classicName, classicLevel, classicWave, kits, preset, hat, releaseLimit };
