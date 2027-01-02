import { classicIds, classicWave, classicLevel, classicName } from './classic-drums.js';
import { bank } from './pm-bank.js';
const ids=Object.keys(bank),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),SR=48000,TAU=2*Math.PI
const modelIds=[...ids,...classicIds]
const sampleData=new WeakMap(),cache=new Map()
function unpack(s){let d=atob(s),x=new Float32Array(d.length/2);for(let i=0;i<x.length;i++){const n=d.charCodeAt(2*i)+d.charCodeAt(2*i+1)*256;x[i]=(n>32767?n-65536:n)/32768}return x}
function pack(x){let z=new Uint8Array(x.length*2),view=new DataView(z.buffer);for(let i=0;i<x.length;i++)view.setInt16(i*2,clamp(Math.round(x[i]*32767),-32767,32767),true);let a='';for(let i=0;i<z.length;i+=16000)a+=String.fromCharCode(...z.subarray(i,i+16000));return btoa(a)}
const initial=['1A','3A','4A','6B','5B','4E','1C','3B','4D','6C','5C','4C','1B'];
const speeds=[.25,.5,.75,1,1.5,2,3,4], nameOf=v=>bank[v.id]?.[1]??classicName(v.id);
function voice(id){return {id,tune:0,body:100,impact:50,sat:0,texture:id==='5B'?50:id==='5C'?100:50,instability:id[0]==='6'?42:0,matter:0,attack:0,decay:100,sustain:100,release:110,gate:100,rev:0,vol:classicIds.includes(id)?classicLevel(id):id[0]==='1'?85:id[0]==='4'?73:id[0]==='6'?51:54,pan:0,mute:false,solo:false,sample:null,blend:0,start:0,end:100}}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}}
function sample(v){
 if(!v.sample)return null;
 if(!sampleData.has(v.sample))sampleData.set(v.sample,unpack(v.sample.data));return sampleData.get(v.sample)
}
// PM-01.1. Synthesis is independent of the hit index. Instability acts on the finished voice.
const engineLabel={'1':'FM pressure and folded harmonics','3':'Split noise and electrical bursts','4':'Metallic pulses and sharp frequency sweeps','5':'Pitched grains and resonant bands','6':'Modulated strikes and abrasive tails'};
function newBody(id,m,tx,length){
 const f=id[0],freq={'1A':38,'1B':35,'1C':40,'3A':143,'3B':104,'4A':3700,'4C':2190,'4D':1100,'4E':3300,'5B':844,'5C':844,'6B':62,'6C':62}[id];
 const out=new Float32Array(length),noise=rng(881021+ids.indexOf(id)*117397);
 const ratio={'1A':3.04,'1B':1.51,'1C':5.26,'6B':2.71,'6C':4.81}[id]||2.3;
 const rate=TAU/SR,fm=1.1+m*4.2+tx*1.6;
 let p=0,z=0,q=0,a=0,b=0,c=0,s=0,level=0,increment=0,grain=0;
 for(let j=0;j<length;j++){
  const t=j/SR,n=noise();let y=0;
  a+=.06*(n-a);b+=.41*(n-b);c+=.005*(n-c);
  if(f==='1'){
   // An unbroken low oscillator carries the impact while its upper partials bend and split.
   const drop=Math.exp(-t/.028),sweep=Math.exp(-t/(.115+.17*tx)),ring=Math.exp(-t/(id==='1B'?.51:.32));
   p+=rate*(freq+drop*(94+70*m)+138*Math.exp(-t/.002));
   z+=rate*(ratio*freq+drop*151+(id==='1C'?c*90:0));
   const upper=Math.sin(2*p+fm*sweep*Math.sin(z)+m*.74*Math.sin(7*p));
   const edge=Math.sin((1+m*2.6)*upper+.32*Math.sin(4*p));
   y=(.74*Math.sin(p)+.21*Math.sin(p*3)+(.35+.56*sweep)*edge+.28*m*upper)*ring;
   if(id==='1C')y+=2.6*(b-a)*sweep*tx;
   if(id==='1B')y+=.46*Math.sin(z*.5)*ring;
   y=Math.tanh(y*1.7)*(1-Math.exp(-t/.00065))
  }else if(f==='3'){
   const rip=id==='3A',shape=Math.exp(-t/(rip?.057:.116));
   p+=rate*(freq+(rip?1880:328)*shape);
   z+=rate*((rip?46:17)+tx*37+shape*(rip?234:78));
   const split=.5+.5*Math.sin(z+1.9*Math.sin(z*.42)+c*9);
   const choke=.05+.95*split**(1.3+m*5.2);
   q+=rate*(rip?1760+1320*m:148+124*m);
   const arc=Math.sin(q+(rip?1.86:.98)*Math.sin(p)*shape);
   const edge=Math.sin(q*1.52+arc*m*1.64);
   y=(rip?(.28*arc+(.65*edge+arc+(b-a)*.98)*choke+.16*tx*(n-b)*shape):
    (.67*arc+.41*edge+1.6*choke*Math.tanh(3.2*a+arc))*(.42+.58*split))*Math.exp(-t/(rip?.103:.172))
  }else if(f==='4'){
   const sweep=id==='4D',tick=id==='4A',glass=id==='4E',d=glass?.031:tick?.006:sweep?.015:.011;
   const fall=Math.exp(-t/d);
   p+=rate*(sweep?420+5100*Math.exp(-t/.0054):freq*(tick?.52:glass?.74:.63));
   const edge=Math.sin(p+fm*.61*fall*Math.sin(p*(tick?2.3:glass?1.413:1.72)));
   if(tick)y=(Math.sin(p*.43+.35*edge)+.24*edge+.09*(n-b))*fall;
   else if(glass)y=(.5*edge+.7*Math.sin(p*1.43)+.47*Math.sin(p*.42))*fall;
   else if(sweep)y=(edge*.54+.62*Math.sin(p))*fall;
   else y=Math.tanh(2.6*edge)*fall*(.58+.42*Math.cos(t*TAU*(135+tx*215)))
  }else if(f==='5'){
   const clump=id==='5C';
   if(--grain<=0){
    grain=Math.round(SR*(.0012+(.5+.5*noise())*(.002+tx*.021)));
    increment=rate*(clump?178:322)*2**(noise()*(.56+.42*m));level=.5+.5*noise()
   }
   q+=increment;z+=rate*(clump?61:154);p+=rate*(clump?134:261);s+=.02*(level-s);
   const gate=(.13+.87*s)*(.68+.32*Math.sin(z+4*c));
   y=gate*(Math.sin(q+.74*m*Math.sin(p*1.21))+.47*Math.sin(p)+.21*Math.sin(q*2.51)+(.16+tx)*a)*Math.exp(-t/.36)*(1-Math.exp(-t/.007))
  }else{
   const fall=Math.exp(-t/.096);
   p+=rate*(freq+74*Math.exp(-t/.012));q+=rate*(ratio*freq*(1+m*.8)+fall*16);
   z+=rate*(12+tx*18+84*fall);
   const gate=(.5+.5*Math.sin(z+Math.sin(z*.35)*2.8+c*13))**3;
   const rasp=Math.sin(q+fm*fall*Math.sin(p*1.73)+a*.69);
   const ring=Math.sin(q*.67+.75*rasp+.85*Math.sin(p*1.33));
   y=Math.tanh(.26*Math.sin(p)+ring*(.28+gate*2.7)+rasp*gate+(.54+tx)*b*gate)*Math.exp(-t/.142)*(1-Math.exp(-t/.00035))
  }
  out[j]=y*Math.min(1,(length-j-1)/Math.min(length*.08,580))
 }
 return out
}
function energy(x){let s=0;for(let i=0;i<x.length;i++)s+=x[i]*x[i];return s}
function match(x,ref,up,limit){
 let gain=Math.min(up,Math.sqrt(ref/Math.max(1e-14,energy(x))));
 if(!ref)gain=0;
 for(let j=0;j<x.length;j++){const v=x[j]*gain,a=Math.abs(v);x[j]=a>limit?Math.sign(v)*(limit+(.99-limit)*Math.tanh((a-limit)/(.99-limit))):v}
 return x
}
// Eight repeatable shapes plus continuous per-strike pitch and gain variation. No clock jitter.
const shapes=[[-1,.78,.024,23,.82],[.68,-.54,.007,66,.31],[-.37,-.92,.053,37,.66],[1,.65,.012,91,.15],[-.81,.16,.031,55,.26],[.41,.94,.062,18,.96],[.87,-.25,.017,79,.54],[-.62,-.77,.043,28,.4]];
function disrupt(input,v,take){
 if(!v.instability)return input;
 const depth=v.instability*.01,amt=depth*(.72+.28*depth);
 const f=v.id[0],blip=f==='4'&&(!v.sample||v.blend<50),bass=f==='1',dur=blip?.021:bass?.49:Math.min(.4,input.length/SR);
 const [bend,tint,grain,rate,cut]=shapes[take%8],rnd=rng(124087+take*66931+modelIds.indexOf(v.id)*43031);
 const y=new Float32Array(input.length),sh=amt*amt;
 const lag=Math.max(6,Math.round(grain*SR*(blip?.28:1))),timeScale=blip?.12:1;
 const startSpeed=2**(bend*amt*(blip?1.55:1.17)),relax=Math.exp(-1/(SR*.039*timeScale));
 const lp=tint<0?Math.max(.019,.22+.18*tint):.134;
 const tail=Math.exp(-amt*cut*3.9/(dur*SR)),slow=Math.exp(-1/(SR*dur*.27));
 let pos=0,delta=startSpeed-1,filter=0,step=0,ramp=1,burst=1,phase=0,jump=0,grainRate=0,next=0;
 for(let j=0;j<y.length;j++){
  if(j>=next){grainRate=rate*(1+.72*rnd());jump=rnd()*.23*sh;next=j+Math.floor(SR*grain*(1+.65*rnd())*timeScale)+6}
  const index=Math.floor(pos),x=index+1<input.length?input[index]+(input[index+1]-input[index])*(pos-index):0;
  pos+=Math.max(.19,1+delta+jump*burst);
  delta*=relax;burst*=slow;phase+=TAU*grainRate/(SR*timeScale);
  filter+=lp*(x-filter);step+=.05*(jump-step);
  const gates=.5+.5*Math.cos(phase+step*4);
  const color=tint>0?x+amt*tint*(x-filter)*2.25:x+(filter-x)*(-tint*amt);
  const tooth=sh*(bass?.72:1.08)*Math.sin(phase*1.49);
  const dry=color*(1+tooth)*(1-amt*(1-gates*gates)*(.41+.56*cut));
  const tailGrain=j>=lag?y[j-lag]:0;
  const wet=dry*ramp+tailGrain*amt*(.17+.54*(1-cut))*(tint>0?1:-1);
  y[j]=wet*Math.min(1,(y.length-j-1)/Math.min(96,y.length*.04));ramp*=tail
 }
 return match(y,energy(input),2.5,.76)
}

function baseWave(v,variant=0){
 const id=v.id,f=id[0],waves=bank[id]?.[2],snd=sample(v)
 // Short gates already have their own note-off. Crossfade the extra damping
 // near full gate so existing short percussion patterns keep their envelopes.
 const depth=waves?clamp((v.gate-40)/60,0,1):1,release=110+(v.release-110)*depth
 const raw=snd&&v.blend===100?[]:waves?waves[variant%waves.length]:classicWave(id,v.matter/100,release)
 const start=snd?Math.floor(snd.length*v.start/100):0,len=snd?Math.max(1,Math.round(snd.length*v.end/100)-start):0;
 const mix=snd?v.blend/100:0,amount=v.matter/100,tx=v.texture/100,srcN=Math.max(mix<1?raw.length:0,mix>0?len:0);
 const tone=tx*2-1,seed=rng(4137+variant*7919),duration=srcN/SR;
 const attack=v.attack*.001,gate=(v.gate<100&&f==='4'&&mix===0?({'4A':.005,'4C':.009,'4D':.025,'4E':.064}[id]):duration)*v.gate/100,decay=v.decay*.001,rel=v.release*.001;
 const x=new Float32Array(srcN),drive=1+v.sat*.075,vel=(v.impact-50)/50;
 const airA=bank['5B'][2][0],airB=bank['5C'][2][0];
 let env=0,z=0,grain=0,last=0;
 // Recorded sources have a finite end. Keep the attack and vary the
 // natural tail without looping it or lifting quiet gaps above the peak.
 const lift=Math.min(2.5,Math.log2(Math.max(110,release)/110)*.72)
 const damp=Math.max(0,1/release-1/110)*1000
 const transient=Math.min(.008,duration*.015)
 let peak=0,follower=0
 const synthesizing=waves&&amount>0&&mix<1;
 const morph=synthesizing?Math.sin(amount*Math.PI/2)**.78:0;
 const orig=Math.sqrt(Math.max(0,1-morph*morph));
 const proc=synthesizing?match(newBody(id,amount,tx,raw.length),energy(raw),6,.74):null;
 for(let j=0;j<x.length;j++){
  const t=j/SR,n=seed();let y=raw[j]||0;
  if(f==='5'){
   const a=airA[j]||0,b=airB[j]||0;
   y=tx<=.5?a*(tx*2)+(1-2*tx)*(1.79*a-b):a*(2-2*tx)+b*(2*tx-1)
  }
  if(proc)y=orig*y+morph*(proc[j]||0);
  if(f!=='5'&&tone!==0){
   if(tone<0){env+=.085*(y-env);y+=(-tone)*(env-y)}
   else{
    grain+=.009*(n-grain);z+=TAU*(18+tx*142+210*Math.exp(-t/.028))/SR;
    const rough=Math.max(0,Math.sin(z+grain*5))**3;
    y=y*(1-tone*.55+tone*rough*1.46)+tone*(n-last*.3)*Math.min(.24,Math.abs(y))*.73
   }
   last=n
  }
  const pcm=j<len?snd[start+j]:0
  if(release!==110&&(waves||mix>0)){
   const level=Math.abs(waves?y*(1-mix)+pcm*mix:pcm)
   peak=Math.max(peak,level);follower=Math.max(level,.998*follower)
   const age=Math.max(0,t-transient)
   const gain=damp?Math.exp(-age*damp):1+lift*(1-follower/(peak+1e-8))**2*Math.min(1,age/(transient*3))
   y=waves?(y*(1-mix)+pcm*mix)*gain:y*(1-mix)+pcm*gain*mix
  }else if(mix>0)y=y*(1-mix)+pcm*mix;
  y*=1+vel*Math.exp(-t/(f==='4'?.0018:.015))*1.18;
  if(v.sat)y=Math.tanh(y*drive)/Math.sqrt(drive);
  if(v.body<100)y*=Math.exp(-t*(100-v.body)*.06/Math.max(.001,duration*(f==='4'&&mix===0?.12:1)));
  const a=Math.min(t,gate),amp=a<attack?a/attack:1-(1-v.sustain/100)*Math.min(1,(a-attack)/decay);
  const fall=Math.max(0,1-Math.max(0,t-gate)/rel)**2;
  const edge=Math.min(1,(srcN-j-1)/Math.min(150,srcN*.14));
  x[j]=Math.max(-1.6,Math.min(1.6,y*amp*fall*edge*(mix>0?Math.min(1,j/30):1)))
 }
 return x
}
function render(v,take=0){return disrupt(baseWave(v,v.instability?take%4:0),v,take)}
const voiceKeys=new WeakMap();
let voiceNumber=0,cacheBytes=0;
function voiceKey(v){
 if(!voiceKeys.has(v))voiceKeys.set(v,++voiceNumber);
 return voiceKeys.get(v)
}
function forget(key){
 const item=cache.get(key);if(!item)return;
 cacheBytes-=item.length*4;cache.delete(key)
}
function cached(key,make){
 if(cache.has(key)){const obj=cache.get(key);cache.delete(key);cache.set(key,obj);return obj}
 const x=make();cache.set(key,x);cacheBytes+=x.length*4;
 while(cacheBytes>48*1024*1024&&cache.size>1)forget(cache.keys().next().value);
 return x
}
function pcmFor(v,take){
 const variant=v.id[0]==='6'&&v.instability?take%4:0;
 return cached('base/'+voiceKey(v)+'/'+variant,()=>baseWave(v,variant))
}
function invalidate(v){
 const id=voiceKey(v);
 for(let j=0;j<8;j++){forget(id+'-'+j);if(j<4)forget('base/'+id+'/'+j)}
}
function dynamics(v,i,n){
 const r=rng(Math.imul(n+1,0x68e31da4)^Math.imul(i+1,0x7f4a7c15)),j=v.instability/100;
 const pitch=j*(1+9*j)*(v.id[0]==='1'?.53:1)*r();
 return {take:j?(n+3*i)%8:0,ratio:2**((v.tune+pitch)/12),gain:1-j*.105*(r()+1)}
}
function soundBuffer(ctx,v,take){
 return cached(voiceKey(v)+'-'+take,()=>{
  const y=disrupt(pcmFor(v,take),v,take),b=ctx.createBuffer(1,y.length,SR)
  b.getChannelData(0).set(y);return b
 })
}
export { ids, modelIds, initial, nameOf, voice, pack, render, soundBuffer, dynamics, invalidate };
