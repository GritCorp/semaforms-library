/* DSP extracted from the SEMAFORMS Spectral Matter r5 prototype. No input audio or private preset is bundled. */
function spectralDSP(){
/* SEMAFORMS+ Spectral Matter r1: real-time additive synthesis from sparse trajectories. */
'use strict';
const TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const PARAMS={density:1,position:.12,pressure:.5,instability:.18,friction:1,diffusion:1,rate:1,ratio:1,attack:.16,release:.7,volume:.85,flow:true,freezeWindow:0,mode:'field',family:0};
const JI=[1,16/15,9/8,6/5,5/4,4/3,45/32,3/2,8/5,5/3,9/5,15/8];
function just(note,root=51){const d=note-root,o=Math.floor(d/12);return 2**o*JI[(d%12+12)%12]}
function windowBounds(center,seconds,duration){const span=clamp(seconds/Math.max(duration,1e-6),0,1);const lo=clamp(center-span/2,0,1-span);return [lo,lo+span]}
function b64(s){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',lookup=new Uint8Array(128);for(let i=0;i<64;i++)lookup[alphabet.charCodeAt(i)]=i;let n=s.length*3/4-(s.endsWith('==')?2:s.endsWith('=')?1:0),out=new Uint8Array(n),j=0;for(let i=0;i<s.length;i+=4){const x=(lookup[s.charCodeAt(i)]<<18)|(lookup[s.charCodeAt(i+1)]<<12)|(lookup[s.charCodeAt(i+2)]<<6)|lookup[s.charCodeAt(i+3)];out[j++]=x>>16;out[j++]=x>>8;out[j++]=x}return out}
const AMP=Float32Array.from({length:256},(_,i)=>i===0?0:10**((i/2.55-100)/20));
function compile(model){
 const count=model.tracks.length,frames=Array.from({length:model.source.frames},()=>[]),seeds=new Float32Array(count);
 for(let id=0;id<count;id++){const t=model.tracks[id],d=b64(t.d);seeds[id]=((Math.imul(id+1,2654435761)>>>0)/4294967296)*TAU;for(let j=0;j<t.n;j++){const f=(d[5*j]|d[5*j+1]<<8)*.1,L=AMP[d[5*j+2]],R=AMP[d[5*j+3]],rel=d[5*j+4]/255*TAU-Math.PI;if(frames[t.start+j])frames[t.start+j].push({id,f,L,rc:R*Math.cos(rel),rs:R*Math.sin(rel),R,rel})}}
 const noise=model.noise.map(n=>({...n,l:Float32Array.from(b64(n.l),x=>AMP[x]),r:Float32Array.from(b64(n.r),x=>AMP[x])}));
 return {frames,count,noise,seeds,seconds:model.source.duration,base:model.voices.map(v=>v.measuredHz),rootMidi:Number.isInteger(model.rootMidi)?clamp(model.rootMidi,0,127):51,width:model.calibration?.A?.width??1,sourceRms:model.source.rms};
}
function randomSeed(id){return Math.imul(id+271,2654435761)>>>0||1}
class Voice{
 constructor(bank,sr,index){this.bank=bank;this.sr=sr;this.idx=index;let n=bank.count;
 this.sin=new Float32Array(n);this.cos=new Float32Array(n);this.f=new Float32Array(n);this.L=new Float32Array(n);this.Rc=new Float32Array(n);this.Rs=new Float32Array(n);this.tF=new Float32Array(n);this.tL=new Float32Array(n);this.tRc=new Float32Array(n);this.tRs=new Float32Array(n);this.mark=new Uint32Array(n);this.active=new Int32Array(n);this.activeCount=0;this.epoch=0;
 this.noise=new Float64Array(bank.noise.length*16);this.rng=new Uint32Array(bank.noise.length*2);this.used=false;this.released=false;this.env=0;this.lastL=0;this.lastR=0;this.tailL=0;this.tailR=0;this.tail=0;this.envs=new Float32Array(128);this.outL=new Float32Array(128);this.outR=new Float32Array(128)}
 reset(id,note,vel,serial){if(this.used){this.tailL=this.lastL;this.tailR=this.lastR;this.tail=1}this.id=id;this.note=note;this.vel=vel;this.serial=serial;this.used=true;this.released=false;this.env=0;this.age=0;this.activeCount=0;this.L.fill(0);this.Rc.fill(0);this.Rs.fill(0);this.f.fill(0);this.mark.fill(0);this.epoch=0;this.noise.fill(0);for(let i=0;i<this.rng.length;i++)this.rng[i]=randomSeed(i+serial*925+this.idx*719);}
 target(id,f,l,rc,rs,p,ratio,pos,time){const bank=this.bank;
  // Pitch-family focus is a softly weighted mask on the original partial field, not a harmonic resynthesis.
  let focus=1;if(p.mode==='tonal'){const root=bank.base[p.family]||bank.base[0],h=Math.max(1,Math.round(f/root)),err=Math.abs(f-h*root),bw=3.5+f*.004;focus=Math.exp(-.5*(err/bw)**2);if(focus<.008)return}
  const amp=Math.hypot(l,rc,rs)*focus;const threshold=p.density>=.999?0:.00003*(Math.pow(800,1-p.density)-1);const retain=threshold>0?clamp((amp-threshold*.65)/(threshold*.7+1e-10),0,1):1;if(retain<=0)return;
  // Independent partial drift is bounded and deterministic; zero is the fitted trajectory.
  const seed=bank.seeds[id],drift=1+p.instability*(.0038*Math.sin(time*(1.9+(id%7)*.31)+seed)+.0016*Math.sin(time*.67+seed*3.1));
  let freq=f*ratio*drift;if(freq<12||freq>=this.sr*.48)return;
  const low=1/(1+(freq/550)**2),gain=10**(((p.pressure-.5)*20*low+(p.pressure-.5)*4*(1-low))/20)*focus*retain;
  this.mark[id]=this.epoch;this.tF[id]=freq;this.tL[id]=l*gain;this.tRc[id]=rc*gain;this.tRs[id]=rs*gain;
  if(this.f[id]===0){this.active[this.activeCount++]=id;this.f[id]=freq;const phase=seed+this.serial*2.399963;this.sin[id]=Math.sin(phase);this.cos[id]=Math.cos(phase)}
 }
 process(n,frame,p,pitchBend,time){
  const sr=this.sr,bank=this.bank,outputL=this.outL,outputR=this.outR;outputL.fill(0,0,n);outputR.fill(0,0,n);
  if(!this.used)return;
  const root=bank.base[p.mode==='tonal'?p.family:0]||bank.base[0],ratio=just(this.note,bank.rootMidi)*p.ratio*pitchBend*(bank.base[0]/root);
  // Merge sparse neighbouring frame lists; a track that enters/leaves fades continuously.
  const i0=Math.min(bank.frames.length-1,Math.floor(frame)),i1=Math.min(bank.frames.length-1,i0+1),t=frame-i0,F0=bank.frames[i0],F1=bank.frames[i1];let a=0,b=0;this.epoch++;
  while(a<F0.length||b<F1.length){let u=F0[a],v=F1[b],id,f,l,rc,rs;if(!v||(u&&u.id<v.id)){id=u.id;f=u.f;l=u.L*(1-t);rc=u.rc*(1-t);rs=u.rs*(1-t);a++}else if(!u||v.id<u.id){id=v.id;f=v.f;l=v.L*t;rc=v.rc*t;rs=v.rs*t;b++}else{id=u.id;f=u.f+(v.f-u.f)*t;l=u.L+(v.L-u.L)*t;let delta=v.rel-u.rel;if(delta>Math.PI)delta-=TAU;else if(delta<-Math.PI)delta+=TAU;let rel=u.rel+delta*t,ar=u.R+(v.R-u.R)*t;rc=ar*Math.cos(rel);rs=ar*Math.sin(rel);a++;b++}this.target(id,f,l,rc,rs,p,ratio,frame,time)}
  // Smooth all gains to targets over one render quantum; maintain independent continuous oscillator phase.
  let next=0;
  for(let k=0;k<this.activeCount;k++){const id=this.active[k],has=this.mark[id]===this.epoch;
   let al=this.L[id],rc=this.Rc[id],rs=this.Rs[id],f=this.f[id],nextF=has?this.tF[id]:f,tl=has?this.tL[id]:0,trc=has?this.tRc[id]:0,trs=has?this.tRs[id]:0;
   let da=(tl-al)/n,db=(trc-rc)/n,dc=(trs-rs)/n,s=this.sin[id],c=this.cos[id];
   let w=TAU*(f+nextF)*.5/sr,cw=Math.cos(w),sw=Math.sin(w);
   for(let j=0;j<n;j++){outputL[j]+=al*s;outputR[j]+=rc*s+rs*c;let ns=s*cw+c*sw;c=c*cw-s*sw;s=ns;al+=da;rc+=db;rs+=dc}
   const norm=1/Math.max(1e-9,Math.hypot(s,c));this.sin[id]=s*norm;this.cos[id]=c*norm;this.L[id]=tl;this.Rc[id]=trc;this.Rs[id]=trs;
   if(has){this.f[id]=nextF;this.active[next++]=id}else{this.f[id]=0}
  }
  this.activeCount=next;
  // Same spectral residual family as A: independent noise through two cascaded bandpass sections.
  if(p.friction>.001){let state=this.noise;
   for(let bi=0;bi<bank.noise.length;bi++){const band=bank.noise[bi],o=bi*16;
    const si0=Math.min(band.l.length-1,i0),si1=Math.min(band.l.length-1,i1),fc=clamp(band.center*Math.sqrt(ratio),25,sr*.445),w0=TAU*fc/sr,aa=Math.sin(w0)/(2*band.q),b0=aa/(1+aa),a1=-2*Math.cos(w0)/(1+aa),a2=(1-aa)/(1+aa);
    const low=1/(1+(fc/550)**2),ng=band.norm*p.friction*(p.mode==='tonal'?.60:1)*10**((p.pressure-.5)*low*14/20);
    const al=(band.l[si0]+(band.l[si1]-band.l[si0])*t)*ng,ar=(band.r[si0]+(band.r[si1]-band.r[si0])*t)*ng;
    let x1=state[o],x2=state[o+1],y1=state[o+2],y2=state[o+3],sx1=state[o+4],sx2=state[o+5],sy1=state[o+6],sy2=state[o+7];
    let x1r=state[o+8],x2r=state[o+9],y1r=state[o+10],y2r=state[o+11],sx1r=state[o+12],sx2r=state[o+13],sy1r=state[o+14],sy2r=state[o+15],rl=this.rng[bi*2],rr=this.rng[bi*2+1];
    for(let j=0;j<n;j++){rl^=rl<<13;rl^=rl>>>17;rl^=rl<<5;rr^=rr<<13;rr^=rr>>>17;rr^=rr<<5;let x=(rl>>>0)/2147483648-1,xr=(rr>>>0)/2147483648-1;
     let y=b0*(x-x2)-a1*y1-a2*y2,yr=b0*(xr-x2r)-a1*y1r-a2*y2r;
     x2=x1;x1=x;y2=y1;y1=y;x2r=x1r;x1r=xr;y2r=y1r;y1r=yr;
     let s=b0*(y-sx2)-a1*sy1-a2*sy2,z=b0*(yr-sx2r)-a1*sy1r-a2*sy2r;
     sx2=sx1;sx1=y;sy2=sy1;sy1=s;sx2r=sx1r;sx1r=yr;sy2r=sy1r;sy1r=z;
     outputL[j]+=s*al;outputR[j]+=z*ar;
    }
    state[o]=x1;state[o+1]=x2;state[o+2]=y1;state[o+3]=y2;state[o+4]=sx1;state[o+5]=sx2;state[o+6]=sy1;state[o+7]=sy2;state[o+8]=x1r;state[o+9]=x2r;state[o+10]=y1r;state[o+11]=y2r;state[o+12]=sx1r;state[o+13]=sx2r;state[o+14]=sy1r;state[o+15]=sy2r;this.rng[bi*2]=rl;this.rng[bi*2+1]=rr;
   }
  }
  let env=this.env,coef=this.released?Math.exp(-5/(Math.max(.025,p.release)*sr)):Math.exp(-4/(Math.max(.012,p.attack)*sr)),goal=this.released?0:Math.pow(this.vel,.75);
  const width=p.diffusion*bank.width;
  for(let j=0;j<n;j++){env=goal+(env-goal)*coef;let mid=(outputL[j]+outputR[j])*.5,side=(outputL[j]-outputR[j])*.5*width;outputL[j]=(mid+side)*env+this.tailL*this.tail;outputR[j]=(mid-side)*env+this.tailR*this.tail;this.tail*=.985}
  this.lastL=outputL[n-1];this.lastR=outputR[n-1];
  this.env=env;this.age+=n/sr;if(this.released&&env<.00015){this.used=false;this.activeCount=0}
 }
}
class SpectralEngine{
 constructor(model,sr,maxVoices=4){this.sr=sr;this.bank=compile(model);this.p={...PARAMS};this.position=this.p.position;this.direction=1;this.time=0;this.serial=0;this.pitchBend=1;this.voices=Array.from({length:maxVoices},(_,i)=>new Voice(this.bank,sr,i));this.volume=0;this.partials=0;this.count=0;this.peak=0;this.norm=1}
 message(m){switch(m.type){case 'params':{const p=m.params,wasFlow=this.p.flow;if('position'in p){this.position=clamp(p.position,0,1);this.direction=1}Object.assign(this.p,p);if(wasFlow&&!this.p.flow&&!('position'in p))this.p.position=this.position;if(!this.p.flow){const [lo,hi]=windowBounds(this.p.position,this.p.freezeWindow,this.bank.seconds);this.position=clamp(this.position,lo,hi);if(hi-lo<1e-9)this.position=this.p.position}break}
 case 'noteon':{let vi=this.voices.find(v=>v.used&&v.id===m.id)||this.voices.find(v=>!v.used)||this.voices.filter(v=>v.released).sort((a,b)=>a.env-b.env)[0]||this.voices.reduce((a,b)=>a.serial<b.serial?a:b);vi.reset(m.id,clamp(m.note,0,127),clamp(m.velocity??1,.001,1),++this.serial);break}
 case 'noteoff':for(const v of this.voices)if(v.used&&v.id===m.id)v.released=true;break;
 case 'alloff':for(const v of this.voices)if(v.used)v.released=true;break;
 case 'panic':for(const v of this.voices){v.used=false;v.activeCount=0;v.env=0;v.tail=0}break;
 case 'bend':this.pitchBend=clamp(m.ratio,.5,2);break;}}
 render(L,R,size=L.length){for(let start=0;start<size;start+=128){const n=Math.min(128,size-start);L.fill(0,start,start+n);R.fill(0,start,start+n);let count=0,partial=0;
  const frame=this.position*(this.bank.frames.length-1);for(const v of this.voices){if(!v.used)continue;count++;v.process(n,frame,this.p,this.pitchBend,this.time);partial+=v.activeCount;for(let j=0;j<n;j++){L[start+j]+=v.outL[j];R[start+j]+=v.outR[j]}}
  const destNorm=1/Math.sqrt(Math.max(1,count));let max=0;for(let j=start;j<start+n;j++){this.norm+=(destNorm-this.norm)*.0015;this.volume+=(this.p.volume-this.volume)*.0015;let l=L[j]*this.norm*this.volume,r=R[j]*this.norm*this.volume;
   const limit=x=>Math.abs(x)<=.82?x:Math.sign(x)*(.82+.16*Math.tanh((Math.abs(x)-.82)/.16));L[j]=limit(l);R[j]=limit(r);max=Math.max(max,Math.abs(L[j]),Math.abs(R[j]))}
  this.peak=Math.max(max,this.peak*.96);this.count=count;this.partials=partial;this.time+=n/this.sr;
  if(count){const bounds=this.p.flow?[0,1]:windowBounds(this.p.position,this.p.freezeWindow,this.bank.seconds),lo=bounds[0],hi=bounds[1],span=hi-lo;
    if(span>1e-9){let x=clamp(this.position,lo,hi)-lo;let phase=((this.direction>0?x:2*span-x)+this.p.rate*n/(this.sr*this.bank.seconds))%(2*span);if(phase<span){this.position=lo+phase;this.direction=1}else{this.position=lo+2*span-phase;this.direction=-1}}
    else this.position=lo
  }
 }}
 status(){const v=this.voices.find(x=>x.used),peaks=[];if(v)for(let k=0;k<v.activeCount;k++){const id=v.active[k],amp=Math.hypot(v.L[id],v.Rc[id],v.Rs[id])/Math.SQRT2;if(amp>1e-5)peaks.push([id,v.f[id],amp])}return {position:this.position,anchor:this.p.position,count:this.count,partials:this.partials,peak:this.peak,peaks}}
}
if(typeof AudioWorkletProcessor!=='undefined'){
 class SpectralProcessor extends AudioWorkletProcessor{
  constructor(options){super();this.engine=new SpectralEngine(options.processorOptions.model,sampleRate,1);this.last=0;this.retired=false;this.port.onmessage=e=>{if(e.data.type==='shutdown'){this.engine.message({type:'panic'});this.retired=true;this.port.onmessage=null;return}if(!this.retired)this.engine.message(e.data)}}
  process(inputs,outputs){const output=outputs[0];if(this.retired){for(const ch of output)ch.fill(0);return false}if(output.length<2)return true;this.engine.render(output[0],output[1]);if(currentTime-this.last>.05){this.last=currentTime;this.port.postMessage(this.engine.status())}return true}
 }
 registerProcessor('semaforms-spectral-matter',SpectralProcessor);
}
return {SpectralEngine,compile,PARAMS,just,windowBounds};
}

export { spectralDSP };
