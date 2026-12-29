import { attachDelay } from './delay.js';
import { attachEnsemble } from './ensemble.js';
import { createSpectralVoice, spectralAssignments } from './spectral.js';
import { createChaoticVoice, chaoticAssignments } from './chaotic.js';
import { sharedAudio, getMaster } from './master.js';
import { advancePitch } from '../core/tuning.js';
import { sweepOct, partial, headPhase, ringStep, isHit } from '../elements/signal-math.js';

const TAU=Math.PI*2, mod=(x,n)=>((x%n)+n)%n, mag=a=>Math.hypot(...a);
// Shared, per-element sound engine. Each instance owns its DSP voices and state.
 // The adapter provides live transport and simulation values; no family globals.
function createSound({$, host, camera, current, transport, getSimulation, getTime, getImpulses}){
 const button=$('listen'),level=$('loudness'),meter=$('audioMeter'),info=$('sonicInfo');
 let delay,fx,ctx,bus,output,voices,noiseFilter,hiss,spectral,chaotic,spectralOutlet,enabled=false,prev={},lastId='',lastTime=-1,alarm=0,stopped=false,pulseBudget=0;
 const {abs,sin,cos,exp,floor,round,min,max,PI,sqrt}=Math;
 const clips=(x,l=0,h=1)=>max(l,min(h,x)),pitch=k=>110*2**(k/12),steps=[0,2,3,7,9,10,14];
 function setup(){
   ctx=sharedAudio();
   output=ctx.createGain();output.gain.value=0;analyser=ctx.createAnalyser();analyser.fftSize=2048;samples=new Float32Array(analyser.fftSize);
   output.connect(analyser);analyser.connect(getMaster());
   if(host.delay)delay=attachDelay(ctx,output,analyser,host)
   const unused=()=>{if(!stopped&&enabled&&ctx.state==='interrupted'){mute();report('Interrupted · tap Enable sound')}};
   const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=8;comp.attack.value=.003;comp.release.value=.21;comp.connect(output);spectralOutlet=comp;
   if(host.ensemble)fx=attachEnsemble(ctx,comp,output,host);
   bus=ctx.createGain();bus.gain.value=0;bus.connect(comp);
   voices=Array.from({length:10},(_,i)=>{
    const osc=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
    gain.gain.value=0;osc.connect(gain);gain.connect(pan);pan.connect(bus);osc.start();
    const mod=ctx.createOscillator(),index=ctx.createGain();index.gain.value=0;mod.connect(index);index.connect(osc.frequency);mod.start();
    return {osc,gain,pan,mod,index}
   });
   const grain=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=grain.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   const source=ctx.createBufferSource();source.buffer=grain;source.loop=true;noiseFilter=ctx.createBiquadFilter();noiseFilter.type='bandpass';noiseFilter.Q.value=2;
   hiss=ctx.createGain();hiss.gain.value=0;source.connect(noiseFilter);noiseFilter.connect(hiss);hiss.connect(bus);source.start()
 }
 function glide(param,v,d=.022){
   if(!Number.isFinite(v))return;
   const now=ctx.currentTime;param.cancelScheduledValues(now);param.setTargetAtTime(v,now,d)
 }
 function volume(){meter.textContent=level.value+'%';if(output&&enabled)glide(output.gain,.68*(level.value/100)**1.5)}
 function silence(){if(ctx&&bus)glide(bus.gain,0,.009)}
 function releaseSpectral(){spectral?.release();if(spectral&&(host.spectralStatus||host.spectralView)){host.spectralView=null;host.spectralStatus='';host.dispatchEvent?.(new Event('spectralstatus'))}}
 function releaseChaotic(){chaotic?.release();if(chaotic&&(host.chaoticStatus||host.chaoticView)){host.chaoticView=null;host.chaoticStatus='';host.dispatchEvent?.(new Event('chaoticstatus'))}}
 const status=$('soundStatus'),test=$('toneTest'),bar=$('signalBar');
 let analyser,samples,spectralBins,sessionType=null,attempt=0,watchdog,testing=0,stamp=0,peak=0;
 function session(on){
   try{
    const audio=navigator.audioSession;if(!audio)return;
    if(on){if(sessionType===null)sessionType=audio.type;audio.type='playback'}
    else if(sessionType!==null){audio.type=sessionType;sessionType=null}
   }catch{}
 }
 function report(text){if(status.textContent!==text)status.textContent=text}
 function readout(){
   if(!enabled||!analyser||performance.now()-stamp<85)return;
   stamp=performance.now();
   analyser.getFloatTimeDomainData(samples);
   peak*=.65;
   for(let i=0;i<samples.length;i++)peak=max(peak,abs(samples[i]));
   host.power=bar.value=min(1,sqrt(peak*5));
   if(ctx.state!=='running')report('Audio '+ctx.state);
   else if(!Number(level.value))report('Volume at zero');
   else if(!transport.playing||transport.held)report('Paused');
   else if(ctx.currentTime<testing)report('Test tone');
   else report(host.chaoticStatus||host.spectralStatus|| (peak>.00018?'Signal active':'Listening for events'))
 }
 function mute(){delay?.stop();fx?.stop();host.power=0;
   ++attempt;clearTimeout(watchdog);enabled=false;silence();releaseSpectral();releaseChaotic();if(output)glide(output.gain,0,.009);
   button.textContent='Enable sound';button.setAttribute('aria-pressed','false');
   bar.value=0;peak=0;report('Sound off');
   clearTimeout(alarm);alarm=setTimeout(()=>{if(!enabled){if(ctx&&ctx.state==='running')silence()}},130)
 }
 function detach(){
   delay?.stop();fx?.stop();stopped=true;++attempt;enabled=false;clearTimeout(alarm);clearTimeout(watchdog);silence();releaseSpectral();releaseChaotic();if(output)glide(output.gain,0,.008);
   document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',mute);
   if(ctx){setTimeout(()=>analyser.disconnect(),100)}
   void 0
 }
 function hidden(){if(document.hidden)mute()}
 document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',mute);
 level.oninput=volume;
 function blocked(){
   mute();report('Retry sound or open in Safari');
   info.textContent='If audio stays silent, open this page in Safari and tap Enable sound.'
 }
 function ping(){
   const now=ctx.currentTime;
   if(testing>now)return;
   testing=now+.65;
   for(const [i,hz] of [523.25,783.99].entries()){
    const o=ctx.createOscillator(),g=ctx.createGain(),t=now+.025+i*.26;
    o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.012);
    g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g);g.connect(output);o.start(t);o.stop(t+.26)
   }
 }
 async function startAudio(tone){
   const token=++attempt;clearTimeout(alarm);clearTimeout(watchdog);
   try{
    
    if(!ctx||ctx.state==='closed')setup();
    const resuming=ctx.resume();
    enabled=true;transport.resume();
    button.textContent='Mute sound';button.setAttribute('aria-pressed','true');report('Starting audio');
    prev={};lastTime=-1;volume();
    if(tone)ping();
    watchdog=setTimeout(()=>{if(token===attempt&&ctx.state!=='running')blocked()},2200);
    await resuming;
    if(token!==attempt||stopped)return;
    if(ctx.state==='running'){clearTimeout(watchdog);readout()}
   }catch{if(token===attempt)blocked()}
 }
 button.onclick=()=>enabled?mute():startAudio(false);
 test.onclick=()=>startAudio(true);
 function changed(key,val){
   const old=prev[key];prev[key]=val;return val!==old
 }
 const palettes={
 WAV:'reed pulse air fold bit orbit spark wire beat skin',
 FRQ:'prism air vowel organ glass beat brass bell mist glass',
 CLK:'gear skin tick wire sand gate bell wood bit tape',
 MEC:'wood spring brass bell wire wood air orbit crack compass',
 FLD:'glass dust rain orbit bass organ air mist reed sand',
 SIG:'- - - tape - - - - - organ',SPC:'prism - - - - - - - glass',SEQ:'- gate drum',
 SK:'vowel dust prism tape drum beat bell fold',
 PHY:'bass plate spring rain reed sand crack',PRT:'flock orbit mist'};
 const names={reed:'Reed harmonics',pulse:'Hollow pulses',air:'Breath resonators',fold:'Folded harmonics',bit:'Quantised steps',orbit:'Orbital FM',spark:'Electrical arcs',wire:'Plucked wire',beat:'Beating partials',skin:'Drum skin',prism:'Stretched spectrum',vowel:'Vocal formants',organ:'Octave pipes',glass:'Glass harmonics',brass:'Brass swarm',bell:'Inharmonic bells',mist:'Slow noise grains',gear:'Mechanical ratchet',tick:'Relay clicks',sand:'Sand grains',gate:'Gated reeds',wood:'Wood blocks',tape:'Tape echoes',spring:'Spring strings',crack:'Fractured metal',compass:'Rotating chimes',dust:'Dust grains',rain:'Droplets',bass:'Subharmonic gravity',drum:'Kick · snare · hats',plate:'Steel plates',flock:'Pitched grains'};
 let mode='',seed=1,grainAt=0,xx=.5,yy=.5;
 const has=list=>list.split(' ').includes(mode);
 function hit(f,str,decay,pan,bend,kind,delay=0){
   const sr=ctx.sampleRate,now=ctx.currentTime+delay,pi2=2*PI;
   const length=clips(decay,.018,1.9),N=Math.ceil(sr*length),buf=ctx.createBuffer(1,N,sr),out=buf.getChannelData(0);
   const ratio=host.driftedRatio||host.pitchRatio||1,hz=clips(clips(f,35,min(6500,sr*.37))*ratio,12,min(15500,sr*.37)),step=pi2*hz/sr,P=max(3,round(sr/hz));
   let low=0,old=0,phase=0;
   for(let j=0;j<N;j++){
     const u=j/N,t=j/sr,r=Math.random()*2-1;
     low+=(1-Math.pow(.83,ratio))*(r-low);phase+=step*(1+(bend-1)*exp(-t*85));
     let z=phase,v=0,env=exp(-6*u)*min(1,j/(sr*.0015));
     switch(kind){
      case 'spring':case 'wire':
       v=j<P?r:out[j-P]*(kind==='wire'?.71:.48)+out[max(0,j-P-1)]*(kind==='wire'?.285:.515);
       out[j]=v;continue;
      case 'plate':case 'bell':case 'compass':case 'glass':
       v=.57*sin(z)+.39*sin(z*(kind==='plate'?2.756:1.415+seed*.017))+.27*sin(z*4.073)*exp(-3*u)+.18*r*exp(-500*t);break;
      case 'wood':v=.85*sin(z)+.35*sin(z*3.93)*exp(-9*u)+low*exp(-110*t);break;
      case 'kick':v=Math.tanh(2.4*sin(z)+r*exp(-550*t));break;
      case 'snare':v=.5*sin(z)*exp(-6*u)+.78*r;break;
      case 'hat':case 'tick':v=(r-old)*.7+sin(7*z)*.12;break;
      case 'bit':case 'crack':case 'spark':v=Math.sign(sin(z+3*sin(z*1.41)))*(.5+.5*r)*Number(sin(t*(kind==='crack'?387:117))>-.4);break;
      case 'gear':v=.6*sin(z+4*sin(2.31*z)*exp(-8*u))+.4*r*exp(-9*u);break;
      case 'skin':v=.82*sin(z)+.31*sin(z*1.59)+.22*sin(2.14*z);break;
      case 'tape':v=sin(z+.4*sin(3*z))*min(1,t*120);break;
      default:env=sin(PI*u)**2;
       v=kind==='mist'?low*2:kind==='sand'?r-old:kind==='dust'?r*sin(z):kind==='rain'?sin(z*(.8+.28*u))+.2*r:sin(z+1.6*sin(z*1.37+u*2))+.3*low;
     }
     old=r;out[j]=v*env
   }
   if(kind==='wire'||kind==='spring')for(let j=0;j<N;j++)out[j]*=1.8*exp(-3*j/N)*min(1,j/(sr*.001), (N-j)/(sr*.008));
   const src=ctx.createBufferSource(),lr=ctx.createStereoPanner(),g=ctx.createGain();
   src.buffer=buf;lr.pan.value=clips(pan,-1,1);g.gain.value=clips(str,0,.47);
   if(ratio!==1&&['mist','sand','dust','hat','tick'].includes(kind)){
    const tint=ctx.createBiquadFilter();tint.type='peaking';tint.frequency.value=clips(2800*ratio,80,sr*.4);tint.Q.value=.85;tint.gain.value=5;src.connect(tint);tint.connect(g)
   }else src.connect(g);
   g.connect(lr);lr.connect(bus);src.start(now)
 }
 function strike(f,str=.23,decay=.18,pan=0,bend=1,tuning=1){
   if(pulseBudget--<=0||![f,str,decay,pan,bend].every(Number.isFinite)||str<=0)return;
   let k=mode;
   if(k==='drum'||k==='skin')k=f<130?'kick':f<400?'snare':'hat';
   if(k==='drum'||k==='kick')bend=3.9;
   if(k==='wood')f*=2.6;
   if(k==='gear'||k==='tick'||k==='sand')decay*=.47;
   if(k==='plate'||k==='bell'||k==='wire'||k==='spring'){decay=decay*1.75+.21;bend=1.004}
   if(k==='tape')for(let i=1;i<=3;i++)hit(f*.998**i,str*.52**i,decay,i%2?-.6:.6,1,k,i*.146);
   hit(f*tuning,str,decay,pan,bend,k)
 }
 function patch(key,n){
   seed=n+1;mode=palettes[key].split(' ')[n];grainAt=0;
   const harmonics={
    reed:[1,.13,.64,.04,.32,.02,.15],pulse:[1,.52,.33,.23,.17,.13,.11],gate:[1,0,.53,0,.26],
    organ:[1,.67,0,.45,0,0,0,.2],vowel:[.25,.12,.17,.63,1,.4,.05,.13,.33,.29],
    brass:[1,.74,.66,.48,.42,.3,.2,.17],fold:[.45,0,-.8,0,.55,0,-.36,0,.22],
    air:[.5,0,.07],bit:[1,.12,0,.3,0,.22,0,.09,.16],wire:[1,.5,.15,.3,.2],
    crack:[.3,1,.25,-.42,.3],bass:[1,.55,.28,.05,.14],tape:[1,.35,.08],spring:[1,.14,.42,.23],
    glass:[1,0,0,.25,0,.18],bell:[1,.12,0,.4],prism:[1,.09,.13],skin:[1,.19,.05],
    wood:[1,.35,0,.32],spark:[.5,0,.4,0,.5],compass:[1,.3,0,0,.15]
   };
   const h=harmonics[mode]||[1];
   const wave=ctx.createPeriodicWave(new Float32Array(h.length+1),Float32Array.from([0,...h]));
   for(const v of voices)v.osc.setPeriodicWave(wave);
   noiseFilter.Q.value=has('air mist')?6:1.6;
 }
 function frameSound(){
   readout();
   const study=current(),id=study.id,p=study.p,key=id.split('-')[0],n=Number(id.split('-')[1])-1;
   if(lastId!==id){
    prev={};lastTime=-1;
    info.textContent=({WAV:'Wave shape and movement control the partials.',FRQ:'Band levels shape the balance of harmonics.',CLK:'Events follow the moving clock.',MEC:'Velocity and displacement excite resonances.',FLD:'The particle cloud shapes the filtered noise.',PRT:'Particle velocity and spread shape the sound.',SEQ:'The active steps trigger notes.',SIG:'The signal drives a low oscillator.',SPC:'Listen to the changing partial frequencies.',PHY:'Motion and contact drive the resonators.',SK:'The shape controls the harmonics.'})[key]
   }
   if(!enabled||!ctx||stopped)return;
   if(lastId!==id){patch(key,n);lastId=id;info.textContent=names[mode]+' · '+info.textContent}
   if(!transport.playing||transport.held||document.hidden){delay?.stop();fx?.stop();host.lastPitchTime=null;silence();releaseSpectral();releaseChaotic();return}
   fx?.update();delay?.update()
   advancePitch(host,ctx.currentTime)
   const simState=getSimulation(),t=simState?.t??getTime();
   if(((ctx.audioWorklet&&typeof AudioWorkletNode!=='undefined')||typeof ctx.createScriptProcessor==='function')&&spectralAssignments[id]){
    if(!spectral)spectral=createSpectralVoice(ctx,spectralOutlet,host,report,()=>{
     spectralBins??=new Float32Array(analyser.frequencyBinCount);analyser.getFloatFrequencyData(spectralBins);
     return Array.from({length:115},(_,i)=>{const bin=55*2**(i/114*6)*analyser.fftSize/ctx.sampleRate,k=Math.floor(bin),q=bin-k;return clips(((spectralBins[k]*(1-q)+spectralBins[k+1]*q)||-120)+72,0,72)/72})
    });
    if(spectral.update(study,simState,t,host.driftedRatio||host.pitchRatio||1)){silence();return}
   }else if(spectral){releaseSpectral();host.spectralStatus=''}
   if(((ctx.audioWorklet&&typeof AudioWorkletNode!=='undefined')||typeof ctx.createScriptProcessor==='function')&&chaoticAssignments[id]){
    if(!chaotic)chaotic=createChaoticVoice(ctx,spectralOutlet,host,report);
    if(chaotic.update(study,simState,host.driftedRatio||host.pitchRatio||1)){silence();return}
   }else if(chaotic)releaseChaotic();
   if(t<lastTime)prev={};
   lastTime=t;pulseBudget=7;
   const a=p.a/100,b=p.b/100,notes=[],yaw=Math.sin(camera.yaw*PI/180);
   let noise=0,cut=800;
   const tone=(i,f,g,lr=0,type='sine')=>notes[i]=[f,g,lr,type];
   const chord=(f,str,bright,detune=0)=>{
    for(let i=0;i<7;i++)tone(i,f*(i+1)*(1+i*detune*.002),str*exp(-i*(1.15-.94*clips(bright)))/(1+i*.25),sin(i*4)*.52)
   };
   const tick=(k,x)=>changed('step'+k,floor(x));
   if(key==='SIG'){
    if(id==='SIG-04'){
     const impulses=getImpulses(),dt=mod(t,p.interval),shot=impulses[impulses.length-1]??-20;
     const age=min(p.mode==='repeat'?dt:Infinity,t-shot);
     if(age>=0&&age<.045&&changed('pulse',round((t-age)*100)))strike(p.freq*4,.42,.18+p.decay*.3,0,1.8);
     chord(p.freq*4,.24*exp(-max(0,age)*3/p.decay),.5)
    }else{
     let q=t*p.rate*TAU;
     chord(p.rate*44,.23,p.harm,p.drift/25);tone(7,p.rate*88+p.drift*.1,.12*(.55+.45*sin(q*p.modulation)),.48)
    }
   }else if(key==='SPC'){
    if(n===0)chord(55*2**sweepOct(p,t),.22,p.harm,p.width);
    else for(let i=1;i<=6;i++){let h=partial(p,i,t);tone(i-1,h.f,h.amp*(i==p.selected?.21:.07),(i-3.5)/4)}
   }else if(key==='SEQ'){
    if(n===1)for(const [i,k] of ['A','B'].entries()){
      const ph=headPhase(p,k,t),j=floor(ph),active=p['pat'+k][j]&&ph-j<p.duration;
      tone(i,pitch(steps[(j*3+2*i)%7]+i*12),active?.18:0,i?.52:-.52,'triangle')
    }else{
     p.voices.forEach((v,i)=>{
      const step=floor(ringStep(p,t,i))
      if(changed('ring'+i,step)&&isHit(mod(step,v.steps),v.steps,v.hits,v.rotation))
       strike([57,228,1210][i],[.43,.25,.13][i],[.38,.19,.085][i],(i-1)*.52,[2.8,1.18,1.03][i],host.ringPitches?.[i]??1)
     })
    }
   }else if(key==='WAV'){
    const q=t*1.6;
    if(n===0||n===2||n===8){
     const diff=n===0?cos(q+TAU*a)*3:n===2?b*6:a*14;
     tone(0,82.4,.21,n===2?-a:-b);tone(1,82.4+diff,.21,n===2?a:b);
     tone(2,164.8+diff,.1*(.55+.45*sin(q+a*TAU)),a);tone(3,247.2+diff*2,.09*b,-a)
    }else if(n===1){const h=mod(t*.5,1);chord(66,.24*(h<.05+.85*a?1:.14)*exp(-h*b),a)}
    else if(n===3){for(let i=0;i<7;i++)tone(i,65*(i*2+1),.23*abs(sin((i+1)*(.35+3*a)))*exp(-i*(1-.83*b)))}
    else if(n===4){let k=4+round(a*32);tone(0,110+36*sin(floor(t*k)*8/k),.21,0,'triangle');noise=.28*(1-b);cut=160*k}
    else if(n===5){let k=2+round(5*a);tone(0,55*k,.2,-.4);tone(1,55*(k+1)+b*sin(t)*4,.16,.4);tone(2,55,.16*b)}
    else if(n===6){let f=sin(t)+a-.5-b*.6*sin(t);chord(69+27*a,.17,b);if(changed('zero',f>0))strike(811,.23,.15)}
    else if(n===7){let k=2+round(6*b);if(tick(0,t*k))strike(110*k,.22,.12+a,cos(t));chord(55,.15,a)}
    else{let u=mod(t*.48,1);chord(82,.29*min(1,u/(.05+.55*a))*exp(-u*(4-3*b)),.6)}
   }else if(key==='FRQ'){
    const c=.12+.76*a+.1*sin(t);
    for(let i=0;i<10;i++){
     let u=i/9,k=i+1,f=73.42*k,g=.1,lk=(u-.5)*1.5;
     const ga=x=>exp(-x*x);
     switch(n){
      case 0:f*=1+b*.3*u;g=.23*(.8+.2*cos(t*3-i*.5))/(1+u*9*a);break;
      case 1:g=.15*(1-ga((u-c)/(.035+.23*b)))/sqrt(k);break;
      case 2:g=0;for(let l=0;l<3;l++)g+=.17*ga((u-.12-l*.31-.22*(a-.5)-.08*sin(t+l))/(.18-.13*b));break;
      case 3:f=55*2**(a+(i%4)*(b+.36));g=i<4?.12*(.74+.26*sin(t+i)):0;break;
      case 4:g=.18*clips((.55+.45*sin(u*TAU*5+t)*cos(u*TAU*3-t*1.6)-a)*(1+4*b))+.006;break;
      case 5:f=110*(1+floor(i/2))+(i%2)*(a*5+.05);g=.14*exp(-floor(i/2)*(1-.9*b));break;
      case 6:g=.19*(.3+.7*abs(sin(t+9*u)))*ga((u-a)/(.18+b*.65));break;
      case 7:f=82*(1+floor(i/2))+(i%2?1:-1)*u*a*14*(1+.22*sin(t+i));g=.12*exp(-b*u*2);break;
      case 8:g=.19*ga((u-.5-.25*sin(t-u))/(.06+u*.44*a))*exp(-b*u*2);break;
      case 9:f=82*2**(mod(i*7,12)/12+floor(i/4)*b)*(1+.018*a*sin(i+t));g=.055+.08*max(0,cos(i+t*4))**12;break
     }tone(i,f,g,lk)
    }
   }else if(key==='CLK'){
    const ph=mod(t*.28,1);
    switch(n){
     case 0:{let i=floor(ph*8),k=i%3?1:1+round(7*a);if(changed('r',i+'-'+floor(mod(ph*8,1)*k)))strike(i%3?82:320,.3,.05+.4*b,0,1.6);break}
     case 1:for(let i=0;i<2;i++)if(tick(i,(i?-t*(.5+3*a)+b*TAU:t)*4/PI))strike(i?320:106,.3,.32,i?.5:-.5);break;
     case 2:for(let i=0;i<16;i++)if(tick(i,t*.28-i/15-(i%2?.2*a/3.8:0)))strike(i%4?520:70,i%4?.13:.16+.27*b,i%4?.07:.32,0,1.8);break;
     case 3:for(let i=0;i<6;i++)if(tick(i,t*1.6-i*a*2)){let k=mod(floor(t*1.6-i*a*2),8);strike(pitch(7+7*sin(k*2)+i*b*3),.19,.47,i*.3-.75)}break;
     case 4:for(let i=0;i<12;i++)for(let k=0;k<8;k++){
      const seed=x=>mod(sin(x*61.41+42)*43758.54,1);
      const event=t*.6+seed(i+12*k)-.5;
      if(tick(i*8+k,event)&&mod(event,1)<.06&&seed(i+33*k)<a+(i/11-.5)*(b-.5))strike(90*2**(i/3),.14,.19,i/6-1)
     }break;
     case 5:for(let i=0;i<9;i++){let z=mod((i/8*(1-b)-t*.14)*5,1);tone(i,82*(1+i*.5),z<.1+a*1.2?.092:0,i/5-.8)}break;
     case 6:for(let i=0;i<6;i++)if(tick(i,t*(1+i*a/5)*(4+round(14*b))/TAU))strike(110*(i+1),.14,.16,i/3-.8);break;
     case 7:for(let i=0;i<15;i++)if(tick(i,t*(1.9+i*a/14)/PI))strike(110*2**(i/9),.09+.1*b,.38,i/8-.9);break;
     case 8:{let k=2+round(4*a),l=floor(ph*(k+1));if(changed('tree',l))strike(69*2**(l*.77),.26,.4,(b-.5)*1.8);break}
     case 9:{let i=floor((b+ph*(.04+.95*a))*32);if(changed('loop',i))strike(pitch(steps[i%7]),.27,.24,cos(i/32*TAU));break}
    }
   }else if(key==='MEC'){
    const {v,y}=simState;
    for(let i=0;i<8;i++){
     let k=i*3,velocity=abs(v[k]),z=y[k],energy=clips(velocity*.35);
     const f=[73,55,94,67,48,110,56,123,74,99][n]*(1+i*(.25+.42*a))*(1+.07*sin(z));
     if(n===5){if(changed(i,v[k]>0)&&v[k]>0)strike(f,.11+.13*energy,.18+.37*b,i/5-.7,1.3)}
     else{tone(i,f,.012+.11*energy,i/5-.7);if(n===8&&changed(i,velocity>1.3)&&velocity>1.3)strike(f*3,.13,.14)}
    }
   }else if(key==='PHY'){
    const s=simState;
    if(n===0){s.bodies.slice(0,8).forEach((o,i)=>tone(i,55*(1+i*.5)+9*o.x[1]+4*mag(o.v),.072/(1+i*.15),o.x[0]*.5))}
    if(n===1){if(changed('hits',s.hits)&&s.hits){const o=s.bodies.reduce((l,r)=>r.flash>l.flash?r:l);strike(29/o.r,.13+.14*clips(mag(o.v)),.12+.6*p.restitution,o.x[0]*.5,1.36);strike(44/o.r,.09,.16)}}
    if(n===2){let f=11*sqrt(p.stiffness);chord(f,.29*exp(-s.last*p.damping)*clips(.5*p.amplitude),.57);if(changed('m',s.strikes))strike(f*2,.24,.55)}
    if(n===3){noise=.12*p.rate/100;cut=650+p.gravity*170;if(changed('e',s.events))strike(950+mod(s.events*277,2300),.105,.05,sin(t*4))}
    if(n===4){chord(48+14*s.grown,.22,s.grown/7,p.spread/13);if(tick('twig',s.grown*3))strike(220+s.grown*97,.13,.37)}
    if(n===5){let k=s.map.size;chord(55+.15*k,.15,p.diffusion*.5);if(changed('size',k))strike(180+mod(k*173,1100),.12,.15,sin(k))}
    if(n===6){let power=clips(mag(s.faces[0].v)*.6);noise=power*.46;cut=500+p.force*400;chord(42+4*p.cohesion,.12+.14*power,.18+power*.65);if(changed('f',s.strikes))strike(60,.39,.62,0,3)}
   }else if(key==='FLD'||key==='PRT'){
    const cloud=simState.particles||simState.bodies;
    let speed=0,x=0,y=0,r=0;
    for(const o of cloud){speed+=mag(o.v);x+=o.x[0];y+=o.x[1];r+=mag(o.x)}
    const count=max(1,cloud.length);x/=count;y/=count;r/=count;speed/=count;
    let q=key==='FLD'?a:clips((p.cohesion??abs(p.swirl??p.heat))/4),d=key==='FLD'?b:p.turbulence??p.alignment*.45;
    cut=120+340*n+speed*270+220*y+q*480;noise=.13+.33*clips(speed*.44);
    const f=47+n*6+19*r+q*28;
    for(let i=0;i<6;i++){const o=cloud[i];if(o)tone(i,f*(1+i*.5)+o.x[1]*(2+10*d),.038+.026*clips(mag(o.v)),o.x[0]*.6)}
    if(tick('grains',t*(2+10*q)))strike(f*(3+abs(y)*5+d),.06,.08+.27*d,x)
   }else if(key==='SK'){
    const depth=p.depth/100;
    if(n===4){let i=floor(mod(t*.32,1)*p.b);if(changed('cy',i)&&i*min(p.a,p.b)%p.b<min(p.a,p.b))strike(80+depth*40,.35,.27,0,1.7)}
    else if(n===6){for(let i=0;i<6;i++){
      let k=floor(mod(t*.33,2)*8),m=i*100+k,hash=x=>mod(sin(x*127.1+311.7)*43758.54,1);
      if(changed(i,k)&&hash(m+.3)<=.12+a*.75)strike(pitch(4+hash(m+31)*22*b),.18,.08+hash(m+23)*.38,i/3-.8)
    }}else if(n===5){for(let i=0;i<6;i++)tone(i,110+i*a*2.7+.6*sin(t+i),.085,(i-2.5)*b*.35)}
    else if(n===1){noise=.38*a*b;cut=240+2800*b;for(let i=0;i<5;i++)tone(i,110+(i-2)*a*5,.082+.02*sin(t+i),.35*(i-2))}
    else{let f=[p.a*14,0,70*2**(3*a),55*p.a,0,0,0,36+p.a*11][n];chord(f*(1+.024*depth*sin(t)),.23,b,depth*2)}
   }
   xx=Number.isFinite(a)?clips(a):.45;yy=Number.isFinite(b)?clips(b):.55;
   const cloudMode=key==='FLD'||key==='PRT'||mode==='dust'||mode==='mist';
   if(cloudMode){
    const freq=notes[0]?.[0]||150,rate=4+xx*21+noise*25;
    if(ctx.currentTime>=grainAt){
     grainAt=ctx.currentTime+1/rate;
     const len=({sand:.027,dust:.044,mist:.32,rain:.067,flock:.13})[mode]||.09;
     hit(freq*(1+floor(Math.random()*(2+seed)))*(1+yy*Math.random()),.13+noise*.26,len*(.64+yy),Math.random()*2-1,1,mode)
    }
   }
   if(mode==='air'){noise+=.48;cut=470+2400*xx+280*sin(t*2)}
   if(mode==='crack'){noise+=.2*max(0,sin(23*t))**12}
   if(key==='MEC'&&has('spring wire wood compass')){
    for(let i=0;i<8;i++)if(changed('turn'+i,simState.v[i*3]>0)&&notes[i])strike(notes[i][0]*(mode==='compass'?4:1),.15+.6*notes[i][1],.23+yy*.43,notes[i][2])
   }
   for(let i=0;i<voices.length;i++){
    const v=voices[i],note=notes[i];
    let level=0;
    if(note){
     let [f,g,lr]=note;
     if(has('glass bell compass'))f*=1+i*i*.028;
     if(mode==='bass')f*=.54+.012*sin(t+i);
     if(mode==='orbit'){f*=1+.09*sin(t*(1+xx*3)+i);lr=sin(t+i)}
     if(mode==='bit')f=round(f/17)*17;
     if(mode==='prism')f*=1+.003*i*i*yy;
     if(mode==='beat')f*=1+.0025*sin(t*.71+i);
     const ratio=host.driftedRatio||host.pitchRatio||1;
     const fm=has('orbit fold spark brass crack compass');
     glide(v.mod.frequency,clips(f*(mode==='orbit'?1.414:mode==='fold'?2:1.17+seed*.071),1,6100)*ratio);
     glide(v.index.gain,fm?min(1900,f*(.2+xx*1.6)*(.65+.35*sin(t*(1+yy*4)+i)))*ratio:0);
     if(mode==='bit')g*=sin(t*(15+xx*70))>0?1:.13;
     if(mode==='crack')g*=sin(t*47+i)>0?1:0;
     if(mode==='air')g*=.43;
     if(mode==='gate')g*=.75;
     if(cloudMode)g*=has('sand dust mist rain flock')?.14:.59;
     if(key==='MEC'&&has('spring wire wood compass'))g*=.21;
     level=clips(g,0,.36);
     glide(v.osc.frequency,clips(clips(f,27,7200)*ratio,12,min(16500,ctx.sampleRate*.44)),.013);glide(v.pan.pan,clips(lr*.82+yaw*.18,-1,1))
    }
    glide(v.gain.gain,level,.012)
   }
   glide(noiseFilter.frequency,clips(clips(cut,70,6500)*(host.driftedRatio||host.pitchRatio||1),30,min(16500,ctx.sampleRate*.44)));glide(hiss.gain,clips(noise,0,.7));glide(bus.gain,clips(camera.zoom,.6,1.35)*.86)
 }
 return {update:frameSound,detach,startAudio,mute,enabled:()=>enabled}
}

export { createSound };

