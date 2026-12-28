function chaoticDSP(){
/* SEMAFORMS / Chaotic Matter r1 — independent, deterministic interactive DSP research.
   Hénon map (canonical difference equations), Lorenz flow (RK4), nonlinear delay network.
   No recorded source material, no external code or samples; no authored notes or sequences. */
const CM_MODES=['coupled','network','lorenz','coil'];
const CM_RANGES={energy:[0,1],coupling:[0,1],instability:[0,1],damping:[0,1],memory:[0,1],rate:[.25,4],pitch:[30,360],transpose:[-24,24],body:[0,1],attack:[.015,2],decay:[.02,3],sustain:[0,1],release:[.04,5],volume:[0,1],reverb:[0,1],drift:[0,75],driftspeed:[.03,3]};
const CM_KEYS=Object.keys(CM_RANGES);
const CM_DEFAULT={model:'coupled',energy:.57,coupling:.21,instability:.47,damping:.38,memory:.55,rate:1,pitch:92,transpose:0,body:.55,attack:.16,decay:.85,sustain:.84,release:.85,volume:.28,reverb:.14,drift:9,driftspeed:.17,seed:137};
const CM_PRESETS=[
 {name:'Equilibrium',text:'Restrained, periodic / coupled map',model:'coupled',energy:.38,coupling:.24,instability:.13,damping:.55,memory:.28,pitch:83,body:.70,reverb:.12},
 {name:'Beating',text:'Six interacting trajectories',model:'network',energy:.55,coupling:.11,instability:.48,damping:.32,memory:.45,pitch:70,body:.78,drift:20,reverb:.17},
 {name:'Intermittence',text:'Coupled nonlinear maps',model:'coupled',energy:.66,coupling:.10,instability:.82,damping:.28,memory:.69,pitch:115,body:.30,rate:.82,reverb:.10},
 {name:'Rupture',text:'Six-state map network',model:'network',energy:.79,coupling:.08,instability:.99,damping:.17,memory:.92,pitch:79,body:.24,rate:1.55,reverb:.13},
 {name:'Flow',text:'Lorenz state / resonant excitation',model:'lorenz',energy:.62,coupling:.31,instability:.72,damping:.36,memory:.50,pitch:72,body:.61,rate:1.15,reverb:.21},
 {name:'Twin wings',text:'Lorenz flow / direct state',model:'lorenz',energy:.70,coupling:.40,instability:.96,damping:.28,memory:.65,pitch:105,body:.11,rate:1.12,reverb:.15},
 {name:'Coil',text:'Two cross-feedback delays',model:'coil',energy:.40,coupling:.42,instability:.53,damping:.48,memory:.80,pitch:64,body:.20,rate:1,reverb:.12},
 {name:'Threshold',text:'Nonlinear delay / feedback',model:'coil',energy:.73,coupling:.66,instability:.91,damping:.19,memory:.92,pitch:56,body:.12,rate:.85,reverb:.20}
];
const cmClamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function cmSanitize(input={},base=CM_DEFAULT){const p={...base};for(const [k,[lo,hi]] of Object.entries(CM_RANGES)){if(typeof input[k]==='number'&&Number.isFinite(input[k]))p[k]=cmClamp(input[k],lo,hi);}if(CM_MODES.includes(input.model))p.model=input.model;if(Number.isFinite(input.seed))p.seed=cmClamp(Math.floor(input.seed),1,2147483647);return p;}
class ChaoticCore{
 constructor(sr,params=CM_DEFAULT){this.sr=sr;this.target=cmSanitize(params);this.p={...this.target};this.model=this.target.model;this.pending=null;this.change=1;this.fade=1/Math.max(1,sr*.018);this.gate=false;this.env=0;this.stage='idle';this.strike=0;this.phase=0;this.driftPhase=0;this.phaseR=0;this.ref=0;this.audioTime=0;this.smooth=1-Math.exp(-1/(sr*.035));this.traceStride=Math.max(1,Math.floor(sr/300));this.traceCounter=0;this.trace=[];this.resets=0;this.blockSum=0;this.blockPeak=0;this.blockSamples=0;this.delaySize=Math.ceil(sr*.27)+4;this.dL=new Float32Array(this.delaySize);this.dR=new Float32Array(this.delaySize);this.revL=new Float32Array(Math.max(32,Math.round(sr*.071)));this.revR=new Float32Array(Math.max(32,Math.round(sr*.097)));this.x=new Float64Array(6);this.y=new Float64Array(6);this.last=new Float64Array(6);this.next=new Float64Array(6);this.obs=new Float64Array(6);this.stateReset(this.target.seed);}
 stateReset(seed){let s=seed|0;for(let i=0;i<6;i++){s=(Math.imul(s,1664525)+1013904223)|0;this.x[i]=.05+.19*((s>>>0)/4294967296);this.y[i]=-.04+.012*i;this.last[i]=this.x[i];this.next[i]=this.x[i];this.obs[i]=0;}
   this.lx=.1+(seed%97)*.001;this.ly=.08;this.lz=.2;this.lprev=[this.lx,this.ly,this.lz];this.lacc=0;this.mapAcc=0;this.dL.fill(0);this.dR.fill(0);this.revL.fill(0);this.revR.fill(0);this.di=0;this.riL=0;this.riR=0;this.tapA=0;this.tapB=0;this.fbl=0;this.fbr=0;this.dcIn=[0,0];this.dcOut=[0,0];this.lp=[0,0];this.lp2=[0,0];this.phase=0;this.phaseR=0;this.driftPhase=0;this.strike=.55;this.trace.length=0;this.traceCounter=0;}
 configure(input){let t=cmSanitize(input,this.target);if(t.model!==this.target.model||t.seed!==this.target.seed){this.pending={model:t.model,seed:t.seed};}this.target=t;}
 reset(seed=this.target.seed){this.target.seed=cmSanitize({seed},this.target).seed;this.pending={model:this.target.model,seed:this.target.seed};}
 setGate(on){on=!!on;if(on&&!this.gate){this.stage='attack';this.strike=Math.max(this.strike,.65);}else if(!on&&this.gate){this.stage='release';}this.gate=on;}
 excite(){this.strike=1;if(this.gate)this.stage='attack';}
 envTick(){const p=this.p,s=this.sr;if(this.stage==='attack'){this.env+=(1-this.env)*(1-Math.exp(-5/(p.attack*s)));if(this.env>=.993){this.env=1;this.stage='decay';}}else if(this.stage==='decay'){this.env+=(p.sustain-this.env)*(1-Math.exp(-5/(p.decay*s)));if(Math.abs(this.env-p.sustain)<.004){this.env=p.sustain;this.stage='sustain';}}else if(this.stage==='sustain'){this.env+=(p.sustain-this.env)*this.smooth;}else if(this.stage==='release'){this.env*=Math.exp(-6/(p.release*s));if(this.env<.0005){this.env=0;this.stage='idle';}}return this.env;}
 mapTick(ref,n){const p=this.p;this.mapAcc+=Math.min(this.sr*.25,ref*p.rate*5.7)/this.sr;let a=.76+.64*p.instability,b=.19+.11*p.memory;let k=.34*p.coupling;while(this.mapAcc>=1){this.mapAcc-=1;let avg=0;for(let j=0;j<n;j++){this.last[j]=this.x[j];let aj=cmClamp(a+(j-(n-1)/2)*.012*(1-p.coupling),.7,1.4);let v=1-aj*this.x[j]*this.x[j]+b*this.y[j];this.next[j]=v;avg+=v;}avg/=n;for(let j=0;j<n;j++){let v=(1-k)*this.next[j]+k*avg;this.y[j]=this.x[j];if(!Number.isFinite(v)||Math.abs(v)>4){v=.13+.021*j;this.y[j]=.02;this.resets++;}this.x[j]=v;}}
   let l=0,r=0;for(let j=0;j<n;j++){let v=this.last[j]+(this.x[j]-this.last[j])*this.mapAcc;this.obs[j]=v;let pan=n===2?j:j/(n-1);let x=Math.tanh(v*(.72+1.65*p.energy));l+=x*(1-.65*pan);r+=x*(.35+.65*pan);}for(let j=n;j<6;j++)this.obs[j]=0;this.rawL=l/(n*.675);this.rawR=r/(n*.675);}
 lorenzTick(ref){const p=this.p;const rate=Math.min(this.sr*1.45,ref*p.rate*55);this.lacc+=rate/this.sr;const h=.012,sigma=8+6*p.coupling,rho=13+25*p.instability,beta=2.35+.7*p.damping;while(this.lacc>=1){this.lacc-=1;let x=this.lx,y=this.ly,z=this.lz;this.lprev[0]=x;this.lprev[1]=y;this.lprev[2]=z;let kx=sigma*(y-x),ky=x*(rho-z)-y,kz=x*y-beta*z;
   let xx=x+.5*h*kx,yy=y+.5*h*ky,zz=z+.5*h*kz;let ax=sigma*(yy-xx),ay=xx*(rho-zz)-yy,az=xx*yy-beta*zz;
   xx=x+.5*h*ax;yy=y+.5*h*ay;zz=z+.5*h*az;let bx=sigma*(yy-xx),by=xx*(rho-zz)-yy,bz=xx*yy-beta*zz;
   xx=x+h*bx;yy=y+h*by;zz=z+h*bz;let cx=sigma*(yy-xx),cy=xx*(rho-zz)-yy,cz=xx*yy-beta*zz;
   this.lx=x+h*(kx+2*ax+2*bx+cx)/6;this.ly=y+h*(ky+2*ay+2*by+cy)/6;this.lz=z+h*(kz+2*az+2*bz+cz)/6;
   if(!Number.isFinite(this.lx+this.ly+this.lz)||Math.abs(this.lx)+Math.abs(this.ly)+Math.abs(this.lz)>180){this.lx=.12;this.ly=.08;this.lz=.2;this.resets++;}}
   let x=this.lprev[0]+(this.lx-this.lprev[0])*this.lacc,y=this.lprev[1]+(this.ly-this.lprev[1])*this.lacc,z=this.lprev[2]+(this.lz-this.lprev[2])*this.lacc;this.obs[0]=x/18;this.obs[1]=y/25;this.obs[2]=(z-24)/22;this.obs[3]=this.obs[4]=this.obs[5]=0;this.rawL=Math.tanh(x/15);this.rawR=Math.tanh(y/19);}
 delayRead(buffer,delay){let i=this.di-delay;while(i<0)i+=buffer.length;let n=Math.floor(i),fraction=i-n;let m=(n+1)%buffer.length;return buffer[n]+(buffer[m]-buffer[n])*fraction;}
 coilTick(ref){let p=this.p,s=this.sr;let freq=cmClamp(ref*p.rate,8,1400),d1=cmClamp(s/freq,8,this.delaySize-3),d2=cmClamp(d1*(1.12+.30*p.coupling),8,this.delaySize-3);let a=this.delayRead(this.dL,d1),b=this.delayRead(this.dR,d2);this.tapA=a;this.tapB=b;let cutoff=180+9500*(1-p.damping)**2,alpha=1-Math.exp(-2*Math.PI*cutoff/s);this.fbl+=(a-this.fbl)*alpha;this.fbr+=(b-this.fbr)*alpha;let f=.28+.94*p.memory+.19*p.instability;let c=.50*p.coupling;let excite=(.012+.043*p.energy)*(Math.sin(this.phase)+.22*Math.sin(2*this.phaseR))+this.strike*.16*Math.sin(this.phaseR);let waveL=Math.tanh((1+1.8*p.instability)*(f*((1-c)*this.fbl+c*this.fbr)+excite));let waveR=Math.tanh((1+1.65*p.instability)*(f*((1-c)*this.fbr-c*this.fbl)+excite*.82));this.dL[this.di]=waveL;this.dR[this.di]=waveR;this.di=(this.di+1)%this.delaySize;this.obs[0]=a;this.obs[1]=b;this.obs[2]=(a-b)*.5;this.obs[3]=this.obs[4]=this.obs[5]=0;this.rawL=a;this.rawR=b;}
 processSample(){const p=this.p;for(const k of CM_KEYS)p[k]+=(this.target[k]-p[k])*this.smooth;
   if(this.pending){this.change=Math.max(0,this.change-this.fade);if(this.change===0){this.model=this.pending.model;this.stateReset(this.pending.seed);this.pending=null;}}else this.change=Math.min(1,this.change+this.fade);
   const dr=p.drift*Math.sin(this.driftPhase);this.driftPhase=(this.driftPhase+2*Math.PI*p.driftspeed/this.sr)%(2*Math.PI);const ref=cmClamp(p.pitch*2**((p.transpose+dr/100)/12),12,1450);this.ref=ref;
   if(this.model==='lorenz')this.lorenzTick(ref);else if(this.model==='coil')this.coilTick(ref);else this.mapTick(ref,this.model==='network'?6:2);
   // The state signals can be heard directly, or provide continuous nonlinear excitation of two carriers.
   const spread=this.model==='network'?.006:.003;
   this.phase=(this.phase+2*Math.PI*ref*cmClamp(1+.36*p.instability*this.rawL,.42,1.8)/this.sr)%(2*Math.PI);this.phaseR=(this.phaseR+2*Math.PI*ref*(1+spread)*cmClamp(1+.33*p.instability*this.rawR,.42,1.8)/this.sr)%(2*Math.PI);
   let tL=Math.sin(this.phase+.9*p.coupling*this.obs[1])+.18*Math.sin(this.phase*2+.45*this.rawR);let tR=Math.sin(this.phaseR+.9*p.coupling*this.obs[0])+.18*Math.sin(this.phaseR*2+.45*this.rawL);
   let rawL=(1-p.body)*this.rawL+p.body*tL,rawR=(1-p.body)*this.rawR+p.body*tR;
   // DC rejection, two-pole output damping, bounded saturation and deterministic small stereo ambience.
   const dcA=Math.exp(-2*Math.PI*16/this.sr),cutoff=Math.min(this.sr*.40,450+10800*(1-p.damping)**1.65),lpA=1-Math.exp(-2*Math.PI*cutoff/this.sr),drive=.68+2.55*p.energy+.4*this.strike;let out=this.outScratch||(this.outScratch=new Float64Array(2));out[0]=rawL;out[1]=rawR;
   for(let c=0;c<2;c++){let a=Math.tanh(out[c]*drive);let d=a-this.dcIn[c]+dcA*this.dcOut[c];this.dcIn[c]=a;this.dcOut[c]=d;this.lp[c]+=(d-this.lp[c])*lpA;this.lp2[c]+=(this.lp[c]-this.lp2[c])*lpA;out[c]=cmClamp(this.lp2[c],-1.6,1.6);}
   this.strike*=Math.exp(-1/(this.sr*.12));const env=this.envTick(),g=env*this.change*p.volume*.55;let l=out[0]*g,r=out[1]*g;let revA=this.revL[this.riL],revB=this.revR[this.riR];this.revL[this.riL]=cmClamp(l+revB*.51,-.85,.85);this.revR[this.riR]=cmClamp(r+revA*.47,-.85,.85);this.riL=(this.riL+1)%this.revL.length;this.riR=(this.riR+1)%this.revR.length;let og=p.reverb*.53;l=Math.tanh(l*(1-.20*p.reverb)+revA*og);r=Math.tanh(r*(1-.20*p.reverb)+revB*og);if(!Number.isFinite(l+r)){l=r=0;this.resets++;this.stateReset(this.target.seed);}
   this.left=l;this.right=r;this.blockPeak=Math.max(this.blockPeak,Math.abs(l),Math.abs(r));this.blockSum+=.5*(l*l+r*r);this.blockSamples++;this.audioTime+=1/this.sr;
   if(++this.traceCounter>=this.traceStride){this.traceCounter=0;this.trace.push(Array.from(this.obs));if(this.trace.length>200)this.trace.shift();}
 }
 render(l,r){for(let i=0;i<l.length;i++){this.processSample();l[i]=this.left;r[i]=this.right;}return this;}
 telemetry(){let data={model:this.model,trace:this.trace.splice(0),peak:this.blockPeak,rms:Math.sqrt(this.blockSum/Math.max(1,this.blockSamples)),state:Array.from(this.obs),env:this.env,ref:this.ref,resets:this.resets,seconds:this.audioTime};this.blockPeak=0;this.blockSum=0;this.blockSamples=0;return data;}
}

if(typeof AudioWorkletProcessor!=='undefined'&&typeof registerProcessor==='function'){
 class CMWorklet extends AudioWorkletProcessor{
  constructor(options){super();this.core=new ChaoticCore(sampleRate,options.processorOptions?.params||CM_DEFAULT);this.frames=0;this.closed=false;this.port.onmessage=({data:m})=>{if(m.type==='params')this.core.configure(m.params);else if(m.type==='gate')this.core.setGate(m.on);else if(m.type==='excite')this.core.excite();else if(m.type==='shutdown')this.closed=true}}
  process(inputs,outputs){const stereo=outputs[0];if(!stereo?.[0]||!stereo[1])return !this.closed;if(this.closed){stereo[0].fill(0);stereo[1].fill(0);return false}this.core.render(stereo[0],stereo[1]);this.frames+=stereo[0].length;if(this.frames>=2048){this.frames=0;const {trace,...status}=this.core.telemetry();this.port.postMessage(status)}return true}
 }
 registerProcessor('semaforms-chaotic-matter',CMWorklet);
}
return {ChaoticCore,CM_PRESETS,CM_DEFAULT,CM_RANGES,cmSanitize};
}
export { chaoticDSP };
