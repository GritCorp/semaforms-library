import { orbitDrag } from '../core/orbit.js';
import { createPatterns, validRings, letters } from '../core/patterns.js';
import { ringPitch } from '../core/tuning.js';
import { isSequencer, controlSignal, ringSettings } from '../core/performance.js';
import { createSound } from '../audio/engine.js';
import { sweepOct, partial, headPhase, masterBeat, clockStep, setRingSpeed, resetRingPhase, ringStep, isHit } from './signal-math.js';

function mountSpace(host,params){
const shadow=host.shadowRoot||host.attachShadow({mode:"open"});shadow.innerHTML="<style>\n.root{--ground:#232323;--panel:#444444;--ink:#AAAAAA;--muted:#ABAEA7;--dim:#ABAEA7;--rule:#41433F;--active:#FF6251;--head:#E32400;--focus:#E32400;--shadow:rgba(0,0,0,.2);font:13px/1.45 ui-monospace,SFMono-Regular,Consolas,\"Liberation Mono\",monospace;color:var(--ink);background:var(--ground)}\n.root[data-theme=paper]{--ground:#FFECD5;--panel:#E6E7E2;--ink:#171816;--muted:#696B68;--dim:#696B68;--rule:#C5C6C1;--active:#FF2600;--head:#0061FF;--focus:#0061FF;--shadow:rgba(0,0,0,.08)}\n*{box-sizing:border-box}.body{margin:0}button,input,select{font:inherit;color:inherit}button,select{cursor:pointer}button,select{background:transparent;border:1px solid var(--rule);border-radius:0;padding:7px 10px}button:hover,select:hover{border-color:var(--muted)}button[aria-pressed=true],button.selected{border-color:var(--active);color:var(--active)}button:focus-visible,select:focus-visible,input:focus-visible,canvas:focus-visible{outline:2px solid var(--focus);outline-offset:3px}input[type=range]{width:100%;margin:7px 0 0;accent-color:var(--active);cursor:pointer}button:disabled,input:disabled,select:disabled{opacity:.42;cursor:default}select option{background:var(--panel)}header{display:flex;align-items:center;justify-content:space-between;padding:15px 24px;border-bottom:1px solid var(--rule);gap:16px}.brand{display:flex;align-items:center;gap:12px}.plus{font-size:32px;font-weight:400;line-height:1;color:var(--active)}.brand strong{font-size:19px;letter-spacing:-.8px;font-weight:700}.sub{color:var(--muted);font-size:11px;letter-spacing:.1em;text-transform:uppercase}.top-actions{display:flex;align-items:center;gap:8px}.clock{font-variant-numeric:tabular-nums;color:var(--muted);min-width:76px;text-align:right}.app{display:grid;grid-template-columns:212px minmax(0,1fr) 292px;min-height:calc(100dvh - 65px)}nav{border-right:1px solid var(--rule);padding:24px 12px;display:flex;flex-direction:column;gap:8px}.nav-label{padding:0 12px;font-size:10px;letter-spacing:.14em;color:var(--dim);margin:7px 0 1px}.study{display:flex;text-align:left;flex-direction:column;align-items:flex-start;border-color:transparent;border-left:2px solid transparent;padding:12px;gap:3px;color:var(--muted)}.study code{font-size:10px;line-height:1.3;letter-spacing:.08em;color:var(--dim)}.study span{font-size:13px;font-weight:600}.study.selected{border-color:transparent;border-left-color:var(--active);background:var(--panel);color:var(--ink)}.study.selected code{color:var(--active)}.stage{display:flex;flex-direction:column;min-width:0;min-height:0;padding:22px 24px 14px;gap:14px}.stagehead{display:flex;align-items:end;justify-content:space-between;gap:12px}.stagehead h1{font-size:clamp(22px,2.4vw,36px);line-height:1.04;letter-spacing:-.07em;margin:4px 0 0;font-weight:600}.id{font-size:11px;color:var(--active);letter-spacing:.1em}.depth-label{font-size:11px;color:var(--muted);text-align:right;max-width:170px}.depth-label strong{display:block;color:var(--ink);font-weight:500;line-height:1.3}.viewport{position:relative;flex:1;min-height:360px;isolation:isolate;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);background:var(--ground);overflow:hidden}.viewport canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}.viewport canvas:active{cursor:grabbing}.overlay-top,.overlay-bottom{position:absolute;left:12px;right:12px;pointer-events:none;display:flex;justify-content:space-between;gap:8px;align-items:center;color:var(--muted);font-size:10px;line-height:1.4}.overlay-top{top:12px}.overlay-bottom{bottom:12px}.status{display:inline-flex;gap:7px;align-items:center;letter-spacing:.08em}.status i{width:7px;height:7px;border-radius:50%;background:var(--active)}.status.is-held i{background:var(--head)}.overlay-bottom span:first-child{max-width:65%}.readouts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-bottom:1px solid var(--rule)}.metric{min-width:0;padding:7px 10px 12px 0;display:grid;gap:2px}.metric+.metric{border-left:1px solid var(--rule);padding-left:12px}.metric span{font-size:10px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.metric strong{line-height:1.2;font-size:clamp(13px,1.9vw,21px);font-weight:500;letter-spacing:-.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}.summary{color:var(--muted);font-size:12px;max-width:90ch;margin:0}.controls{border-left:1px solid var(--rule);padding:22px 16px;min-width:0;overflow:auto;max-height:calc(100dvh - 65px)}.group-title{display:flex;align-items:center;justify-content:space-between;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);margin:0 0 12px}.group-title button{font-size:10px;padding:3px 6px;letter-spacing:0;text-transform:none}.control{padding:10px 0;border-top:1px solid var(--rule)}.control:first-child{border-top:none}.control label{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px}.control output{color:var(--active);text-align:right;font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}.control select{margin-top:7px;width:100%}.control button.full{width:100%;margin-top:5px}.separator{height:1px;background:var(--rule);margin:16px 0}.camera-buttons,.transport{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.camera-buttons button,.transport button{padding:6px 3px;font-size:11px}.control-line{display:grid;grid-template-columns:1fr 1fr;gap:5px}.note{font-size:10px;color:var(--muted);margin:8px 0 0}.steps{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}.steps button{width:28px;height:30px;padding:0;position:relative}.steps button[data-on=true]{color:var(--active);border-color:var(--active);background:var(--panel)}.steps button[data-now=true]{box-shadow:inset 0 -3px var(--head);border-color:var(--head)}.legend{font-size:10px;color:var(--muted);display:flex;gap:14px;align-items:center;flex-wrap:wrap}.legend b{display:inline-block;width:11px;height:2px;background:var(--active);vertical-align:middle;margin-right:5px}.legend b.head{background:var(--head)}.legend b.history{background:var(--muted)}.source{margin-top:auto;padding:16px 12px 0;color:var(--dim);font-size:10px;line-height:1.5}.source a{color:var(--muted);text-decoration:none}.source a:hover{text-decoration:underline}\n@media(min-width:950px) and (max-height:650px){header{padding:9px 18px}.app{min-height:calc(100dvh - 51px);grid-template-columns:185px minmax(0,1fr) 264px}nav{padding:10px}.study{padding:7px 10px}.stage{padding:12px 16px;gap:8px}.viewport{min-height:265px}.controls{padding:12px 14px;max-height:calc(100dvh - 51px)}.control{padding:6px 0}.group-title{margin-bottom:5px}.summary{font-size:11px}.source{padding-top:6px}}\n@media(max-width:950px){.app{grid-template-columns:minmax(0,1fr) 270px}nav{grid-column:1/-1;flex-direction:row;align-items:stretch;overflow-x:auto;border-right:none;border-bottom:1px solid var(--rule);padding:8px;gap:4px}.nav-label,.source{display:none}.study{min-width:118px;padding:9px 10px;white-space:nowrap}.controls{max-height:none}.viewport{min-height:420px}.stage{padding:18px 16px}}@media(max-width:620px){header{padding:10px 12px}.brand{gap:7px}.brand strong{font-size:16px}.plus{font-size:24px}.sub{font-size:9px}.top-actions{gap:4px}.clock{display:none}.top-actions button{font-size:11px;padding:6px 7px}.app{display:block}nav{display:flex}.study{min-width:112px}.stage{padding:16px 12px;gap:10px}.stagehead h1{font-size:25px}.depth-label{max-width:120px}.viewport{min-height:390px;height:47vh;flex:auto}.controls{border-top:1px solid var(--rule);border-left:none;padding:17px 14px}.metric strong{font-size:17px}.summary{font-size:11px}.overlay-bottom{font-size:9px}.controls .separator{margin:12px 0}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}\n\n .mini .body{overflow:hidden}.mini header,.mini nav,.mini aside,.mini .stage>*:not(.viewport),.mini .overlay-top,.mini .overlay-bottom{display:none!important}\n .mini .app,.mini main.stage,.mini #viewport{position:absolute!important;inset:0!important;display:block!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;padding:0!important;border:0!important;margin:0!important}\n .embed #theme,.embed nav{display:none!important}\n @media(min-width:951px){.embed .app{grid-template-columns:minmax(0,1fr) 290px}}\n header,.top-actions{flex-wrap:wrap}\n #listen{color:var(--active);border-color:var(--active);min-width:106px}\n #listen[aria-pressed=true]{background:var(--active);color:var(--ground)}\n .soundStrip{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}\n #soundStatus{color:var(--muted)}\n #signalBar{width:48px;height:7px;accent-color:var(--active)}\n #toneTest{padding:6px 9px}\n .mini .soundStrip{display:none}\n @media(max-width:680px){.soundStrip{flex-basis:100%;justify-content:space-between}.top-actions button{padding:7px 8px}}\n #audioMeter{float:right;color:var(--active)}\n #sonicInfo{font-size:12px;margin:6px 0 12px;color:var(--muted)}\n @media(max-width:680px){header{gap:6px}.top-actions{width:100%;justify-content:flex-end}.top-actions #listen{margin-right:auto}.clock{display:none}}\n </style><div class=\"root\"><div class=\"body\">\n<header><a class=\"brand\" aria-label=\"SEMAFORMS+ home\" style=\"text-decoration:none;color:inherit\" href=\"https://zya.is/semaforms/?v=15\"><div class=\"plus\">+</div><div><strong>SEMAFORMS+</strong><div class=\"sub\">3D playground / spatial studies</div></div></a><div class=\"top-actions\"><span class=\"clock\" id=\"clock\">00:00.0</span><button id=\"theme\" aria-label=\"Toggle theme\">Paper</button><div class=\"soundStrip\"><button id=\"toneTest\" title=\"Start sound and play two notes\">Test tone</button><progress id=\"signalBar\" aria-label=\"Audio signal\" max=\"1\" value=\"0\"></progress><span id=\"soundStatus\">Sound off</span></div><button id=\"listen\" aria-pressed=\"false\">Enable sound</button><button id=\"hold\" aria-pressed=\"false\">Hold</button><button id=\"play\" aria-pressed=\"true\">Pause</button></div></header>\n<div class=\"app\">\n<nav id=\"nav\" aria-label=\"Experiments\"></nav>\n<main class=\"stage\">\n  <div class=\"stagehead\"><div><div class=\"id\" id=\"sceneID\"></div><h1 id=\"sceneTitle\"></h1></div><div class=\"depth-label\">Depth encodes<strong id=\"depthMeaning\"></strong></div></div>\n  <div class=\"viewport\" id=\"viewport\"><canvas id=\"canvas\" tabindex=\"0\" aria-label=\"Interactive three-dimensional data plot; drag to orbit, wheel or pinch to zoom, arrow keys to rotate\"></canvas><div class=\"overlay-top\"><span class=\"status\" id=\"status\"><i></i><span>LIVE</span></span><span id=\"cameraStatus\">ORTHOGRAPHIC</span></div><div class=\"overlay-bottom\"><span>Drag / orbit \u00b7 wheel or pinch / zoom \u00b7 shift-drag / pan</span><span id=\"axisHint\"></span></div></div>\n  <div class=\"legend\"><span><b></b>Current / selected</span><span><b class=\"history\"></b>Context / history</span><span><b class=\"head\"></b>Reading position</span></div>\n  <div class=\"readouts\" id=\"readouts\"></div><p class=\"summary\" id=\"description\"></p>\n</main>\n<aside class=\"controls\" aria-label=\"Experiment and camera controls\">\n  <div class=\"control\"><label for=\"loudness\">Volume <output id=\"audioMeter\">40%</output></label><input id=\"loudness\" type=\"range\" min=\"0\" max=\"100\" step=\"1\" value=\"40\"><p id=\"sonicInfo\"></p></div>\n <div class=\"group-title\">Behaviour <button id=\"resetScene\">Reset values</button></div><div id=\"behavior\"></div>\n  <div class=\"separator\"></div><div class=\"group-title\">Camera <button id=\"resetCam\">Reset view</button></div>\n  <div class=\"camera-buttons\"><button data-view=\"iso\">Oblique</button><button data-view=\"front\">Front</button><button data-view=\"top\">Top</button></div>\n  <div class=\"control\"><label for=\"projection\">Projection</label><select id=\"projection\"><option value=\"ortho\">Orthographic</option><option value=\"persp\">Perspective</option></select></div>\n  <div class=\"control\"><label for=\"azimuth\">Azimuth <output id=\"azimuthValue\"></output></label><input id=\"azimuth\" type=\"range\" min=\"-180\" max=\"180\" step=\"1\"></div>\n  <div class=\"control\"><label for=\"elevation\">Elevation <output id=\"elevationValue\"></output></label><input id=\"elevation\" type=\"range\" min=\"-80\" max=\"85\" step=\"1\"></div>\n  <div class=\"control\"><label for=\"zoom\">Zoom <output id=\"zoomValue\"></output></label><input id=\"zoom\" type=\"range\" min=\".55\" max=\"2.3\" step=\".05\"></div>\n  <div class=\"separator\"></div><div class=\"group-title\">Transport</div>\n  <div class=\"transport\"><button id=\"slower\">\u00bd speed</button><button id=\"normal\">1\u00d7 speed</button><button id=\"faster\">2\u00d7 speed</button></div>\n  <div class=\"control\"><button class=\"full\" id=\"restart\">Restart transport</button></div><p class=\"note\">Hold freezes the observed frame, not the clock. Synthetic input. Visual studies only; no audio engine or network dependency.</p>\n</aside>\n</div>\n</div></div>";const root=shadow.querySelector(".root");

'use strict';
const $=id=>shadow.getElementById(id), TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mod=(x,n)=>((x%n)+n)%n, rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI, mix=(a,b,t)=>a+(b-a)*t, fmt=(x,n=1)=>Number(x).toFixed(n), hex=(s)=>s;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=(key,label,min,max,step,unit='',digits=0)=>({key,label,min,max,step,unit,digits});
const S=(key,label,options)=>({key,label,options});
const studies=[
{id:'SIG-04',family:'signal',title:'Persistence',depth:'Elapsed time since capture',axes:'X · sample time / Y · amplitude / Z · age',description:'An impulse leaves a stack of oscilloscope sweeps. Older sweeps retreat and fade according to elapsed seconds, not frame count. Adjust repetition and decay independently to reveal overlapping transients.',defaults:{history:2.6,decay:.85,interval:1.5,freq:23,mode:'repeat'},controls:[R('history','History depth',.4,4,.1,' s',1),R('decay','Trace decay',.12,2,.02,' s',2),R('interval','Impulse interval',.55,4,.05,' s',2),R('freq','Oscillation frequency',8,44,1,' Hz'),S('mode','Excitation',[['repeat','Repeated impulses'],['single','Manual impulse']])]},
{id:'SIG-10',family:'signal',title:'Cycle Stack',depth:'Reference cycle index',axes:'X · cycle phase / Y · amplitude / Z · cycle',description:'Each reference period occupies its own plane. Aligning all sweeps to the same phase exposes deformation, phase drift and harmonic changes across cycles rather than conflating them into one waveform.',defaults:{cycles:12,rate:2.1,drift:19,harm:.39,modulation:.24},controls:[R('cycles','Cycles visible',3,28,1),R('rate','Reference rate',.5,4,.1,' Hz',1),R('drift','Phase drift per cycle',-60,60,1,'°'),R('harm','Third harmonic',0,1,.01,'',2),R('modulation','Amplitude modulation',0,.65,.01,'',2)]},
{id:'SPC-01',family:'spectrum',title:'Spectral Ridge',depth:'Age of spectrum',axes:'X · log frequency / Y · level / Z · age',description:'A logarithmic spectral waterfall. The crest follows a moving fundamental; harmonics share its trajectory. Change history length without changing the present-day spectrum or its frequency calibration.',defaults:{history:5,speed:.23,center:2.7,range:2.0,width:.14,harm:.48},controls:[R('history','History depth',.6,9,.2,' s',1),R('speed','Sweep rate',.05,.8,.01,' Hz',2),R('center','Sweep centre',1,5,.05,' oct',2),R('range','Sweep excursion',0,2.5,.05,' oct',2),R('width','Peak bandwidth',.06,.5,.01,' oct',2),R('harm','Harmonic energy',0,.95,.01,'',2)]},
{id:'SPC-09',family:'spectrum',title:'Partial Trails',depth:'Age of tracked partial',axes:'X · log frequency / Y · level / Z · age',description:'Six resolved partials travel through frequency and level over time. Their histories keep identity independent of where the peaks move. Select one partial to examine its detuning and decay against the rest.',defaults:{history:5,fund:110,drift:120,stretch:4,selected:1},controls:[R('history','History depth',.8,9,.2,' s',1),R('fund','Fundamental',55,220,1,' Hz'),R('drift','Pitch drift',0,300,5,' ct'),R('stretch','Inharmonic stretch',0,12,.1,' %',1),S('selected','Tracked partial',[['1','01 / fundamental'],['2','02'],['3','03'],['4','04'],['5','05'],['6','06']])]},
{id:'SEQ-02',family:'time',title:'Multiple Playheads',depth:'Independent clock lanes',axes:'X · beat / Y · pitch / Z · head identity',description:'Independent reading heads occupy separate depth lanes on a shared beat scale. Each uses its own loop length, speed and direction. Equal-speed 4-beat forward and 3-beat reverse loops realign every 12 beats.',defaults:{bpm:108,lenA:4,lenB:3,speedA:1,speedB:1,dirA:'1',dirB:'-1',edit:'A',duration:.55,patA:[1,0,1,1,0,0,0,0],patB:[1,1,0,0,0,0,0,0]},controls:[R('bpm','Tempo',40,200,1,' BPM'),R('lenA','A / loop length',2,8,1,' beats'),R('speedA','A / rate',.25,2,.25,'×',2),S('dirA','A / direction',[['1','Forward'],['-1','Reverse']]),R('lenB','B / loop length',2,8,1,' beats'),R('speedB','B / rate',.25,2,.25,'×',2),S('dirB','B / direction',[['1','Forward'],['-1','Reverse']]),S('edit','Edit lane',[['A','A / first clock'],['B','B / second clock']]),R('duration','Event duration',.15,.95,.05,' beats',2)]},
{id:'SEQ-03',family:'time',title:'Euclidean Rings',depth:'Rhythmic voice / lane',axes:'Angle · cyclic step / Z · voice',description:'One to sixteen rings share a clock. Each pattern recalls all rings and the sounds of each connected Percussive Matter kit. Angular position is cycle phase; depth separates voices. A shared step pulse exposes coincidences, different cycle lengths and the effect of rotating a pattern.',defaults:{bpm:112,voice:'0',voices:[{steps:16,hits:5,rotation:0},{steps:12,hits:5,rotation:2},{steps:9,hits:4,rotation:1}]},controls:[R('bpm','Tempo',40,200,1,' BPM'),S('voice','Edit voice',[['0','A / near'],['1','B / middle'],['2','C / far']]),R('steps','Steps',1,32,1),R('hits','Pulses',0,32,1),R('rotation','Rotation',0,31,1)]}
];
const sketches=[
/* SK-01 */ ['Signature','Harmonics',2,16,7,'Excursion',65,'Lift a voice contour away from five reference rings.'],
/* SK-02 */ ['Interference','Detuning',0,100,62,'Density',72,'Scatter grains around a stable tuning reference.'],
/* SK-03 */ ['Spectral Ridge · slices','Frequency',0,100,52,'History',75,'Follow the blue leading edge through translucent spectra.'],
/* SK-04 */ ['Persistence · loops','Ratio',1,9,4,'Decay',70,'Stack successive phase portraits along the time axis.'],
/* SK-05 */ ['Pulse Cylinder','Pulses',1,16,7,'Steps',19,'Read five revolutions of a Euclidean rhythm.'],
/* SK-06 */ ['Six Voices','Detuning',0,100,36,'Separation',65,'Separate six contours and watch their phases drift.'],
/* SK-07 */ ['Spatial Score','Density',0,100,52,'Pitch range',75,'Scan six lanes of notes with a moving reading plane.'],
/* SK-08 */ ['Phase Lattice','Frequency',1,12,5,'Amplitude',70,'Cross two oscillations on a field of points.']
];
sketches.forEach(([title,k,l,h,a,k2,b,description],i)=>studies.push({id:'SK-0'+(i+1),family:'Sketches',title,description,depth:k2,axes:k+' / '+k2,defaults:{a,b,depth:100},controls:[R('a',k,l,h,1),R('b',k2,i===4?4:0,i===4?32:100,1),R('depth','Depth',0,150,1,'%')]}));
function sketch(p,t){
const n=idx-6,{sin,cos,exp,abs,floor}=Math,C=themeColors,A=C.active,H=C.head,I=C.ink,M=C.muted,a=p.a,b=p.b/100,d=p.depth/100;
const xyz=(x,y,z)=>[x*1.95,y*1.95+.12,z*1.95*d],polar=(q,r,z)=>xyz(r*cos(q),z,r*sin(q)),loop=(f,c,w=1,o=1)=>path(Array.from({length:161},(_,i)=>f(i*TAU/160)),c,w,o),noise=i=>mod(sin(i*127.1+311.7)*43758.54,1);
if(n===0){
 for(let j=-2;j<=2;j++)loop(q=>polar(q,.88+j*.045,j*.1),M,.7,.5);
 let f=q=>polar(q,.57+.12*b*sin(a*q+t),.44*b*sin(a*q-t));
 loop(f,A,2);point(f(t*.5),H,4);point(xyz(0,0,0),A,10);
}else if(n===1){
 loop(q=>polar(q,.77,0),A,1.3);
 for(let i=0;i<200+1600*b;i++){
 let q=noise(i)*TAU+t*.12,k=a*.01*(.05+.95*((1+cos(q-.38*t))/2)**1.5),z=k*(sin(7*q+2*t+noise(i+8100))*.65+(noise(i+3100)-.5)*.49)*(.27+noise(i+5500));
 point(polar(q,.77+k*(noise(i+2400)-.5)*.25,z),abs(z)>.55?H:I,1,.65)}
}else if(n===2){
 let N=5+Math.round(b*18);
 for(let j=N-1;j>=0;j--){
 let z=.72-1.44*j/(N-1),u=t-j*.17,c=(a/100-.5)*1.3+.16*sin(.7*u),v=[xyz(-1,-.38,z)];
 for(let i=0;i<=150;i++){let x=i/75-1;v.push(xyz(x,.61*exp(-(((x-c)/.17)**2))+.21*exp(-(((x-c+.37)/.08)**2))+.036*sin(45*x+3*u)+.022*cos(103*x-u)-.21,z))}
 v.push(xyz(1,-.38,z));path(v,j?M:A,.9,j?.1:.34,j?M:A,true);path(v.slice(1,-1),j?M:A,j?.7:2,.9);
 if(!j)line(xyz(c,-.45,z),xyz(c,.64,z),H,1.3)}
}else if(n===3){
 for(let j=floor(6+b*24);j>=0;j--){let u=t-j*.085;let f=q=>xyz(.74*sin(q*2+u*.44),.64*sin(q*a+u*.81),.55-j*.039+.22*cos(q*3+u));loop(f,j?I:A,j?.8:2,j?.4/(1+j*.1):1);if(!j)point(f(t*.7),H,4)}
}else if(n===4){
 let N=p.b,m=Math.min(a,N),head=floor(mod(t*.32,1)*N);
 for(let j=0;j<5;j++){let y=.58-j*.29;loop(q=>polar(q,.74,y),M,.7,.55);
 for(let i=0;i<N;i++){let q=i*TAU/N,hit=i*m%N<m,v=polar(q,.74,y);if(j)line(v,polar(q,.74,y+.29),M,.5,.3);point(v,i===head?H:hit?A:M,hit?4:1.6,1-j*.13)}}
}else if(n===5){
 for(let j=0;j<6;j++){let f=q=>polar(q,.65+.12*sin(q*(3+j)+t*(1+a*j*.0037)+j*.17)+.055*cos(q*2-t),(j-2.5)*b*.28+.11*sin(q*3+t+j*.39));loop(f,j===2?A:I,j===2?2:1,j===2?1:.6);point(f(t*.4+j),j===2?H:A,3)}
}else if(n===6){
 let xh=mod(t*.33,2)-1;
 for(let j=0;j<6;j++){let z=(j-2.5)*.25;line(xyz(-1,-.32,z),xyz(1,-.32,z),M,1,.6);
 for(let i=0;i<16;i++){let k=j*100+i;if(noise(k+.3)>.12+a*.0075)continue;let x=i/8-1,l=Math.min(1-x,.045+noise(k+23)*.19),y=floor(noise(k+31)*9)*.088*b-.25;
 line(xyz(x,-.32,z),xyz(x,y,z),M,.6,.4);line(xyz(x,y,z),xyz(x+l,y,z),xh>=x&&xh<=x+l?H:j===2?A:I,3)}}
 path([xyz(xh,-.4,-.69),xyz(xh,.64,-.69),xyz(xh,.64,.69),xyz(xh,-.4,.69)],H,1,.25,H,true)
}else{
 for(let j=0;j<=26;j++){let z=j/26*1.36-.68,v=[];for(let i=0;i<=26;i++){let x=i/26*1.6-.8,h=b*.31*(sin(a*x*1.7+t*1.8)+cos(a*z*1.9-t*1.3)),u=xyz(x,h,z);v.push(u);point(u,h>.38?H:h>0?A:I,1.5+abs(h)*2,.9)}path(v,M,.55,.42)}
}
metrics(current().controls.map(c=>[c.label,display(c,p[c.key])]))
}

const clone=x=>JSON.parse(JSON.stringify(x));
studies.forEach(s=>s.p=clone(s.defaults));
let idx=0, theme='night', playing=true, held=false, holdTime=0, time=0, historyTime=0, rate=1, last=performance.now(), impulses=[0], themeColors={}, running=true;
const canvas=$('canvas'), ctx=canvas.getContext('2d',{alpha:true}), viewport=$('viewport');let W=0,H=0,dpr=1;
const camera={yaw:-29,pitch:24,zoom:1,projection:'persp',panX:0,panY:0};
const baseView=()=>({yaw:idx===5?-26:-29,pitch:idx===5?18:24,zoom:1,projection:'persp',panX:0,panY:0});
function readTheme(){const cs=getComputedStyle(root);for(const n of ['ground','ink','muted','dim','rule','active','head'])themeColors[n]=cs.getPropertyValue('--'+n).trim();}
function resize(){const r=query.has('thumb')?{width:126,height:70}:{width:viewport.clientWidth,height:viewport.clientHeight};W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=query.has('thumb')?2:Math.min(devicePixelRatio||1,2);if(canvas.width===Math.round(W*dpr)&&canvas.height===Math.round(H*dpr))return;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
const monitor=new ResizeObserver(resize);monitor.observe(viewport);
function current(){return studies[idx]}
function val(c){const p=current().p;return idx===5&&['steps','hits','rotation'].includes(c.key)?p.voices[+p.voice][c.key]:p[c.key]}
function setVal(c,v){const p=current().p;
if(idx===4&&['bpm','speedA','speedB','dirA','dirB','lenA','lenB'].includes(c.key)){
 const a=headPhase(p,'A',time),b=headPhase(p,'B',time),master=masterBeat(p,time);p[c.key]=v;
 p.offsetA=mod(a,p.lenA)-time*p.bpm/60*p.speedA*Number(p.dirA);
 p.offsetB=mod(b,p.lenB)-time*p.bpm/60*p.speedB*Number(p.dirB);
 p.masterOffset=master-time*p.bpm/60;return;
}
if(idx===5&&c.key==='bpm'){const n=clockStep(p,time);p.bpm=v;p.stepOffset=n-time*p.bpm/60*4;return}
if(idx===1&&c.key==='rate'){const n=time*p.rate+(p.cycleOffset||0);p.rate=v;p.cycleOffset=n-time*p.rate;return}
if(idx===5&&['steps','hits','rotation'].includes(c.key)){let a=p.voices[+p.voice];a[c.key]=v;a.hits=Math.min(a.hits,a.steps);a.rotation=mod(a.rotation,a.steps)}else p[c.key]=v;}
function display(c,v){return fmt(v,c.digits||0)+(c.unit||'')}
function updateControls(){for(const c of current().controls){const el=$('param-'+c.key);if(!el)continue;const v=val(c);if(idx===5&&c.key==='hits')el.max=val({key:'steps'});if(idx===5&&c.key==='rotation')el.max=val({key:'steps'})-1;el.value=v;if(!c.options)$('value-'+c.key).textContent=display(c,v);el.disabled=held}if(idx===0){$('excite').disabled=held;$('param-interval').disabled=held||current().p.mode==='single'}if(idx===4)renderSteps();}
function buildControls(){const b=$('behavior');b.innerHTML='';for(const c of current().controls){const wrap=document.createElement('div');wrap.className='control';const lab=document.createElement('label');lab.htmlFor='param-'+c.key;lab.textContent=c.label;wrap.append(lab);let el;if(c.options){el=document.createElement('select');for(const [v,t] of c.options){const o=document.createElement('option');o.value=v;o.textContent=t;el.append(o)}}else{el=document.createElement('input');el.type='range';el.min=c.min;el.max=c.max;el.step=c.step;const out=document.createElement('output');out.id='value-'+c.key;lab.append(out)}el.id='param-'+c.key;el.addEventListener('input',()=>{setVal(c,c.options?el.value:Number(el.value));updateControls()});wrap.append(el);b.append(wrap)}if(idx===0){const box=document.createElement('div');box.className='control';box.innerHTML='<button class="full" id="excite">Send impulse</button>';b.append(box);$('excite').onclick=()=>{impulses.push(time);impulses=impulses.filter(v=>v>time-15)}}if(idx===4){const box=document.createElement('div');box.className='control';box.innerHTML='<label>Event onsets</label><div class="steps" id="steps"></div><p class="note">Toggle a beat to add or remove an onset.</p>';b.append(box)}updateControls()}
function renderSteps(){const box=$('steps');if(!box)return;const p=current().p,k=p.edit,n=p['len'+k],pat=p['pat'+k];if(box.dataset.key!==k+n){box.replaceChildren();box.dataset.key=k+n;for(let i=0;i<n;i++){const btn=document.createElement('button');btn.textContent=i+1;btn.dataset.beat=i;btn.onclick=()=>{if(!held){pat[i]=1-pat[i];renderSteps()}};box.append(btn)}}[...box.children].forEach((btn,i)=>{btn.dataset.on=!!pat[i];btn.setAttribute('aria-pressed',!!pat[i]);btn.setAttribute('aria-label','Lane '+k+' beat '+(i+1));btn.disabled=held;btn.dataset.now=Math.floor(headPhase(p,k,held?holdTime:time))===i})}
function navigate(i){idx=i;const s=current();held=false;shadow.querySelectorAll('.study').forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-current',i===j?'true':'false')});$('sceneID').textContent=s.id+' / '+s.family.toUpperCase();$('sceneTitle').textContent=s.title;$('depthMeaning').textContent=s.depth;$('axisHint').textContent=s.axes;$('description').textContent=s.description;orbit.stop();Object.assign(camera,baseView());buildControls();syncCam();syncTransport();canvas.setAttribute('aria-label',s.title+'; '+s.axes+'; drag to orbit, wheel or pinch to zoom, arrow keys to rotate.')}
let oldFamily='';studies.forEach((s,i)=>{if(s.family!==oldFamily){const h=document.createElement('div');h.className='nav-label';h.textContent=s.family.toUpperCase();$('nav').append(h);oldFamily=s.family}const b=document.createElement('button');b.className='study';b.innerHTML='<code>'+s.id+'</code><span>'+s.title+'</span>';b.onclick=()=>navigate(i);$('nav').append(b)});const source=document.createElement('div');source.className='source';source.innerHTML='R04.1 / design studies<br><a href="https://github.com/GritCorp/semaforms-library" target="_blank" rel="noopener">Public library ↗</a>'; $('nav').append(source);
function syncTransport(){$('play').textContent=playing?'Pause':'Play';$('play').setAttribute('aria-pressed',playing);$('hold').textContent=held?'Release':'Hold';$('hold').setAttribute('aria-pressed',held);$('status').classList.toggle('is-held',held);$('status').lastElementChild.textContent=held?'HELD':playing?'LIVE':'PAUSED';[['slower',.5],['normal',1],['faster',2]].forEach(([id,v])=>$(id).setAttribute('aria-pressed',rate===v));$('resetScene').disabled=held}
$('play').onclick=()=>{playing=!playing;syncTransport()};
$('hold').onclick=()=>{if(!held)holdTime=time;held=!held;syncTransport();updateControls()};
$('restart').onclick=()=>{if(idx===5){resetRingPhase(current().p);pitchClocks=[{},{},{}]}time=0;holdTime=0;held=false;impulses=[0];for(const s of studies){for(const k of ['offsetA','offsetB','masterOffset','stepOffset','cycleOffset'])delete s.p[k]}syncTransport();updateControls()};
for(const [id,v] of [['slower',.5],['normal',1],['faster',2]])$(id).onclick=()=>{rate=v;syncTransport()};
$('resetScene').onclick=()=>{current().p=clone(current().defaults);buildControls()};
$('theme').onclick=()=>{theme=theme==='night'?'paper':'night';root.dataset.theme=theme;$('theme').textContent=theme==='night'?'Paper':'Night';readTheme()};
function syncCam(){camera.yaw=mod(camera.yaw+180,360)-180;camera.pitch=clamp(camera.pitch,-80,85);camera.zoom=clamp(camera.zoom,.55,2.3);for(const [id,key,suf] of [['azimuth','yaw','°'],['elevation','pitch','°'],['zoom','zoom','×']]){$(id).value=camera[key];$(id+'Value').textContent=fmt(camera[key],id==='zoom'?2:0)+suf}$('projection').value=camera.projection;$('cameraStatus').textContent=camera.projection==='ortho'?'ORTHOGRAPHIC':'PERSPECTIVE';shadow.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view==='front'?Math.abs(camera.yaw)<1&&Math.abs(camera.pitch)<1:b.dataset.view==='top'?camera.pitch>83:Math.abs(camera.yaw-baseView().yaw)<1&&Math.abs(camera.pitch-baseView().pitch)<1))}
for(const [id,k] of [['azimuth','yaw'],['elevation','pitch'],['zoom','zoom']])$(id).oninput=e=>{orbit.stop();camera[k]=Number(e.target.value);syncCam()};$('projection').onchange=e=>{camera.projection=e.target.value;syncCam()};$('resetCam').onclick=()=>{orbit.stop();Object.assign(camera,baseView());syncCam()};shadow.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{orbit.stop();let view=b.dataset.view;Object.assign(camera,{yaw:view==='iso'?baseView().yaw:0,pitch:view==='iso'?baseView().pitch:view==='top'?85:0,panX:0,panY:0});syncCam()});
const orbit=orbitDrag(canvas,camera,{pan:true,sync:syncCam,finish:()=>host.saveCamera?.()})
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{if(mini)return;e.preventDefault();camera.zoom*=Math.exp(-e.deltaY*.0012);syncCam()},{passive:false});
canvas.addEventListener('keydown',e=>{const dir={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];if(dir){orbit.stop();e.preventDefault();if(e.shiftKey){camera.panX+=dir[0]*2;camera.panY-=dir[1]*2}else{camera.yaw+=dir[0];camera.pitch+=dir[1]}syncCam()}else if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();camera.zoom*=e.key==='-'?.9:1.1;syncCam()}});
/* A dependency-free 3D vector renderer. Every drawing primitive is in world
   coordinates; orbit and projection are applied only in project(). */
let primitives=[], labels=[], transform=null;
function setupProjection(){
  const y=rad(camera.yaw),p=rad(camera.pitch),cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p);
  transform={right:[cy,0,-sy],up:[-sy*sp,cp,-cy*sp],eye:[sy*cp,sp,cy*cp],scale:Math.min(W/6.05,H/4.05)*camera.zoom};
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function project(v){const c=[v[0],v[1]-.12,v[2]],z=dot(c,transform.eye),s=transform.scale*(camera.projection==='persp'?7.5/Math.max(1.7,7.5-z):1);return [W/2+camera.panX+dot(c,transform.right)*s,H/2+camera.panY-dot(c,transform.up)*s,z,s]}
function path(points,col,width=1,opacity=1,fill=null,close=false,dash=null,layer=0){if(points.length<2)return;host.geometry?.push([close?[...points,points[0]]:points,col,opacity,0]);const pp=points.map(project);primitives.push({kind:'path',pp,z:pp.reduce((s,p)=>s+p[2],0)/pp.length+layer*100,col,width,opacity,fill,close,dash})}
function line(a,b,col,w=1,o=1,dash=null,layer=0){path([a,b],col,w,o,null,false,dash,layer)}
function point(v,col,r=3,opacity=1,shape='circle',outline=false,layer=0){host.geometry?.push([[v],col,opacity,r]);const pp=project(v);primitives.push({kind:'point',pp,z:pp[2]+layer*100,col,r,opacity,shape,outline})}
function label(v,txt,col=themeColors.muted,align='center',dx=0,dy=0){const p=project(v);if(!mini)labels.push({p,txt,col,align,dx,dy})}
function drawAll(){primitives.sort((a,b)=>a.z-b.z);ctx.lineJoin='round';ctx.lineCap='round';for(const p of primitives){ctx.globalAlpha=p.opacity;ctx.strokeStyle=p.col;ctx.fillStyle=p.fill||p.col;ctx.lineWidth=p.width||1;ctx.beginPath();if(p.kind==='path'){ctx.setLineDash(p.dash||[]);ctx.moveTo(p.pp[0][0],p.pp[0][1]);for(let i=1;i<p.pp.length;i++)ctx.lineTo(p.pp[i][0],p.pp[i][1]);if(p.close)ctx.closePath();if(p.fill)ctx.fill();if(p.width>0)ctx.stroke()}else{ctx.setLineDash([]);let [x,y]=p.pp,r=clamp(p.r*(camera.projection==='persp'?p.pp[3]/transform.scale:1),1.5,12);if(p.shape==='square')ctx.rect(x-r,y-r,2*r,2*r);else if(p.shape==='diamond'){ctx.moveTo(x,y-r*1.35);ctx.lineTo(x+r*1.1,y);ctx.lineTo(x,y+r*1.35);ctx.lineTo(x-r*1.1,y);ctx.closePath()}else if(p.shape==='triangle'){ctx.moveTo(x,y+r);ctx.lineTo(x+r,y-r);ctx.lineTo(x-r,y-r);ctx.closePath()}else if(p.shape==='plus'){ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r)}else ctx.arc(x,y,r,0,TAU);ctx.lineWidth=p.outline?1.5:1.6;if(p.outline||p.shape==='plus')ctx.stroke();else ctx.fill()}}ctx.globalAlpha=1;ctx.setLineDash([]);ctx.font=(W<480?'10':'11')+'px ui-monospace, SFMono-Regular, Menlo, monospace';ctx.textBaseline='middle';for(const l of labels){if(l.p[0]<8||l.p[1]<8||l.p[0]>W-8||l.p[1]>H-8)continue;ctx.textAlign=l.align;ctx.strokeStyle=themeColors.ground;ctx.lineWidth=3.5;ctx.strokeText(l.txt,l.p[0]+l.dx,l.p[1]+l.dy);ctx.fillStyle=l.col;ctx.fillText(l.txt,l.p[0]+l.dx,l.p[1]+l.dy)}}
const X=2.28,Z=1.36,Y=-.86, xnorm=v=>mix(-X,X,v), zAge=f=>mix(Z,-Z,f), levelY=v=>Y+v*1.98;
function grid(opts={}){
  const {xb=4,zb=4,yb=4,xlabels=[],zlabels=[],ylabels=[],xname='',zname='',yname='',top=1.12}=opts,C=themeColors;
  // Floor grid establishes a shared reading geometry; axis labels remain attached to data.
  for(let i=0;i<=xb;i++){let x=xnorm(i/xb);line([x,Y,-Z],[x,Y,Z],C.rule,1,i===0||i===xb?.85:.55,null,-2)}
  for(let i=0;i<=zb;i++){let z=zAge(i/zb);line([-X,Y,z],[X,Y,z],C.rule,1,i===0?.95:.48,null,-2)}
  line([-X,Y,Z],[-X,top,Z],C.muted,1,.6,null,-1);
  line([-X,Y,Z],[X,Y,Z],C.muted,1,.65,null,-1);
  line([X,Y,Z],[X,Y,-Z],C.muted,1,.6,null,-1);
  for(let i=0;i<=yb;i++){const y=mix(Y,top,i/yb);line([-X-.045,y,Z],[-X+.045,y,Z],C.muted,1,.7);if(ylabels[i]!=null)label([-X-.12,y,Z],ylabels[i],C.muted,'right')}
  xlabels.forEach((v,i)=>{if(v!==null)label([xnorm(i/(xlabels.length-1)),Y-.13,Z],v,C.muted,'center',0,2)});
  zlabels.forEach((v,i)=>{if(v!==null)label([X+.09,Y,zAge(i/(zlabels.length-1))],v,C.muted,'left',3,4)});
  if(xname)label([0,Y-.32,Z],xname,C.dim);
  if(zname)label([X+.2,Y,-Z],zname,C.dim,'left',4,-12);
  if(yname)label([-X,top+.19,Z],yname,C.dim,'right',0,0);
}
function metrics(values){const el=$('readouts');if(el.children.length!==values.length){el.innerHTML=values.map(()=>'<div class="metric"><span></span><strong></strong></div>').join('')}values.forEach(([n,v],i)=>{const a=el.children[i];a.children[0].textContent=n;a.children[1].textContent=v})}
function impulseSignal(t,p){let dt=Infinity;if(p.mode==='repeat')dt=mod(t,p.interval);for(const impulse of impulses)if(t>=impulse)dt=Math.min(dt,t-impulse);return dt>.27?0:Math.exp(-dt*17)*Math.sin(TAU*p.freq*dt)}
function persistence(p,t){
 const C=themeColors,N=reduced?15:36,sweep=.32;
 grid({xb:4,zb:4,yb:4,xlabels:['−320','−240','−160','−80','0'],zlabels:['now',null,fmt(p.history/2,1)+'s',null,fmt(p.history,1)+'s'],ylabels:['−1',null,'0',null,'+1'],xname:'sample time / ms',yname:'amplitude',zname:'age'});
 let peak=0;for(let j=N-1;j>=0;j--){const a=j/(N-1)*p.history,z=zAge(a/p.history),fade=Math.exp(-a/p.decay),pts=[];for(let i=0;i<=110;i++){let x=i/110,v=impulseSignal(t-a+(x-1)*sweep,p);if(j===0)peak=Math.max(peak,Math.abs(v));pts.push([xnorm(x),.13+v*.93,z])}path(pts,j===0?C.active:C.active,j===0?2.1:1, j===0?1:Math.max(.018,fade*.72),null,false,null,j===0?1:0)}
 line([-X,.13,Z],[X,.13,Z],C.muted,1,.35,[3,4],-1);line([X,Y,Z],[X,1.12,Z],C.head,1.1,.9,null,1);point([X,impulseSignal(t,p)*.93+.13,Z],C.head,3,1,'triangle',false,2);
 metrics([['CURRENT PEAK',fmt(peak,2)],['DECAY τ',fmt(p.decay,2)+' s'],['HISTORY',fmt(p.history,1)+' s']]);
}
function cycleShape(ph,cycle,p){const offset=rad(p.drift)*cycle,amp=1-p.modulation*.5*(1+Math.sin(cycle*.61));return amp*(Math.sin(ph*TAU+offset)+p.harm*Math.sin(ph*TAU*3-offset*.55))/(1+p.harm)}
function cycleStack(p,t){
 const C=themeColors,cy=t*p.rate+(p.cycleOffset||0),whole=Math.floor(cy),phase=mod(cy,1),N=p.cycles;
 grid({xb:4,zb:4,yb:4,xlabels:['0°','90°','180°','270°','360°'],zlabels:['now',null,'−'+Math.round((N-1)/2),null,'−'+(N-1)],ylabels:['−1',null,'0',null,'+1'],xname:'reference phase',zname:'cycle',yname:'amplitude'});
 for(let j=N-1;j>=0;j--){const z=zAge(j/(N-1)),pts=[],end=j===0?phase:1;for(let i=0;i<=88;i++){let x=i/88*end;pts.push([xnorm(x),.13+cycleShape(x,whole-j,p)*.96,z])}if(j===0){const full=[];for(let i=0;i<=88;i++){let x=i/88;full.push([xnorm(x),.13+cycleShape(x,whole,p)*.96,z])}path(full,C.muted,1,.24,null,false,[3,4]);}path(pts,j===0?C.active:C.muted,j===0?2.2:1.1,j===0?1:mix(.60,.14,j/(N-1)),null,false,null,j===0?1:0)}
 const x=xnorm(phase),v=.13+cycleShape(phase,whole,p)*.96;line([x,Y,Z],[x,1.14,Z],C.head,1.1,.85,null,1);point([x,v,Z],C.head,4,1,'triangle',false,2);
 metrics([['PHASE',fmt(phase*360,0)+'°'],['CYCLE',String(whole)],['VISIBLE TIME',fmt(N/p.rate,1)+' s']]);
}
const MAXOCT=6, freqAt=o=>55*2**o, freqX=f=>xnorm(clamp(Math.log2(f/55)/MAXOCT,0,1)), spectraLabels=['55','110','220','440','880','1.76k','3.52k'];
function specGrid(history){grid({xb:6,zb:4,yb:3,xlabels:spectraLabels,zlabels:['now',null,fmt(history/2,1)+'s',null,fmt(history,1)+'s'],ylabels:['−72','−48','−24','0'],xname:'frequency / Hz (log)',yname:'dB',zname:'age'})}
function spectrum(p,t,f){const c=sweepOct(p,t),o=Math.log2(f/55),g=(a,w)=>Math.exp(-.5*((o-a)/w)**2);let v=g(c,p.width);for(let n=2;n<=4;n++)v=Math.max(v,p.harm/Math.sqrt(n-1)*g(c+Math.log2(n),p.width*.75));return clamp(v,0,1)}
// These views use the actual worklet partial identities and post-gain FFT history
// when spectral playback is active. The original silent studies remain unchanged.
function spectralRows(view,history,N){
 const frames=view.frames,last=frames.at(-1),rows=[];
 for(let j=0,k=frames.length-1;j<N;j++){
  const age=j/(N-1)*history,at=last.time-age;
  while(k>0&&frames[k].time>at)k--;
  rows.push(at<frames[0].time-.055?null:frames[k])
 }return rows
}
function actualRidge(p,view){
 const C=themeColors,N=reduced?16:31,rows=spectralRows(view,p.history,N);
 specGrid(p.history);
 for(let j=N-1;j>=0;j--){
  const row=rows[j];if(!row)continue;
  const pts=row.bins.map((amp,i)=>[xnorm(i/(row.bins.length-1)),levelY(amp),zAge(j/(N-1))]);
  path(pts,j===0?C.active:C.muted,j===0?2:1,j===0?1:mix(.68,.21,j/(N-1)),null,false,null,j===0?1:0)
 }
 const bins=rows[0].bins,b=bins.indexOf(Math.max(...bins)),f=freqAt(b/(bins.length-1)*MAXOCT),q=[freqX(f),levelY(bins[b]),Z];
 line([q[0],Y,Z],q,C.head,1.1,.8,[3,3],1);point(q,C.head,4,1,'diamond',false,2);
 metrics([['LIVE CREST',fmt(f,0)+' Hz'],['ACTIVE PARTIALS',String(view.status.partials)],['HISTORY',fmt(p.history,1)+' s']]);
}
function actualTrails(p,view){
 const C=themeColors,N=reduced?24:60,sel=+p.selected,rows=spectralRows(view,p.history,N),current=rows[0].peaks.filter(a=>a[1]>=55&&a[1]<=3520).sort((a,b)=>b[2]-a[2]);
 specGrid(p.history);
 const previous=view.trailIDs??[],live=new Set(current.map(x=>x[0])),ids=Array.from({length:6},(_,i)=>live.has(previous[i])?previous[i]:null);
 for(let i=0;i<ids.length;i++)if(ids[i]===null)ids[i]=current.find(x=>!ids.includes(x[0]))?.[0]??null;
 view.trailIDs=ids;
 const level=a=>clamp((20*Math.log10(Math.max(a,1e-8))+72)/72,0,1);
 for(let i=0;i<ids.length;i++){
  const id=ids[i];if(id==null)continue;const selected=i+1===sel,col=selected?C.active:C.muted;
  let older=null;
  for(let j=N-1;j>=0;j--){
   const hit=rows[j]?.peaks.find(a=>a[0]===id);if(!hit){older=null;continue}
   const pt=[freqX(hit[1]),levelY(level(hit[2])),zAge(j/(N-1))];
   if(older)line(older,pt,col,selected?2:1.15,mix(selected?.95:.65,.075,j/(N-1)));
   older=pt;if(j===0){point(pt,selected?C.head:col,selected?5:3,1,'circle',!selected,1);label(pt,String(i+1).padStart(2,'0'),col,'center',0,-13)}
  }
 }
 const v=current.find(x=>x[0]===ids[sel-1]);
 metrics([['PARTIAL '+String(sel).padStart(2,'0'),v?fmt(v[1],1)+' Hz':'—'],['TRACK ID',v?String(v[0]):'—'],['LEVEL',v?fmt(20*Math.log10(v[2]),1)+' dB':'—']]);
}
function spectralRidge(p,t){
 if(host.spectralView?.frames.length)return actualRidge(p,host.spectralView);
 const C=themeColors,N=reduced?16:31;
 specGrid(p.history);
 const rows=[],ridge=[];for(let j=0;j<N;j++){const age=j/(N-1)*p.history,z=zAge(j/(N-1)),ts=t-age,pts=[];for(let i=0;i<=114;i++){let o=i/114*MAXOCT,f=freqAt(o);pts.push([freqX(f),levelY(spectrum(p,ts,f)),z])}rows.push(pts);ridge.push([freqX(freqAt(sweepOct(p,ts))),levelY(1),z])}
 // A shallow translucent surface connects spectral bins in adjacent time slices.
 for(let j=N-2;j>=0;j--){const a=rows[j],b=rows[j+1];for(let i=0;i<a.length-2;i+=3){if(a[i][1]<Y+.04&&a[i+3][1]<Y+.04&&b[i][1]<Y+.04&&b[i+3][1]<Y+.04)continue;path([a[i],a[i+3],b[i+3],b[i]],C.active,0,mix(.07,.018,j/(N-1)),C.active,true)}}
 for(let j=N-1;j>=0;j--)path(rows[j],j===0?C.active:C.muted,j===0?2.0:1,j===0?1:mix(.68,.21,j/(N-1)),null,false,null,j===0?1:0);
 for(let j=N-2;j>=0;j--)line(ridge[j],ridge[j+1],C.active,1.8,mix(.9,.26,j/(N-1)));
 const f=freqAt(sweepOct(p,t)),q=[freqX(f),levelY(1),Z];line([q[0],Y,Z],q,C.head,1.1,.8,[3,3],1);point(q,C.head,4,1,'diamond',false,2);label(q,fmt(f,0)+' Hz',C.head,'center',0,-14);
 metrics([['CREST',fmt(f,0)+' Hz'],['BANDWIDTH',fmt(p.width,2)+' oct'],['HISTORY',fmt(p.history,1)+' s']]);
}
function partialTrails(p,t){
 if(host.spectralView?.frames.length)return actualTrails(p,host.spectralView);
 const C=themeColors,N=reduced?24:60,sel=+p.selected;specGrid(p.history);
 const shapes=['circle','square','diamond','triangle','plus','circle'];
 for(let n=1;n<=6;n++){const selected=n===sel,col=selected?C.active:C.muted;const pts=[];for(let j=0;j<N;j++){const age=j/(N-1)*p.history,s=partial(p,n,t-age);pts.push([freqX(s.f),levelY(s.amp),zAge(j/(N-1))])}for(let j=N-2;j>=0;j--)line(pts[j],pts[j+1],col,selected?2:1.15,mix(selected?.95:.65,.075,j/(N-1)));line([pts[0][0],Y,Z],pts[0],col,1,selected?.55:.24,[3,4]);point(pts[0],col,selected?4.8:3.3,1,shapes[n-1],!selected,1);label(pts[0],String(n).padStart(2,'0'),col,'center',0,-13);if(selected){point(pts[0],C.head,8,1,'circle',true,2)}}
 const v=partial(p,sel,t);metrics([['PARTIAL '+String(sel).padStart(2,'0'),fmt(v.f,1)+' Hz'],['PITCH DRIFT',(v.cents>=0?'+':'')+fmt(v.cents,0)+' ct'],['LEVEL',fmt(-72+v.amp*72,1)+' dB']]);
}
function multiHeads(p,t){
 const C=themeColors,max=Math.max(p.lenA,p.lenB),lanes=[['A',Z,'square'],['B',-Z,'diamond']],beat=masterBeat(p,t);const Xb=b=>xnorm(b/max);
 for(let i=0;i<=max;i++){const x=Xb(i);line([x,Y,-Z],[x,Y,Z],C.rule,i===0?1.3:1,.7,null,-2);label([x,Y-.15,Z],String(i),C.muted)}
 line([-X,Y,-Z],[-X,Y,Z],C.muted,1,.8,null,-1);line([-X,Y,Z],[-X,1.06,Z],C.muted,1,.7,null,-1);label([-X,1.18,Z],'pitch',C.dim,'right');label([0,Y-.34,Z],'beat',C.dim);
 for(const [k,z,shape] of lanes){const len=p['len'+k],ph=headPhase(p,k,t),pat=p['pat'+k],selected=p.edit===k,col=selected?C.active:C.ink,sgn=Number(p['dir'+k]);
  const laneTop=1.04;line([-X,Y,z],[Xb(len),Y,z],col,1.3,.65,null,-1);line([Xb(len),Y,z],[Xb(len),laneTop,z],col,1,.45,[4,3]);for(let i=0;i<=len;i++)line([Xb(i),Y,z],[Xb(i),Y+.09,z],C.muted,1,.8);
  label([-X-.13,Y,z],k+' / '+(sgn>0?'→':'←'),col,'right');label([Xb(len),laneTop+.10,z],len+' beats',col,'center');
  for(let i=0;i<len;i++){if(!pat[i])continue;const pitch=((i*3+(k==='B'?2:0))%7),y=Y+.22+pitch*.23,ex=Xb(Math.min(i+p.duration,len)),x=Xb(i),active=ph>=i&&ph<Math.min(i+p.duration,len);line([x,Y,z],[x,y,z],col,1,.28,[3,3]);line([x,y,z],[ex,y,z],active?C.head:col,active?3.5:2.6,.95);point([x,y,z],col,4,1,shape,false,1);point([ex,y,z],active?C.head:col,2.4,1,'circle',true,1)}
  const hx=Xb(ph);line([hx,Y-.02,z],[hx,laneTop,z],C.head,1.6,1,null,1);point([hx,laneTop,z],C.head,5,1,'triangle',false,2);label([hx,laneTop+.20,z],k+' / '+fmt(ph,2),C.head,'center');
 }
 const x=Xb(0);line([x,Y,Z],[x,Y,-Z],C.active,1,.4);metrics([['CLOCK A / PHASE',fmt(headPhase(p,'A',t),2)+' b'],['CLOCK B / PHASE',fmt(headPhase(p,'B',t),2)+' b'],['MASTER BEAT',fmt(beat,2)]]);
}
function ringPt(a,r,z){return [Math.sin(a)*r,Math.cos(a)*r,z]}
function euclidean(p,t){
 const C=themeColors,positions=p.voices.map((_,i)=>ringStep(p,t,i)),sel=+p.voice,zs=p.voices.map((_,i)=>p.voices.length===1?0:1.36-2.72*i/(p.voices.length-1)),radius=1.25,shape=['square','diamond','circle'],names=letters,headPts=[];
 for(let i=0;i<p.voices.length;i++){const z=zs[i],v=p.voices[i],chosen=i===sel,col=chosen?C.active:C.muted,phase=mod(positions[i],v.steps),playingStep=Math.floor(phase),count=v.steps;
  const circle=[];for(let k=0;k<=100;k++)circle.push(ringPt(k/100*TAU,radius,z));path(circle,col,chosen?1.6:1,.7);
  const inside=[];for(let k=0;k<=100;k++)inside.push(ringPt(k/100*TAU,radius-.16,z));path(inside,C.rule,1,.4);
  line([0,0,z],[0,radius,z],C.rule,1,.7,[3,4]);point([0,0,z],col,3,1,'plus');
  for(let j=0;j<count;j++){let a=j/count*TAU,h=isHit(j,count,v.hits,v.rotation)&&(v.accents?.[j]??1),on=j===playingStep;line(ringPt(a,radius-.08,z),ringPt(a,radius+.045,z),col,1,h?.9:.35);point(ringPt(a,radius,z),h?col:C.dim,h?3+2*h:2.3,h?.45+.55*h:.6,h?shape[i%3]:'circle',!h);if(chosen&&(count<=12||j%4===0))label(ringPt(a,radius+.20,z),String(j+1),col)}
  let a=phase/count*TAU,head=ringPt(a,radius,z);headPts.push(head);line([0,0,z],head,C.head,1.2,.75,null,1);point(head,C.head,6,1,'triangle',false,2);if(isHit(playingStep,count,v.hits,v.rotation)){point(ringPt(playingStep/count*TAU,radius,z),C.head,8,1,'circle',true,2)}
  if(chosen||p.voices.length<=5)label([0,-radius-.27,z],names[i]+'  '+v.hits+'/'+v.steps,col);
 }
 const hits=p.voices.map((v,i)=>isHit(mod(Math.floor(positions[i]),v.steps),v.steps,v.hits,v.rotation));
 for(let i=0;i<zs.length-1;i++){line([0,0,zs[i]],[0,0,zs[i+1]],C.rule,1,.8,[4,4],-1);if(hits[i]&&hits[i+1])line(headPts[i],headPts[i+1],C.head,1.7,.8,null,1)}
 const v=p.voices[sel],step=positions[sel],active=hits.filter(Boolean).length;
 metrics([['VOICE '+names[sel],v.hits+' / '+v.steps],['STEP',Math.floor(mod(step,v.steps))+1+' / '+v.steps],['COINCIDENT PULSES',String(active)+' / '+p.voices.length]]);
}
const renderers=[persistence,cycleStack,spectralRidge,partialTrails,multiHeads,euclidean,...sketches.map(()=>sketch)];
let pitchClocks=[{},{},{}]
let lastRender=-Infinity,bank,timer
function refreshRings(){
 const s=current()
 s.controls.find(c=>c.key==='voice').options=s.p.voices.map((_,i)=>[String(i),letters[i]+' / ring '+(i+1)])
 buildControls()
}
function transportTime(){return time+(playing?Math.max(0,(performance.now()-last)/1000)*rate:0)}
function schedule(){
 if(bank&&playing&&host.isConnected&&host.pulse)bank.advance(transportTime())
}
function tick(now){if(!host.isConnected||!visibleNow){last=now;return}orbit.step(now);const dt=Math.max(0,(now-last)/1000);last=now;if(playing)time+=dt*rate;
 const shown=held?holdTime:time;
 if(bank&&playing)bank.advance(shown)
 if(now-lastRender>(mini?(query.has('thumb')?110:30):reduced?30:14)&&W>0&&H>0){lastRender=now;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);primitives=[];labels=[];
 if(host.geometry)host.geometry.length=0
 host.motionTime=shown
 if(idx===4){
  const p=current().p
  const phases=['A','B'].map(k=>headPhase(p,k,shown))
  host.ringTempos=['A','B'].map(k=>p.bpm*p['speed'+k]*rate)
  host.ringLevels=phases.map((ph,i)=>Number(playing&&!!p['pat'+'AB'[i]][Math.floor(ph)]&&ph%1<p.duration))
  const transpose=ringPitch({ratio:host.sequenceRatio,driftSpeed:host.driftSpeed,driftAmplitude:host.driftAmplitude},pitchClocks[0],shown)
  host.ringPitches=phases.map((ph,i)=>transpose*2**(([0,2,3,7,9,10,14][(Math.floor(ph)*3+2*i)%7]+12*i)/12))
  host.cv=host.ringLevels[0]
 }else if(idx===5){
  const pattern=current().p
  host.ringTempos=pattern.voices.map(v=>pattern.bpm*(v.speed??1))
  host.tempo=pattern.bpm
  host.ringPitches=current().p.voices.map((v,i)=>ringPitch(v,pitchClocks[i]??={},shown))
  host.ringLevels=current().p.voices.map((_,i)=>playing?controlSignal('SEQ-03',current().p,shown,i):0)
  host.cv=host.ringLevels[0]
 }else host.cv=controlSignal(current().id,current().p,shown)
 setupProjection();renderers[idx](current().p,shown);drawAll();audioEngine?.update();host.onFrame?.();if(idx===4)renderSteps();$('clock').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+fmt(mod(time,60),1).padStart(4,'0')}
 if(!query.has('thumb'))requestAnimationFrame(tick);
}

const query=params,mini=query.has('mini'),embedded=true;
const audioEngine=query.has('thumb')||isSequencer(query.get('id'))?null:createSound({
  $,host,camera,current,
  transport:{
    get playing(){return playing},
    get held(){return held},
    resume(){playing=true;held=false;syncTransport();updateControls()}
  },
  getSimulation:()=>null,
  getTime:()=>time,
  getImpulses:()=>impulses
});

let visibleNow=true;
root.classList.toggle('mini',mini);
root.classList.toggle('embed',embedded);
if(reduced||query.has('paused'))playing=false;
const startId=query.get('id')||'DEFAULT_STUDY';
readTheme();resize();navigate(Math.max(0,studies.findIndex(x=>x.id===startId)));syncTransport();
if(idx===5&&!query.has('thumb')){
 bank=createPatterns(current().p,host,refreshRings,transportTime,()=>playing)
 if(typeof window!=='undefined'&&window.document?.visibilityState)timer=setInterval(schedule,19)
}
host.instrument={
 bank,
 preview(){
  if(!query.has('thumb'))return
  playing=false
  tick(performance.now())
  return canvas.toDataURL()
 },
 sound(on){if(!audioEngine||audioEngine.enabled()===on)return;if(on)audioEngine.startAudio(false);else audioEngine.mute()},
 volume(g){$('loudness').value=g;$('loudness').oninput?.()},
 rate(v){rate=v}, view(y,p,z){orbit.stop();Object.assign(camera,{yaw:y,pitch:p,zoom:z});syncCam()},
 
 paint(p){for(const [k,v] of Object.entries({ground:p.paper,ink:p.ink,muted:p.mid,dim:p.mid,rule:p.hair,panel:p.soft,active:p.blue,head:p.red,focus:p.red}))root.style.setProperty('--'+k,v);readTheme()},
 show(v){if(v===visibleNow)return;visibleNow=v;if(v){last=performance.now();if(!query.has('thumb'))requestAnimationFrame(tick)}},
 play(v){
  if(v&&!playing)last=performance.now()
  if(!v&&playing&&bank){time=transportTime();bank.cancel()}
  playing=v
  if(!v&&isSequencer(current().id)){host.ringLevels?.fill(0);host.cv=0}
  syncTransport()
 },
 rewind(){
  $('restart').onclick();bank?.rewind()
  pitchClocks=[{},{},{}]
  host.motionTime=0;host.ringLevels?.fill(0);host.cv=0
  last=performance.now()
 },
 toggleBeat(i){
  const p=current().p,pat=p['pat'+p.edit]
  pat[i]=pat[i]?0:1
  renderSteps()
  return !!pat[i]
 },
 ringSpeed(speed){setRingSpeed(current().p,time,+current().p.voice,speed)},
 ring(){
  const p=current().p,i=Number(p.voice)
  if(!p.voices[i].lengths)p.voices[i]=ringSettings(p.voices[i])
  return p.voices[i]
 },
 slider(){return $('behavior').querySelector('input[type=range]')},
 state(){
  const params=clone(current().p)
  // Preserve the serialized shape of unmodified three-ring compositions.
  const state={panX:camera.panX,panY:camera.panY,yaw:camera.yaw,pitch:camera.pitch,zoom:camera.zoom,projection:camera.projection,params,playing}
  if(bank){
   const b=bank.data
   if(b.current||bank.filled().length>1||b.mode!=='Manual'||b.names[0]||b.bars!==1||b.quant!==16||b.chain.length!==1||b.action!=='Next')state.bank=bank.save()
   for(const v of params.voices){
    if(v.velocity===100)delete v.velocity
    if(v.accents.every(x=>x===1))delete v.accents
    if(v.steps<=24&&v.lengths.slice(24).every(x=>x===100))v.lengths.length=24
   }
  }
  return state
 },
 restore(v){if(!v)return;orbit.stop();for(const [k,val] of Object.entries(v.params)){if(!Object.hasOwn(current().p,k))continue;
 if(idx===5&&k==='bpm'&&(!Number.isFinite(val)||val<1||val>500))continue
 if(idx===5&&k==='voice'&&!/^(?:[0-9]|1[0-5])$/.test(String(val)))continue
 if(k==='voices'){
  if(validRings(val))current().p.voices=val.map(v=>ringSettings(v))
  continue
 }
 if(typeof val==="number"&&Math.abs(val)<=10000||typeof val==="boolean"||typeof val==="string"&&val.length<64||Array.isArray(val)&&val.length<=256&&val.every(Number.isFinite))current().p[k]=val};Object.assign(camera,{panX:v.panX||0,panY:v.panY||0,yaw:v.yaw,pitch:v.pitch,zoom:v.zoom,projection:v.projection});playing=v.playing;if(bank)bank.restore(v.bank);else buildControls();syncCam();syncTransport()}
};
if(!query.has('thumb'))requestAnimationFrame(tick);
// Pure functions exposed solely for repeatable local tests, not network access.

host.instrument.stop=()=>{clearInterval(timer);visibleNow=false;audioEngine?.detach();monitor.disconnect()};
};

export { mountSpace };

