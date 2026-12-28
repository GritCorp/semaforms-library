/* Local spectral material fitter. No waveform or absolute phase is stored in the model. */
'use strict';
const TAU=Math.PI*2,clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const encamp=a=>clamp(Math.round((20*Math.log10(Math.max(a,1e-5))+100)*2.55),0,255);
const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function encode64(arr){let out='';for(let i=0;i<arr.length;i+=3){let x=(arr[i]<<16)|((arr[i+1]||0)<<8)|(arr[i+2]||0);out+=chars[(x>>18)&63]+chars[(x>>12)&63]+(i+1<arr.length?chars[(x>>6)&63]:'=')+(i+2<arr.length?chars[x&63]:'=')}return out}
class FFT{
 constructor(n){this.n=n;this.rev=new Uint32Array(n);for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;this.rev[i]=j}this.cos=new Float64Array(n/2);this.sin=new Float64Array(n/2);this.win=new Float64Array(n);this.sum=0;for(let i=0;i<n;i++){this.win[i]=.5-.5*Math.cos(TAU*i/n);this.sum+=this.win[i];if(i<n/2){this.cos[i]=Math.cos(TAU*i/n);this.sin[i]=-Math.sin(TAU*i/n)}}}
 run(src,center,re,im){const {n,rev,win,cos,sin}=this,base=center-(n>>1);for(let i=0;i<n;i++){const j=base+i;re[rev[i]]=j>=0&&j<src.length?src[j]*win[i]:0;im[rev[i]]=0}for(let len=2;len<=n;len*=2){const m=len>>1,step=n/len;for(let i=0;i<n;i+=len)for(let k=0;k<m;k++){const a=i+k,b=a+m,t=k*step,pr=re[b]*cos[t]-im[b]*sin[t],pi=re[b]*sin[t]+im[b]*cos[t],r=re[a],q=im[a];re[a]=r+pr;im[a]=q+pi;re[b]=r-pr;im[b]=q-pi}}}
}
function noiseNorm(fc,q,sr){const w=TAU*fc/sr,a=Math.sin(w)/(2*q),b0=a/(1+a),a1=-2*Math.cos(w)/(1+a),a2=(1-a)/(1+a);let sum=0;const n=4096;for(let i=0;i<n;i++){let w=Math.PI*i/n,c=Math.cos(w),s=Math.sin(w),c2=Math.cos(2*w),s2=Math.sin(2*w),nr=b0*(1-c2),ni=b0*s2,dr=1+a1*c+a2*c2,di=-a1*s-a2*s2;let mag2=(nr*nr+ni*ni)/Math.max(1e-20,dr*dr+di*di);sum+=mag2*mag2}return 1/Math.sqrt(Math.max(1e-14,sum/n/3))}
const midiNote=f=>clamp(Math.round(69+12*Math.log2(f/440)),0,127);
const noteName=m=>['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][m%12]+(Math.floor(m/12)-1);
function estimateFamilies(observations){
 const min=36,step=48,n=Math.ceil(step*Math.log2(800/min))+1,score=new Float64Array(n),freq=new Float64Array(n),direct=new Float64Array(n);
 for(const p of observations){let weight=p.weight;for(let h=1;h<=8;h++){let f=p.f/h;if(f<min||f>800)continue;let idx=Math.round(step*Math.log2(f/min));if(idx<0||idx>=n)continue;let w=weight/(h**1.25);score[idx]+=w;freq[idx]+=w*f;if(h===1)direct[idx]+=weight}}
 const ranked=Array.from(score,(_,i)=>i).filter(i=>score[i]>0).sort((a,b)=>(score[b]+.4*direct[b])-(score[a]+.4*direct[a]));
 // Prefer a supported lower octave over a stronger octave harmonic, never a purely invented subharmonic.
 if(ranked.length){const top=ranked[0],root=freq[top]/score[top],directTop=Math.max(...direct);const lower=ranked.find(i=>Math.abs(freq[i]/score[i]/root-.5)<.018&&direct[i]>directTop*.025&&score[i]>score[top]*.3);if(lower!==undefined){ranked.splice(ranked.indexOf(lower),1);ranked.unshift(lower)}}
 let result=[];
 for(const i of ranked){let f=freq[i]/score[i];if(result.some(v=>{const d=Math.abs(Math.log2(f/v.measuredHz));return d<.055||Math.abs(d-Math.round(d))<.035}))continue;if(result.length&&score[i]<score[ranked[0]]*.07)break;result.push({name:noteName(midiNote(f)),nominalHz:f,measuredHz:f});if(result.length===4)break}
 return result.length?result:[{name:'Reference',nominalHz:155.563,measuredHz:155.563}];
}
function analyseAudio({left,right,sampleRate:sr,name='Imported audio'},progress=()=>{}){
 if(!left||left.length<Math.round(sr*.08)||left.length/sr>60.005)throw Error('Use an audio clip between 0.08 and 60 seconds.');
 const mono=!right||right===left;right=right||left;if(right.length!==left.length)throw Error('Channel lengths differ.');
 const N=left.length/sr<.25?4096:16384, hop=Math.round(sr*.04),frames=Math.max(2,Math.ceil(left.length/hop)+1),fft=new FFT(N),half=N>>1,binHz=sr/N,maxBin=Math.min(half,Math.ceil(14000/binHz)+1);
 let peak=0,sqL=0,sqR=0,cross=0;
 for(let i=0;i<left.length;i++){const l=left[i],r=right[i];peak=Math.max(peak,Math.abs(l),Math.abs(r));sqL+=l*l;sqR+=r*r;cross+=l*r}
 if(!Number.isFinite(peak)||peak<1e-7)throw Error('The audio file is silent or invalid.');
 const scale=peak>1?1/peak:1; // Preserve ordinary file levels; protect against float samples above full scale.
 const reL=new Float64Array(N),imL=new Float64Array(N),reR=new Float64Array(N),imR=new Float64Array(N),mag=new Float64Array(maxBin+1),
   powL=new Float32Array(frames*(maxBin+1)),powR=new Float32Array(frames*(maxBin+1));
 let tracks=[],active=[];
 for(let j=0;j<frames;j++){
  fft.run(left,j*hop,reL,imL);if(!mono)fft.run(right,j*hop,reR,imR);const row=j*(maxBin+1),inv=scale/fft.sum;let maxMag=0;
  for(let k=0;k<=maxBin;k++){let l=(reL[k]*reL[k]+imL[k]*imL[k])*inv*inv,r=mono?l:(reR[k]*reR[k]+imR[k]*imR[k])*inv*inv;powL[row+k]=l;powR[row+k]=r;mag[k]=Math.sqrt((l+r)*.5);if(mag[k]>maxMag)maxMag=mag[k]}
  let peaks=[],threshold=Math.max(1.5e-5,maxMag*.005);
  for(let k=Math.max(1,Math.ceil(30/binHz));k<Math.min(maxBin,Math.floor(6200/binHz));k++){if(mag[k]<threshold||mag[k]<=mag[k-1]||mag[k]<mag[k+1])continue;let a=Math.log(Math.max(mag[k-1],1e-14)),b=Math.log(mag[k]),c=Math.log(Math.max(mag[k+1],1e-14)),d=clamp(.5*(a-c)/Math.min(-1e-9,a-2*b+c),-.5,.5),g=Math.exp(-.25*(a-c)*d),L=2*Math.sqrt(powL[row+k])*g,R=2*Math.sqrt(powR[row+k])*g,rel=mono?0:Math.atan2(imR[k]*reL[k]-reR[k]*imL[k],reR[k]*reL[k]+imR[k]*imL[k]);
   peaks.push({j,f:(k+d)*binHz,L,R,rel,a:Math.hypot(L,R)})}
  peaks.sort((a,b)=>b.a-a.a);if(peaks.length>100)peaks.length=100;
  active=active.filter(i=>j-tracks[i].at(-1).j<=3);
  // One-to-one frequency/magnitude matching, greedily sorted by cost.
  const pairs=[];for(let ai=0;ai<active.length;ai++){const last=tracks[active[ai]].at(-1),tol=Math.max(3.2,last.f*.011);for(let pi=0;pi<peaks.length;pi++){const p=peaks[pi],df=Math.abs(last.f-p.f);if(df>tol)continue;const cost=df/tol+.16*Math.abs(Math.log(Math.max(last.a,1e-12)/Math.max(p.a,1e-12)))+.10*(j-last.j-1);if(cost<2)pairs.push({ai,pi,cost})}}pairs.sort((a,b)=>a.cost-b.cost);let usedA=new Set(),usedP=new Set();for(const {ai,pi} of pairs){if(usedA.has(ai)||usedP.has(pi))continue;tracks[active[ai]].push(peaks[pi]);usedA.add(ai);usedP.add(pi)}
  for(let pi=0;pi<peaks.length;pi++)if(!usedP.has(pi)){active.push(tracks.length);tracks.push([peaks[pi]])}
  if(j%12===0)progress(.72*j/frames,'Tracking partials');
 }
 // Store only trajectories with a meaningful lifetime or strong transient energy.
 let retained=[],observations=[],counts=new Uint16Array(frames),mask=new Uint8Array(frames*(maxBin+1));
 for(const tr of tracks){let max=0;for(const p of tr)max=Math.max(max,p.a);if(max<1.6e-4||((tr.length<Math.min(5,frames-1))&&max<peak*.045))continue;
  const start=Math.max(0,tr[0].j-1),end=Math.min(frames-1,tr.at(-1).j+1),n=end-start+1,d=new Uint8Array(n*5);
  let k=0;
  for(let j=start;j<=end;j++){while(k+1<tr.length&&tr[k+1].j<=j)k++;const a=tr[k],b=tr[Math.min(k+1,tr.length-1)],t=a===b?0:clamp((j-a.j)/(b.j-a.j),0,1),f=a.f+(b.f-a.f)*t,blank=j<tr[0].j||j>tr.at(-1).j,L=blank?0:a.L+(b.L-a.L)*t,R=blank?0:a.R+(b.R-a.R)*t;let delta=b.rel-a.rel;if(delta>Math.PI)delta-=TAU;else if(delta<-Math.PI)delta+=TAU;const rel=((a.rel+delta*t+Math.PI)%TAU+TAU)%TAU-Math.PI,idx=(j-start)*5,fd=clamp(Math.round(f*10),0,65535);
   d[idx]=fd&255;d[idx+1]=fd>>8;d[idx+2]=encamp(L);d[idx+3]=encamp(R);d[idx+4]=clamp(Math.round((rel+Math.PI)/TAU*255),0,255);
   counts[j]++;const bin=Math.round(f/binHz),row=j*(maxBin+1);for(let m=Math.max(0,bin-3);m<=Math.min(maxBin,bin+3);m++)mask[row+m]=1;
   if(!blank&&j%3===0)observations.push({f,weight:(L*L+R*R)*.5});
  }
  retained.push({start,n,d:encode64(d)});
 }
 if(retained.length>30000)throw Error('Too many distinct trajectories for this prototype; use a shorter or less dense clip.');
 progress(.78,'Fitting residual texture');
 const noise=[],lo0=30,hi0=Math.min(14000,sr*.475);
 for(let i=0;i<23;i++){const lo=lo0*(hi0/lo0)**(i/23),hi=lo0*(hi0/lo0)**((i+1)/23),center=Math.sqrt(lo*hi),q=center/(hi-lo),l=new Float64Array(frames),r=new Float64Array(frames),a=Math.max(1,Math.ceil(lo/binHz)),b=Math.min(maxBin,Math.ceil(hi/binHz));
  for(let j=0;j<frames;j++){let pl=0,pr=0,row=j*(maxBin+1);for(let k=a;k<b;k++){if(mask[row+k])continue;pl+=powL[row+k];pr+=powR[row+k]}l[j]=Math.sqrt(pl*2/1.5);r[j]=Math.sqrt(pr*2/1.5)}
  const smooth=x=>Uint8Array.from(x,(v,j)=>encamp(.5*v+.25*x[Math.max(0,j-1)]+.25*x[Math.min(frames-1,j+1)]));
  noise.push({lo,hi,center,q,norm:noiseNorm(center,q,sr),l:encode64(smooth(l)),r:encode64(smooth(r))});
 }
 progress(.94,'Estimating pitch families');
 const families=estimateFamilies(observations),rootMidi=midiNote(families[0].measuredHz),title=name.replace(/\.[^.]+$/,'')||'Imported audio';
 let sum=0,maxCount=0;for(const x of counts){sum+=x;maxCount=Math.max(maxCount,x)}
 const result={format:'semaforms.resynthesis-study',version:1,title,rootMidi,source:{name,rate:sr,channels:mono?1:2,duration:left.length/sr,frames,hop,rms:Math.sqrt((sqL+sqR)/(2*left.length))*scale,peak:peak*scale,stereoCorrelation:cross/Math.max(1e-14,Math.sqrt(sqL*sqR))},encoding:{trajectory:'uint16 little-endian Hz ×10, uint8 L/R amplitude dB, uint8 relative stereo phase',amp:'zero = silence; otherwise (byte/2.55 - 100) dB',timeStep:hop/sr},tracks:retained,noise,voices:families,stats:{trackCount:retained.length,meanActiveTracks:sum/frames,maxActiveTracks:maxCount},calibration:{A:{width:1}},noiseModel:'Two cascaded bandpass sections per band; locally fitted residual. No input waveform.'};
 progress(1,'Ready');return result;
}
if(typeof self!=='undefined'&&typeof document==='undefined')self.onmessage=e=>{try{let m=analyseAudio(e.data,(progress,stage)=>self.postMessage({progress,stage}));self.postMessage({model:m})}catch(err){self.postMessage({error:err.message})}};
if(typeof module!=='undefined')module.exports={analyseAudio,FFT};
