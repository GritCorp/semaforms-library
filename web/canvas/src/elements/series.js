import { controlSignal } from '../core/performance.js';
import { createSound } from '../audio/engine.js';

function mountSeries(host,params){
const shadow=host.shadowRoot||host.attachShadow({mode:"open"});shadow.innerHTML="<style>\n.root{--ground:#232323;--panel:#444444;--ink:#AAAAAA;--muted:#ABAEA7;--dim:#ABAEA7;--rule:#41433F;--active:#FF6251;--head:#E32400;--focus:#E32400;--shadow:rgba(0,0,0,.2);font:13px/1.45 ui-monospace,SFMono-Regular,Consolas,\"Liberation Mono\",monospace;color:var(--ink);background:var(--ground)}\n.root[data-theme=paper]{--ground:#FFECD5;--panel:#E6E7E2;--ink:#171816;--muted:#696B68;--dim:#696B68;--rule:#C5C6C1;--active:#FF2600;--head:#0061FF;--focus:#0061FF;--shadow:rgba(0,0,0,.08)}\n*{box-sizing:border-box}.body{margin:0}button,input,select{font:inherit;color:inherit}button,select{cursor:pointer}button,select{background:transparent;border:1px solid var(--rule);border-radius:0;padding:7px 10px}button:hover,select:hover{border-color:var(--muted)}button[aria-pressed=true],button.selected{border-color:var(--active);color:var(--active)}button:focus-visible,select:focus-visible,input:focus-visible,canvas:focus-visible{outline:2px solid var(--focus);outline-offset:3px}input[type=range]{width:100%;margin:7px 0 0;accent-color:var(--active);cursor:pointer}button:disabled,input:disabled,select:disabled{opacity:.42;cursor:default}select option{background:var(--panel)}header{display:flex;align-items:center;justify-content:space-between;padding:15px 24px;border-bottom:1px solid var(--rule);gap:16px}.brand{display:flex;align-items:center;gap:12px}.plus{font-size:32px;font-weight:400;line-height:1;color:var(--active)}.brand strong{font-size:19px;letter-spacing:-.8px;font-weight:700}.sub{color:var(--muted);font-size:11px;letter-spacing:.1em;text-transform:uppercase}.top-actions{display:flex;align-items:center;gap:8px}.clock{font-variant-numeric:tabular-nums;color:var(--muted);min-width:76px;text-align:right}.app{display:grid;grid-template-columns:212px minmax(0,1fr) 292px;min-height:calc(100dvh - 65px)}nav{border-right:1px solid var(--rule);padding:24px 12px;display:flex;flex-direction:column;gap:8px}.nav-label{padding:0 12px;font-size:10px;letter-spacing:.14em;color:var(--dim);margin:7px 0 1px}.study{display:flex;text-align:left;flex-direction:column;align-items:flex-start;border-color:transparent;border-left:2px solid transparent;padding:12px;gap:3px;color:var(--muted)}.study code{font-size:10px;line-height:1.3;letter-spacing:.08em;color:var(--dim)}.study span{font-size:13px;font-weight:600}.study.selected{border-color:transparent;border-left-color:var(--active);background:var(--panel);color:var(--ink)}.study.selected code{color:var(--active)}.stage{display:flex;flex-direction:column;min-width:0;min-height:0;padding:22px 24px 14px;gap:14px}.stagehead{display:flex;align-items:end;justify-content:space-between;gap:12px}.stagehead h1{font-size:clamp(22px,2.4vw,36px);line-height:1.04;letter-spacing:-.07em;margin:4px 0 0;font-weight:600}.id{font-size:11px;color:var(--active);letter-spacing:.1em}.depth-label{font-size:11px;color:var(--muted);text-align:right;max-width:170px}.depth-label strong{display:block;color:var(--ink);font-weight:500;line-height:1.3}.viewport{position:relative;flex:1;min-height:360px;isolation:isolate;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);background:var(--ground);overflow:hidden}.viewport canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}.viewport canvas:active{cursor:grabbing}.overlay-top,.overlay-bottom{position:absolute;left:12px;right:12px;pointer-events:none;display:flex;justify-content:space-between;gap:8px;align-items:center;color:var(--muted);font-size:10px;line-height:1.4}.overlay-top{top:12px}.overlay-bottom{bottom:12px}.status{display:inline-flex;gap:7px;align-items:center;letter-spacing:.08em}.status i{width:7px;height:7px;border-radius:50%;background:var(--active)}.status.is-held i{background:var(--head)}.overlay-bottom span:first-child{max-width:65%}.readouts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-bottom:1px solid var(--rule)}.metric{min-width:0;padding:7px 10px 12px 0;display:grid;gap:2px}.metric+.metric{border-left:1px solid var(--rule);padding-left:12px}.metric span{font-size:10px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.metric strong{line-height:1.2;font-size:clamp(13px,1.9vw,21px);font-weight:500;letter-spacing:-.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}.summary{color:var(--muted);font-size:12px;max-width:90ch;margin:0}.controls{border-left:1px solid var(--rule);padding:22px 16px;min-width:0;overflow:auto;max-height:calc(100dvh - 65px)}.group-title{display:flex;align-items:center;justify-content:space-between;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);margin:0 0 12px}.group-title button{font-size:10px;padding:3px 6px;letter-spacing:0;text-transform:none}.control{padding:10px 0;border-top:1px solid var(--rule)}.control:first-child{border-top:none}.control label{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px}.control output{color:var(--active);text-align:right;font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}.control select{margin-top:7px;width:100%}.control button.full{width:100%;margin-top:5px}.separator{height:1px;background:var(--rule);margin:16px 0}.camera-buttons,.transport{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.camera-buttons button,.transport button{padding:6px 3px;font-size:11px}.control-line{display:grid;grid-template-columns:1fr 1fr;gap:5px}.note{font-size:10px;color:var(--muted);margin:8px 0 0}.steps{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}.steps button{width:28px;height:30px;padding:0;position:relative}.steps button[data-on=true]{color:var(--active);border-color:var(--active);background:var(--panel)}.steps button[data-now=true]{box-shadow:inset 0 -3px var(--head);border-color:var(--head)}.legend{font-size:10px;color:var(--muted);display:flex;gap:14px;align-items:center;flex-wrap:wrap}.legend b{display:inline-block;width:11px;height:2px;background:var(--active);vertical-align:middle;margin-right:5px}.legend b.head{background:var(--head)}.legend b.history{background:var(--muted)}.source{margin-top:auto;padding:16px 12px 0;color:var(--dim);font-size:10px;line-height:1.5}.source a{color:var(--muted);text-decoration:none}.source a:hover{text-decoration:underline}\n@media(min-width:950px) and (max-height:650px){header{padding:9px 18px}.app{min-height:calc(100dvh - 51px);grid-template-columns:185px minmax(0,1fr) 264px}nav{padding:10px}.study{padding:7px 10px}.stage{padding:12px 16px;gap:8px}.viewport{min-height:265px}.controls{padding:12px 14px;max-height:calc(100dvh - 51px)}.control{padding:6px 0}.group-title{margin-bottom:5px}.summary{font-size:11px}.source{padding-top:6px}}\n@media(max-width:950px){.app{grid-template-columns:minmax(0,1fr) 270px}nav{grid-column:1/-1;flex-direction:row;align-items:stretch;overflow-x:auto;border-right:none;border-bottom:1px solid var(--rule);padding:8px;gap:4px}.nav-label,.source{display:none}.study{min-width:118px;padding:9px 10px;white-space:nowrap}.controls{max-height:none}.viewport{min-height:420px}.stage{padding:18px 16px}}@media(max-width:620px){header{padding:10px 12px}.brand{gap:7px}.brand strong{font-size:16px}.plus{font-size:24px}.sub{font-size:9px}.top-actions{gap:4px}.clock{display:none}.top-actions button{font-size:11px;padding:6px 7px}.app{display:block}nav{display:flex}.study{min-width:112px}.stage{padding:16px 12px;gap:10px}.stagehead h1{font-size:25px}.depth-label{max-width:120px}.viewport{min-height:390px;height:47vh;flex:auto}.controls{border-top:1px solid var(--rule);border-left:none;padding:17px 14px}.metric strong{font-size:17px}.summary{font-size:11px}.overlay-bottom{font-size:9px}.controls .separator{margin:12px 0}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}\n\n@media(min-width:951px){.app{height:calc(100dvh - 65px);min-height:640px}nav{overflow:auto;padding:12px 12px}.study{padding:9px 12px;gap:2px}.nav-label{margin:5px 0 0}.source{padding-top:8px}.stage{min-height:0}.controls{max-height:none}.viewport{min-height:310px}.summary{min-height:2.9em}}\n@media(min-width:951px) and (max-height:730px){.app{height:auto;min-height:calc(100dvh - 51px)}.viewport{min-height:370px}}\n#excite{color:var(--active);border-color:var(--active)}.stagehead .id{letter-spacing:.06em}.source{white-space:normal}\n\n .mini .body{overflow:hidden}.mini header,.mini nav,.mini aside,.mini .stage>*:not(.viewport),.mini .overlay-top,.mini .overlay-bottom{display:none!important}\n .mini .app,.mini main.stage,.mini #viewport{position:absolute!important;inset:0!important;display:block!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;padding:0!important;border:0!important;margin:0!important}\n .embed #theme,.embed nav{display:none!important}\n @media(min-width:951px){.embed .app{grid-template-columns:minmax(0,1fr) 290px}}\n header,.top-actions{flex-wrap:wrap}\n #listen{color:var(--active);border-color:var(--active);min-width:106px}\n #listen[aria-pressed=true]{background:var(--active);color:var(--ground)}\n .soundStrip{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}\n #soundStatus{color:var(--muted)}\n #signalBar{width:48px;height:7px;accent-color:var(--active)}\n #toneTest{padding:6px 9px}\n .mini .soundStrip{display:none}\n @media(max-width:680px){.soundStrip{flex-basis:100%;justify-content:space-between}.top-actions button{padding:7px 8px}}\n #audioMeter{float:right;color:var(--active)}\n #sonicInfo{font-size:12px;margin:6px 0 12px;color:var(--muted)}\n @media(max-width:680px){header{gap:6px}.top-actions{width:100%;justify-content:flex-end}.top-actions #listen{margin-right:auto}.clock{display:none}}\n </style><div class=\"root\"><div class=\"body\">\n<header><a class=\"brand\" aria-label=\"SEMAFORMS+ home\" style=\"text-decoration:none;color:inherit\" href=\"https://zya.is/semaforms/?v=15\"><div class=\"plus\">+</div><div><strong>SEMAFORMS+</strong><div class=\"sub\">3D playground / Series 02</div></div></a><div class=\"top-actions\"><span class=\"clock\" id=\"clock\">00:00.0</span><button id=\"theme\" aria-label=\"Toggle theme\">Paper</button><div class=\"soundStrip\"><button id=\"toneTest\" title=\"Start sound and play two notes\">Test tone</button><progress id=\"signalBar\" aria-label=\"Audio signal\" max=\"1\" value=\"0\"></progress><span id=\"soundStatus\">Sound off</span></div><button id=\"listen\" aria-pressed=\"false\">Enable sound</button><button id=\"hold\" aria-pressed=\"false\">Hold</button><button id=\"play\" aria-pressed=\"true\">Pause</button></div></header>\n<div class=\"app\">\n<nav id=\"nav\" aria-label=\"Experiments\"></nav>\n<main class=\"stage\">\n  <div class=\"stagehead\"><div><div class=\"id\" id=\"sceneID\"></div><h1 id=\"sceneTitle\"></h1></div><div class=\"depth-label\">Behaviour<strong id=\"depthMeaning\"></strong></div></div>\n  <div class=\"viewport\" id=\"viewport\"><canvas id=\"canvas\" tabindex=\"0\" aria-label=\"Interactive three-dimensional study; drag to orbit, wheel or pinch to zoom, arrow keys to rotate\"></canvas><div class=\"overlay-top\"><span class=\"status\" id=\"status\"><i></i><span>LIVE</span></span><span id=\"cameraStatus\">ORTHOGRAPHIC</span></div><div class=\"overlay-bottom\"><span>Drag / orbit \u00b7 wheel or pinch / zoom \u00b7 shift-drag / pan</span><span id=\"axisHint\"></span></div></div>\n  <div class=\"legend\"><span><b></b>Active</span><span><b class=\"history\"></b>Field / history</span><span><b class=\"head\"></b>Impact / change</span></div>\n  <div class=\"readouts\" id=\"readouts\"></div><p class=\"summary\" id=\"description\"></p>\n</main>\n<aside class=\"controls\" aria-label=\"Experiment and camera controls\">\n  <div class=\"control\"><label for=\"loudness\">Volume <output id=\"audioMeter\">40%</output></label><input id=\"loudness\" type=\"range\" min=\"0\" max=\"100\" step=\"1\" value=\"40\"><p id=\"sonicInfo\"></p></div>\n <div class=\"group-title\">Behaviour <button id=\"resetScene\">Reset study</button></div><div id=\"behavior\"></div>\n  <div class=\"separator\"></div><div class=\"group-title\">Camera <button id=\"resetCam\">Reset view</button></div>\n  <div class=\"camera-buttons\"><button data-view=\"iso\">Oblique</button><button data-view=\"front\">Front</button><button data-view=\"top\">Top</button></div>\n  <div class=\"control\"><label for=\"projection\">Projection</label><select id=\"projection\"><option value=\"ortho\">Orthographic</option><option value=\"persp\">Perspective</option></select></div>\n  <div class=\"control\"><label for=\"azimuth\">Azimuth <output id=\"azimuthValue\"></output></label><input id=\"azimuth\" type=\"range\" min=\"-180\" max=\"180\" step=\"1\"></div>\n  <div class=\"control\"><label for=\"elevation\">Elevation <output id=\"elevationValue\"></output></label><input id=\"elevation\" type=\"range\" min=\"-80\" max=\"85\" step=\"1\"></div>\n  <div class=\"control\"><label for=\"zoom\">Zoom <output id=\"zoomValue\"></output></label><input id=\"zoom\" type=\"range\" min=\".55\" max=\"2.3\" step=\".05\"></div>\n  <div class=\"separator\"></div><div class=\"group-title\">Transport</div>\n  <div class=\"transport\"><button id=\"slower\">\u00bd speed</button><button id=\"normal\">1\u00d7 speed</button><button id=\"faster\">2\u00d7 speed</button></div>\n  <div class=\"control\"><button class=\"full\" id=\"restart\">Restart simulation</button></div><p class=\"note\">Simulation runs locally. Hold freezes physical time; camera remains free. Values use arbitrary simulation units.</p>\n</aside>\n</div>\n</div></div>";const root=shadow.querySelector(".root");

'use strict';
const $=id=>shadow.getElementById(id), TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mod=(x,n)=>((x%n)+n)%n, rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI, mix=(a,b,t)=>a+(b-a)*t, fmt=(x,n=1)=>Number(x).toFixed(n), hex=(s)=>s;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=(key,label,min,max,step,unit='',digits=0)=>({key,label,min,max,step,unit,digits});
const S=(key,label,options)=>({key,label,options});
const studies=[
{"id": "WAV-01", "family": "Signal", "title": "Phase Loom", "depth": "Thread spread", "axes": "Phase offset / Thread spread", "description": "Weave two oscillators into a ruled surface.", "action": "Shift phase", "defaults": {"a": 48, "b": 62, "speed": 100}},
{"id": "WAV-02", "family": "Signal", "title": "Pulse tunnel", "depth": "Echo decay", "axes": "Pulse width / Echo decay", "description": "Watch a rectangular pulse travel through successive gates.", "action": "Shift phase", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "WAV-03", "family": "Signal", "title": "Stereo braid", "depth": "Phase lag", "axes": "Channel spread / Phase lag", "description": "Follow two channels twisting around their common centre.", "action": "Shift phase", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "WAV-04", "family": "Signal", "title": "Fold mirror", "depth": "Fold depth", "axes": "Drive / Fold depth", "description": "Compare the input sine with its folded return.", "action": "Shift phase", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "WAV-05", "family": "Signal", "title": "Sample staircase", "depth": "Slew", "axes": "Resolution / Slew", "description": "Smooth the jumps between held sample values.", "action": "Shift phase", "defaults": {"a": 68, "b": 62, "speed": 100}},
{"id": "WAV-06", "family": "Signal", "title": "Vector knot", "depth": "Vertical span", "axes": "Winding / Vertical span", "description": "Trace the return of a periodic signal around a torus.", "action": "Shift phase", "defaults": {"a": 48, "b": 62, "speed": 100}},
{"id": "WAV-07", "family": "Signal", "title": "Zero crossing fence", "depth": "Overtone", "axes": "Bias / Overtone", "description": "Mark every crossing of a moving waveform against zero.", "action": "Shift phase", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "WAV-08", "family": "Signal", "title": "Delay coil", "depth": "Turns", "axes": "Feedback / Turns", "description": "Wind a decaying echo around a vertical time axis.", "action": "Shift phase", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "WAV-09", "family": "Signal", "title": "Difference ribbon", "depth": "Modulation", "axes": "Detune / Modulation", "description": "Read the distance between two moving signals as a ribbon.", "action": "Shift phase", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "WAV-10", "family": "Signal", "title": "Transient fan", "depth": "Release", "axes": "Attack / Release", "description": "Compare the envelopes of impulses spread across a fan.", "action": "Shift phase", "defaults": {"a": 68, "b": 62, "speed": 100}},
{"id": "FRQ-01", "family": "Spectrum", "title": "Harmonic comb", "depth": "Stretch", "axes": "Rolloff / Stretch", "description": "Stretch an overtone series across a bank of vertical stems.", "action": "Shift phase", "defaults": {"a": 48, "b": 62, "speed": 100}},
{"id": "FRQ-02", "family": "Spectrum", "title": "Notch corridor", "depth": "Bandwidth", "axes": "Centre / Bandwidth", "description": "Sweep a rejection band through a suspended spectral mesh.", "action": "Shift phase", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "FRQ-03", "family": "Spectrum", "title": "Formant islands", "depth": "Resonance", "axes": "Vowel shift / Resonance", "description": "Move three resonant peaks across a field of samples.", "action": "Shift phase", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "FRQ-04", "family": "Spectrum", "title": "Octave spiral", "depth": "Octave spread", "axes": "Pitch class / Octave spread", "description": "Align equal pitch classes on consecutive turns of a helix.", "action": "Shift phase", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "FRQ-05", "family": "Spectrum", "title": "Spectral iris", "depth": "Contrast", "axes": "Threshold / Contrast", "description": "Open radial blades in response to individual frequency bands.", "action": "Shift phase", "defaults": {"a": 68, "b": 62, "speed": 100}},
{"id": "FRQ-06", "family": "Spectrum", "title": "Beat lens", "depth": "Bandwidth", "axes": "Interval / Bandwidth", "description": "Inspect the beating where two spectral peaks overlap.", "action": "Shift phase", "defaults": {"a": 48, "b": 62, "speed": 100}},
{"id": "FRQ-07", "family": "Spectrum", "title": "Centroid balance", "depth": "Spread", "axes": "Tilt / Spread", "description": "Track the weighted centre of a moving spectrum.", "action": "Shift phase", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "FRQ-08", "family": "Spectrum", "title": "Partial forks", "depth": "Decay", "axes": "Inharmonicity / Decay", "description": "Split each overtone into a pair of drifting components.", "action": "Shift phase", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "FRQ-09", "family": "Spectrum", "title": "Band diffusion", "depth": "Slope", "axes": "Diffusion / Slope", "description": "Spread a narrow spectral impulse across neighbouring bands.", "action": "Shift phase", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "FRQ-10", "family": "Spectrum", "title": "Pitch lattice", "depth": "Octave lift", "axes": "Fifth drift / Octave lift", "description": "Map fifths and octaves onto crossing pitch paths.", "action": "Shift phase", "defaults": {"a": 68, "b": 62, "speed": 100}},
{"id": "CLK-01", "family": "Time", "title": "Ratchet rail", "depth": "Gate length", "axes": "Repeats / Gate length", "description": "Subdivide selected beats along a straight track.", "action": "Shift phase", "defaults": {"a": 48, "b": 62, "speed": 100}},
{"id": "CLK-02", "family": "Time", "title": "Counter rotation", "depth": "Offset", "axes": "Ratio / Offset", "description": "Compare two opposing clocks on inclined dials.", "action": "Shift phase", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "CLK-03", "family": "Time", "title": "Swing bridge", "depth": "Accent", "axes": "Swing / Accent", "description": "Displace alternate beats while the reference ticks stay fixed.", "action": "Shift phase", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "CLK-04", "family": "Time", "title": "Canon staircase", "depth": "Transpose", "axes": "Delay / Transpose", "description": "Repeat one phrase across six staggered voices.", "action": "Shift phase", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "CLK-05", "family": "Time", "title": "Probability sieve", "depth": "Bias", "axes": "Probability / Bias", "description": "Select passing events from a descending field of candidates.", "action": "Shift phase", "defaults": {"a": 68, "b": 62, "speed": 100}},
{"id": "CLK-06", "family": "Time", "title": "Gate waterfall", "depth": "Overlap", "axes": "Gate length / Overlap", "description": "Compare note duration across descending layers of time.", "action": "Shift phase", "defaults": {"a": 48, "b": 62, "speed": 100}},
{"id": "CLK-07", "family": "Time", "title": "Phase wheels", "depth": "Divisions", "axes": "Drift / Divisions", "description": "Watch six clock faces drift out of alignment.", "action": "Shift phase", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "CLK-08", "family": "Time", "title": "Pendulum score", "depth": "Swing arc", "axes": "Period spread / Swing arc", "description": "Read staggered crossings along a row of swinging arms.", "action": "Shift phase", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "CLK-09", "family": "Time", "title": "Binary tree", "depth": "Skew", "axes": "Division depth / Skew", "description": "Trace a clock pulse through successive binary subdivisions.", "action": "Shift phase", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "CLK-10", "family": "Time", "title": "Loop splice", "depth": "Start offset", "axes": "Loop length / Start offset", "description": "Move a playback window around a circular phrase.", "action": "Shift phase", "defaults": {"a": 68, "b": 62, "speed": 100}},
{"id": "MEC-01", "family": "Mechanics", "title": "Coupled pendulums", "depth": "Damping", "axes": "Coupling / Damping", "description": "Exchange energy between adjacent swinging masses.", "action": "Apply impulse", "defaults": {"a": 48, "b": 9, "speed": 100}},
{"id": "MEC-02", "family": "Mechanics", "title": "Spring column", "depth": "Damping", "axes": "Stiffness / Damping", "description": "Compress a stack of masses with a periodic load.", "action": "Apply impulse", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "MEC-03", "family": "Mechanics", "title": "Torsion ladder", "depth": "Coupling", "axes": "Torque / Coupling", "description": "Propagate twist along linked horizontal rods.", "action": "Apply impulse", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "MEC-04", "family": "Mechanics", "title": "Resonator bank", "depth": "Damping", "axes": "Drive rate / Damping", "description": "Find the strongest response among tuned resonators.", "action": "Apply impulse", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "MEC-05", "family": "Mechanics", "title": "Suspension cable", "depth": "Load", "axes": "Tension / Load", "description": "Deflect a pinned cable with a travelling weight.", "action": "Apply impulse", "defaults": {"a": 68, "b": 62, "speed": 100}},
{"id": "MEC-06", "family": "Mechanics", "title": "Impact keys", "depth": "Restitution", "axes": "Gravity / Restitution", "description": "Bounce independent strikers above a bank of keys.", "action": "Apply impulse", "defaults": {"a": 48, "b": 62, "speed": 100}},
{"id": "MEC-07", "family": "Mechanics", "title": "Breathing shell", "depth": "Elasticity", "axes": "Pressure / Elasticity", "description": "Push a flexible shell outward against restoring springs.", "action": "Apply impulse", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "MEC-08", "family": "Mechanics", "title": "Magnetic rail", "depth": "Drag", "axes": "Repulsion / Drag", "description": "Move a repulsive pole through a line of tethered sliders.", "action": "Apply impulse", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "MEC-09", "family": "Mechanics", "title": "Slip plates", "depth": "Pull", "axes": "Friction / Pull", "description": "Build tension until sliding plates break free.", "action": "Apply impulse", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "MEC-10", "family": "Mechanics", "title": "Inertial compass", "depth": "Damping", "axes": "Inertia / Damping", "description": "Compare the lag of damped needles chasing a rotating field.", "action": "Apply impulse", "defaults": {"a": 68, "b": 62, "speed": 100}},
{"id": "FLD-01", "family": "Particles", "title": "Dipole dust", "depth": "Drag", "axes": "Field strength / Drag", "description": "Bend particle paths between a source and a sink.", "action": "Apply impulse", "defaults": {"a": 48, "b": 62, "speed": 100}},
{"id": "FLD-02", "family": "Particles", "title": "Brownian chamber", "depth": "Confinement", "axes": "Agitation / Confinement", "description": "Trace random walks inside a bounded volume.", "action": "Apply impulse", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "FLD-03", "family": "Particles", "title": "Sieve rain", "depth": "Gravity", "axes": "Aperture / Gravity", "description": "Drop grains through a circular opening in a horizontal screen.", "action": "Apply impulse", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "FLD-04", "family": "Particles", "title": "Twin vortices", "depth": "Separation", "axes": "Circulation / Separation", "description": "Follow opposing currents around two vertical axes.", "action": "Apply impulse", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "FLD-05", "family": "Particles", "title": "Orbital capture", "depth": "Friction", "axes": "Attraction / Friction", "description": "Capture passing grains in a dissipative central field.", "action": "Apply impulse", "defaults": {"a": 68, "b": 62, "speed": 100}},
{"id": "FLD-06", "family": "Particles", "title": "Standing nodes", "depth": "Capture", "axes": "Node count / Capture", "description": "Gather particles along the nodes of a standing wave.", "action": "Apply impulse", "defaults": {"a": 48, "b": 62, "speed": 100}},
{"id": "FLD-07", "family": "Particles", "title": "Jet deflection", "depth": "Lift", "axes": "Crosswind / Lift", "description": "Bend a vertical stream of particles with a changing wind.", "action": "Apply impulse", "defaults": {"a": 53, "b": 62, "speed": 100}},
{"id": "FLD-08", "family": "Particles", "title": "Wavefront", "depth": "Scatter", "axes": "Expansion / Scatter", "description": "Release successive spherical fronts from a single point.", "action": "Release wave", "defaults": {"a": 58, "b": 62, "speed": 100}},
{"id": "FLD-09", "family": "Particles", "title": "Counterflow", "depth": "Mixing", "axes": "Velocity / Mixing", "description": "Interleave two particle streams travelling in opposite directions.", "action": "Apply impulse", "defaults": {"a": 63, "b": 62, "speed": 100}},
{"id": "FLD-10", "family": "Particles", "title": "Sediment", "depth": "Turbulence", "axes": "Settling / Turbulence", "description": "Let grains settle on a rippled bed before the next disturbance.", "action": "Apply impulse", "defaults": {"a": 68, "b": 62, "speed": 100}}
];
studies.forEach(s=>{const [a,b]=s.axes.split(' / ');s.controls=[R('a',a,0,100,1,'%'),R('b',b,0,100,1,'%'),R('speed','Motion rate',10,200,1,'%')]});
const clone=x=>JSON.parse(JSON.stringify(x));
studies.forEach(s=>s.p=clone(s.defaults));
let idx=0,theme='night',playing=true,held=false,time=0,rate=1,last=performance.now(),themeColors={},sim=null,acc=0;
const canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:true}),viewport=$('viewport');let W=0,H=0,dpr=1;
const camera={yaw:-29,pitch:24,zoom:1,projection:'persp',panX:0,panY:0};
const baseView=()=>({yaw:idx===2?-34:idx===0?-22:-29,pitch:[5,7,13,14,21,29,39].includes(idx)?42:24,zoom:1,projection:'persp',panX:0,panY:0});
function readTheme(){const cs=getComputedStyle(root);for(const n of ['ground','ink','muted','dim','rule','active','head'])themeColors[n]=cs.getPropertyValue('--'+n).trim()}
function resize(){const r=query.has('thumb')?{width:126,height:70}:{width:viewport.clientWidth,height:viewport.clientHeight};W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=query.has('thumb')?2:Math.min(devicePixelRatio||1,2);if(canvas.width===Math.round(W*dpr)&&canvas.height===Math.round(H*dpr))return;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
const monitor=new ResizeObserver(resize);monitor.observe(viewport);
function current(){return studies[idx]}
function display(c,v){return fmt(v,c.digits||0)+(c.unit||'')}
function updateControls(){for(const c of current().controls){const el=$('param-'+c.key);const v=current().p[c.key];el.value=v;if(!c.options)$('value-'+c.key).textContent=display(c,v);el.disabled=held}$('excite').disabled=held}
function buildControls(){const b=$('behavior');b.innerHTML='';for(const c of current().controls){const wrap=document.createElement('div');wrap.className='control';const lab=document.createElement('label');lab.htmlFor='param-'+c.key;lab.textContent=c.label;wrap.append(lab);let el;if(c.options){el=document.createElement('select');for(const [v,t] of c.options){const o=document.createElement('option');o.value=v;o.textContent=t;el.append(o)}}else{el=document.createElement('input');el.type='range';el.min=c.min;el.max=c.max;el.step=c.step;const out=document.createElement('output');out.id='value-'+c.key;lab.append(out)}el.id='param-'+c.key;el.addEventListener('input',()=>{current().p[c.key]=c.options?el.value:Number(el.value);updateControls()});wrap.append(el);b.append(wrap)}const box=document.createElement('div');box.className='control';const btn=document.createElement('button');btn.className='full';btn.id='excite';btn.textContent=current().action;btn.onclick=()=>actions[idx](sim,current().p);box.append(btn);b.append(box);updateControls()}
function resetSim(){time=0;acc=0;sim=initializers[idx](current().p);const warm=idx<30?.15:idx<40?1.2:.26;for(let j=0;j<warm/(1/120);j++){frame++;steppers[idx](sim,current().p,1/120)}}
function navigate(i){idx=i;const s=current();held=false;resetSim();shadow.querySelectorAll('.study').forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-current',i===j?'true':'false')});$('sceneID').textContent=s.id;$('sceneTitle').textContent=s.title;$('depthMeaning').textContent=s.depth;$('axisHint').textContent=s.axes;$('description').textContent=s.description;Object.assign(camera,baseView());buildControls();syncCam();syncTransport();canvas.setAttribute('aria-label',s.title+'; '+s.axes+'; drag to orbit, wheel or pinch to zoom, arrow keys to rotate.')}
let oldFamily='';studies.forEach((s,i)=>{if(s.family!==oldFamily){const h=document.createElement('div');h.className='nav-label';h.textContent=s.family;$('nav').append(h);oldFamily=s.family}const b=document.createElement('button');b.className='study';b.innerHTML='<code>'+s.id+'</code><span>'+s.title+'</span>';b.onclick=()=>navigate(i);$('nav').append(b)});const source=document.createElement('div');source.className='source';source.textContent='V2 / SERIES 02';$('nav').append(source);
function syncTransport(){$('play').textContent=playing?'Pause':'Play';$('play').setAttribute('aria-pressed',playing);$('hold').textContent=held?'Release':'Hold';$('hold').setAttribute('aria-pressed',held);$('status').classList.toggle('is-held',held);$('status').lastElementChild.textContent=held?'HELD':playing?'LIVE':'PAUSED';[['slower',.5],['normal',1],['faster',2]].forEach(([id,v])=>$(id).setAttribute('aria-pressed',rate===v));$('resetScene').disabled=held}
$('play').onclick=()=>{playing=!playing;syncTransport()};
$('hold').onclick=()=>{held=!held;syncTransport();updateControls()};
$('restart').onclick=()=>{held=false;resetSim();syncTransport();updateControls()};
for(const [id,v] of [['slower',.5],['normal',1],['faster',2]])$(id).onclick=()=>{rate=v;syncTransport()};
$('resetScene').onclick=()=>{current().p=clone(current().defaults);resetSim();buildControls()};
$('theme').onclick=()=>{theme=theme==='night'?'paper':'night';root.dataset.theme=theme;$('theme').textContent=theme==='night'?'Paper':'Night';readTheme()};
function syncCam(){camera.yaw=mod(camera.yaw+180,360)-180;camera.pitch=clamp(camera.pitch,-80,85);camera.zoom=clamp(camera.zoom,.55,2.3);for(const [id,key,suf] of [['azimuth','yaw','°'],['elevation','pitch','°'],['zoom','zoom','×']]){$(id).value=camera[key];$(id+'Value').textContent=fmt(camera[key],id==='zoom'?2:0)+suf}$('projection').value=camera.projection;$('cameraStatus').textContent=camera.projection==='ortho'?'ORTHOGRAPHIC':'PERSPECTIVE';shadow.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view==='front'?Math.abs(camera.yaw)<1&&Math.abs(camera.pitch)<1:b.dataset.view==='top'?camera.pitch>83:Math.abs(camera.yaw-baseView().yaw)<1&&Math.abs(camera.pitch-baseView().pitch)<1))}
for(const [id,k] of [['azimuth','yaw'],['elevation','pitch'],['zoom','zoom']])$(id).oninput=e=>{camera[k]=Number(e.target.value);syncCam()};$('projection').onchange=e=>{camera.projection=e.target.value;syncCam()};$('resetCam').onclick=()=>{Object.assign(camera,baseView());syncCam()};shadow.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{let view=b.dataset.view;Object.assign(camera,{yaw:view==='iso'?baseView().yaw:0,pitch:view==='iso'?baseView().pitch:view==='top'?85:0,panX:0,panY:0});syncCam()});
let pointers=new Map(),gesture=null;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture=null});
function midDist(){const a=[...pointers.values()];return a.length===2?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}:null}
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),dx=e.clientX-old.x,dy=e.clientY-old.y;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const m=midDist();if(gesture&&gesture.d>0){camera.zoom*=m.d/gesture.d;camera.panX+=m.x-gesture.x;camera.panY+=m.y-gesture.y}gesture=m}else if(pointers.size===1){if(e.shiftKey||e.buttons===2){camera.panX+=dx;camera.panY+=dy}else{camera.yaw-=dx*.38;camera.pitch+=dy*.35}}syncCam()});
function endPointer(e){pointers.delete(e.pointerId);gesture=null}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);canvas.addEventListener('lostpointercapture',endPointer);canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{if(mini)return;e.preventDefault();camera.zoom*=Math.exp(-e.deltaY*.0012);syncCam()},{passive:false});
canvas.addEventListener('keydown',e=>{const dir={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];if(dir){e.preventDefault();if(e.shiftKey){camera.panX+=dir[0]*2;camera.panY-=dir[1]*2}else{camera.yaw+=dir[0];camera.pitch+=dir[1]}syncCam()}else if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();camera.zoom*=e.key==='-'?.9:1.1;syncCam()}});
let primitives=[], labels=[], transform=null;
function setupProjection(){
  const y=rad(camera.yaw),p=rad(camera.pitch),cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p);
  transform={right:[cy,0,-sy],up:[-sy*sp,cp,-cy*sp],eye:[sy*cp,sp,cy*cp],scale:Math.min(W/6.0,H/4.8)*camera.zoom};
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function project(v){const c=[v[0],v[1],v[2]],z=dot(c,transform.eye),s=transform.scale*(camera.projection==='persp'?7.5/Math.max(1.7,7.5-z):1);return [W/2+camera.panX+dot(c,transform.right)*s,H/2+camera.panY-dot(c,transform.up)*s,z,s]}
function path(points,col,width=1,opacity=1,fill=null,close=false,dash=null,layer=0){if(points.length<2)return;host.geometry?.push([close?[...points,points[0]]:points,col,opacity,0]);const pp=points.map(project);primitives.push({kind:'path',pp,z:pp.reduce((s,p)=>s+p[2],0)/pp.length+layer*100,col,width,opacity,fill,close,dash})}
function line(a,b,col,w=1,o=1,dash=null,layer=0){path([a,b],col,w,o,null,false,dash,layer)}
function point(v,col,r=3,opacity=1,shape='circle',outline=false,layer=0){host.geometry?.push([[v],col,opacity,r]);const pp=project(v);primitives.push({kind:'point',pp,z:pp[2]+layer*100,col,r,opacity,shape,outline})}
function label(v,txt,col=themeColors.muted,align='center',dx=0,dy=0){const p=project(v);if(!mini)labels.push({p,txt,col,align,dx,dy})}
function drawAll(){primitives.sort((a,b)=>a.z-b.z);ctx.lineJoin='round';ctx.lineCap='round';for(const p of primitives){ctx.globalAlpha=p.opacity;ctx.strokeStyle=p.col;ctx.fillStyle=p.fill||p.col;ctx.lineWidth=p.width||1;ctx.beginPath();if(p.kind==='path'){ctx.setLineDash(p.dash||[]);ctx.moveTo(p.pp[0][0],p.pp[0][1]);for(let i=1;i<p.pp.length;i++)ctx.lineTo(p.pp[i][0],p.pp[i][1]);if(p.close)ctx.closePath();if(p.fill)ctx.fill();if(p.width>0)ctx.stroke()}else{ctx.setLineDash([]);let [x,y]=p.pp,r=clamp(p.r*(camera.projection==='persp'?p.pp[3]/transform.scale:1),1.5,12);if(p.shape==='square')ctx.rect(x-r,y-r,2*r,2*r);else if(p.shape==='diamond'){ctx.moveTo(x,y-r*1.35);ctx.lineTo(x+r*1.1,y);ctx.lineTo(x,y+r*1.35);ctx.lineTo(x-r*1.1,y);ctx.closePath()}else if(p.shape==='triangle'){ctx.moveTo(x,y+r);ctx.lineTo(x+r,y-r);ctx.lineTo(x-r,y-r);ctx.closePath()}else if(p.shape==='plus'){ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r)}else ctx.arc(x,y,r,0,TAU);ctx.lineWidth=p.outline?1.5:1.6;if(p.outline||p.shape==='plus')ctx.stroke();else ctx.fill()}}ctx.globalAlpha=1;ctx.setLineDash([]);ctx.font=(W<480?'10':'11')+'px ui-monospace, SFMono-Regular, Menlo, monospace';ctx.textBaseline='middle';for(const l of labels){if(l.p[0]<8||l.p[1]<8||l.p[0]>W-8||l.p[1]>H-8)continue;ctx.textAlign=l.align;ctx.strokeStyle=themeColors.ground;ctx.lineWidth=3.5;ctx.strokeText(l.txt,l.p[0]+l.dx,l.p[1]+l.dy);ctx.fillStyle=l.col;ctx.fillText(l.txt,l.p[0]+l.dx,l.p[1]+l.dy)}}
function metrics(values){const el=$('readouts');if(el.children.length!==values.length){el.innerHTML=values.map(()=>'<div class="metric"><span></span><strong></strong></div>').join('')}values.forEach(([n,v],i)=>{const a=el.children[i];a.children[0].textContent=n;a.children[1].textContent=v})}
/* Each scene is stepped at a fixed 1/120 s. Force constants and distances
   are normalized artistic parameters, not calibrated SI measurements. */
const V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),mag=a=>Math.hypot(...a),unit=a=>mul(a,1/Math.max(1e-8,mag(a))),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),rnd=(a,b)=>mix(a,b,Math.random()),random=()=>V(rnd(-1,1),rnd(-1,1),rnd(-1,1)),randomDir=()=>unit(random()),limit=(a,n)=>mag(a)>n?mul(unit(a),n):a;
const B=1.65,F=-1.52,U=1.52;
function integrate(b,a,dt,damping=0){b.v=mul(add(b.v,mul(a,dt)),Math.exp(-damping*dt));b.x=add(b.x,mul(b.v,dt))}
function boundary(b,r=B,low=F,high=U,e=.8){let hits=0;for(let i=0;i<3;i++){let lo=(i===1?low:-r)+(b.r||0),hi=(i===1?high:r)-(b.r||0);if(b.x[i]<lo){b.x[i]=lo;if(b.v[i]<0){b.v[i]*=-e;hits++}}if(b.x[i]>hi){b.x[i]=hi;if(b.v[i]>0){b.v[i]*=-e;hits++}}}return hits}
function ring(center,r,normal,col,w=1,o=.8,n=60){const axis=Math.abs(normal[1])>.9?V(1,0,0):V(0,1,0),u=unit(cross(normal,axis)),v=unit(cross(normal,u)),pts=[];for(let i=0;i<=n;i++){let a=TAU*i/n;pts.push(add(center,add(mul(u,r*Math.cos(a)),mul(v,r*Math.sin(a)))))}path(pts,col,w,o)}
function wireSphere(x,r,col,opacity=1,detail=3){ring(x,r,V(1,0,0),col,1,opacity,30);ring(x,r,V(0,1,0),col,1,opacity,30);if(detail>2)ring(x,r,V(0,0,1),col,1,opacity*.7,30);point(x,col,2,opacity,'plus')}
function box(bounds=B,bottom=F,top=U,gridN=8){const C=themeColors,r=bounds;
for(let i=0;i<=gridN;i++){let x=mix(-r,r,i/gridN);line(V(x,bottom,-r),V(x,bottom,r),C.rule,1,.65,null,-2);line(V(-r,bottom,x),V(r,bottom,x),C.rule,1,.65,null,-2)}
for(let y of [bottom,top])if(y!=null){const pts=[V(-r,y,-r),V(r,y,-r),V(r,y,r),V(-r,y,r)];path(pts,C.muted,1,y===bottom?.65:.3,null,true,y===top?[4,4]:null,-1)}
if(top!=null)for(let x of [-r,r])for(let z of [-r,r])line(V(x,bottom,z),V(x,top,z),C.rule,1,.75,[4,4],-2);
}
function axes(origin=V(0,F,0),r=.28){const C=themeColors;for(let i=0;i<3;i++){const a=origin.slice();a[i]+=r;line(origin,a,C.muted,1,.9);label(a,['X','Y','Z'][i],C.muted,'center',0,-8)}}
function track(b,max=30){b.history??=[];b.history.push(b.x.slice());if(b.history.length>max)b.history.splice(0,b.history.length-max)}
function trace(b,color,w=1,max=80,opacity=.85){let pts=(b.history||[]).slice(-max);for(let i=1;i<pts.length;i+=3){let j=Math.min(i+3,pts.length-1);line(pts[i-1],pts[j],color,w,opacity*((i+1)/pts.length)**1.25)}}
function impulse(bodies,power){for(let b of bodies)b.v=add(b.v,mul(randomDir(),rnd(power*.55,power)))}
function mean(bodies,f){return bodies.length?bodies.reduce((a,b)=>a+f(b),0)/bodies.length:0}
function fillCount(a,n,make){while(a.length<n)a.push(make(a.length));if(a.length>n)a.length=n}
function cube(center,r,col,o=.65,fill=false){const corners=[];for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1])corners.push(add(center,V(x*r,y*r,z*r)));for(let i=0;i<8;i++)for(let bit of [1,2,4])if((i&bit)===0)line(corners[i],corners[i|bit],col,.85,o);if(fill)for(let f of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])path(f.map(i=>corners[i]),col,0,o*.16,col,true)}
let frame=0;
function rotate(v,axis,t){return add(add(mul(v,Math.cos(t)),mul(cross(axis,v),Math.sin(t))),mul(axis,dot(v,axis)*(1-Math.cos(t))))}
const {sin,cos,abs,exp,sqrt,floor,round,PI,atan2,hypot}=Math;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i/Math.max(1,n-1))),hash=i=>mod(sin(i*61.41+42)*43758.54,1);
const polar=(q,r,y=0)=>V(r*cos(q),y,r*sin(q)),gauss=x=>exp(-x*x);
function initialize(j){
 const s={t:0,kick:0,j,particles:[],y:[],v:[]};
 if(j>=30&&j<40){s.y=seq(24,(i,u)=>j===35?.4+hash(i):.28*sin(i*.7));s.v=s.y.map(()=>0)}
 if(j>=40)s.particles=seq(mini?125:320,i=>seed(j,i,true));
 return s
}
function seed(j,i,pre){
 const r=()=>rnd(-1,1),h=pre?Math.random():0,side=i%2?1:-1;
 let x=V(r(),r(),r()),v=mul(random(),.15);
 if(j===40)x=V(-1.25+h*2.35,r()*.58,r()*.58);
 if(j===42||j===49)x=V(r()*1.42,1.55-2.95*h,r()*1.42);
 if(j===43)x=V(side*.78+r()*.65,r()*1.4,r()*.5);
 if(j===44){x=mul(randomDir(),1.72);v=mul(unit(cross(x,V(0,1,0))),.86)}
 if(j===46){x=V(r()*.15,h*2.9-1.5,r()*.15);v=V(r()*.3,1.5,r()*.3)}
 if(j===47){x=mul(randomDir(),.04+(pre?i%4*.42:0));v=unit(x)}
 if(j===48){x=V(side*(1.9-h*3.8),r()*.36+side*.4,r()*.45);v=V(-side,0,0)}
 return {x,v,side,age:h,trail:[]}
}
function advance(s,p,dt){
 const j=s.j,a=p.a/100,b=p.b/100,h=dt*p.speed/100;
 s.t+=h;s.kick*=exp(-3*h);
 const t=s.t;
 if(j<30)return;
 if(j<40){
 const y=s.y,v=s.v;
 for(let i=0;i<24;i++){
 let u=i/23,z=y[i],w=v[i],lap=(y[i-1]??z)+(y[i+1]??z)-2*z,f=0;
 switch(j){
 case 30:f=-(5+u*3)*sin(z)+(3+85*a)*lap-(.1+2*b)*w+(i===0?5*sin(2.4*t):0);break;
 case 31:f=(22+155*a)*lap-4*z-(.25+3*b)*w+(i===23?8*sin(t*3):0);break;
 case 32:f=(10+110*b)*lap-3*z-.8*w+(i===0?30*a*cos(3*t):0);break;
 case 33:f=-((1+4*u)**2)*z-(.18+2*b)*w+2.6*sin((1+4*a)*t);break;
 case 34:f=(75+300*a)*lap-1.1*z-.85*w-(1+6*b)*gauss((i-11.5-9*sin(t*1.3))/2);if(!i||i===23){y[i]=v[i]=0;continue}break;
 case 35:f=-2-10*a;if(z<=0&&w<0){y[i]=0;v[i]=-w*(.25+.72*b)+.6+1.6*hash(i+floor(t*2))}break;
 case 36:f=(2+9*a)*cos(3*t+u*TAU)-(5+38*b)*z+14*lap-1.6*w;break;
 case 37:{let r=u*3.6-1.8-1.35*sin(t);f=(1+12*a)*r/(.1+r*r)-23*z-(1+6*b)*w;break}
 case 38:{let tension=16*((.2+.8*b)*sin(t*1.8+u*2)-z)+8*lap;f=abs(w)<.04&&abs(tension)<8*a?-w/h:tension-2*w-3*a*Math.sign(w);break}
 case 39:f=12*sin(2*t-z)/(1+5*a*u)-(.4+4*b)*w;break
 }
 v[i]=clamp(v[i]+f*h,-9,9)
 }
 for(let i=0;i<24;i++)y[i]+=v[i]*h;
 return
 }
 for(let i=0;i<s.particles.length;i++){
 let o=s.particles[i],{x,v,side}=o,[X,Y,Z]=x,m=mag(x),force=V(),drag=.4,renew=false;
 o.age+=h;
 switch(j){
 case 40:{let l=sub(x,V(-1.25)),r=sub(V(1.25),x);force=mul(add(mul(l,1/(.13+mag(l)**3)),mul(r,1/(.13+mag(r)**3))),.6+2*a);drag=.3+2*b;renew=mag(r)<.14||m>2.05||o.age>6;break}
 case 41:force=add(mul(random(),(2+28*a)/sqrt(h*120)),mul(x,-3*b));drag=2;break;
 case 42:force=V(-.4*X,-1-7*b,-.4*Z);if(Y<.04&&Y>-.12&&hypot(X,Z)>.16+1.12*a&&v[1]<0){x[1]=.04;v[1]*=-.52;v[0]-=.2*X;v[2]-=.2*Z}renew=Y< -1.6||o.age>6;break;
 case 43:{let r=X-side*(.34+.84*b),q=.6+3*a;force=V(-q*q*r-side*q*Z,.6*sin(t+i)-.8*Y,-q*q*Z+side*q*r);drag=1;break}
 case 44:force=mul(x,-(.45+2.4*a)/(.05+m**3));drag=.05+.85*b;renew=m<.18||m>2.25||o.age>9;break;
 case 45:{let k=PI*(1+round(5*a))/1.6;force=V(-(1+9*b)*sin(k*X+t),.6*sin(i+t)-Y,.8*cos(i+t)-Z);drag=1.5;break}
 case 46:force=V(a*2.7*sin(t*1.4)+.3,.3+2*b,.5*cos(t+i));renew=Y>1.55||abs(X)>1.85;break;
 case 47:force=V();drag=0;v=mul(unit(x),(.32+1.6*a)*(1+b*(hash(i)-.5)));o.v=v;renew=m>1.8;break;
 case 48:force=V(0,b*2.7*sin(i+t*2)-Y,2*b*cos(i-t)-Z);drag=.6;v[0]=-side*(.4+2*a);renew=abs(X)>1.96;break;
 case 49:{let bed=-1.24+.17*cos(3*X+Z);force=V(1.6*b*sin(i+t),-.4-3*a+1.7*b*sin(t*3+i),b*cos(i-t));if(Y<=bed){x[1]=bed;v[1]=abs(v[1])*.16;if(mod(t,5)<.055||s.kick>.95)v[1]=rnd(1.4,4)}break}
 }
 integrate(o,force,h,drag);
 if([41,43,45,49].includes(j))boundary(o,1.63,-1.55,1.55,.65);
 if(renew){s.particles[i]=seed(j,i,false);continue}
 if(frame%5===0){o.trail.push(o.x.slice());if(o.trail.length>8)o.trail.shift()}
 }
}
function drawNew(s,p){
 const j=s.j,a=p.a/100,b=p.b/100,t=s.t+s.kick*.6,C=themeColors,A=C.active,H=C.head,I=C.ink,M=C.muted,D=C.rule;
 const run=(n,f)=>{for(let i=0;i<n;i++)f(i,i/(n-1))},curve=(f,c=A,w=1.5,o=1,n=mini?84:170)=>path(seq(n,(_,u)=>f(u)),c,w,o);
 const x=u=>3.8*u-1.9,spin=t*1.6,phase=mod(t*.28,1),hit=(v,r=3)=>point(v,H,r,1,'circle',false,2),dotAt=(f,u)=>hit(f(u),4);
 const disk=(r,y=0,c=M,o=.5)=>ring(V(0,y),r,V(0,1),c,.9,o);
 const base=(y=0,z=0)=>line(V(-1.95,y,z),V(1.95,y,z),M,1,.65);
 const graph=(f,c=A)=>{curve(f,c,1.8);dotAt(f,phase)};
 const scan=(u,z=0)=>line(V(x(u),-1.1,z),V(x(u),1.1,z),H,1,.75);
 const note=(v,c=A,r=3)=>point(v,c,r,1,'square');
 const wave=u=>sin(12*u-spin)+.27*sin(31*u+t);
 switch(j){
 case 0:{
 const f=(u,l)=>V(x(u),sin(10*u+spin+l*a*TAU),l*b*2-b);
 run(45,(i,u)=>line(f(u,0),f(u,1),I,.85,.5));graph(u=>f(u,0));graph(u=>f(u,1),I);break}
 case 1:run(15,(i,u)=>{let r=1.4-.8*u*b,y=.12+1.15*(mod(u*2-t*.5,1)<.05+.85*a?1:.1),z=x(u);
 path([V(-r,-y,z),V(-r,y,z),V(r,y,z),V(r,-y,z)],i===0?H:y>.5?A:I,1.2,1-u*.68,null,true)});break;
 case 2:base();run(2,i=>graph(u=>{let q=18*u-spin+i*TAU*b;return V(x(u),(.2+a)*sin(q),(.2+a)*cos(q))},i?I:A));break;
 case 3:{let f=u=>sin(9*u+t);base();graph(u=>V(x(u),f(u),-.7),M);graph(u=>V(x(u),mix(f(u),2/PI*Math.asin(sin(f(u)*(1+8*a))),b),.7));break}
 case 4:{let n=4+round(a*32);base();curve(u=>V(x(u),wave(u),-.4),M,1,.6);
 graph(u=>{let l=floor(u*n)/n;return V(x(u),mix(wave(l),wave(l+1/n),Math.pow(mod(u*n,1),1/(b+.01))),.36)});break}
 case 5:{let n=2+round(5*a);disk(1.2);graph(u=>polar(TAU*n*u,1.2+.49*cos(TAU*(n+1)*u+t),(.25+b)*sin(TAU*(n+1)*u+t)));break}
 case 6:{let f=u=>sin(15*u+t)+a-.5+b*.6*sin(37*u-t);base();curve(u=>V(x(u),f(u),0));run(90,(i,u)=>{if(f(u)*f(u+1/89)<0){line(V(x(u),0,-1),V(x(u),0,1),I);hit(V(x(u)))}});break}
 case 7:{let n=2+round(6*b);run(6,(i,u)=>disk(1.5,2.7*u-1.35,D));graph(u=>polar(u*n*TAU-t,1.6*exp(-u*(3.1-3*a)),1.4-2.8*u));break}
 case 8:{let f=(u,k)=>V(x(u),sin((12+k*7*a)*u+t+k*b*sin(9*u+t)),k-.5);
 run(60,(i,u)=>line(f(u,0),f(u,1),M,1,.5));curve(u=>f(u,0),I);curve(u=>f(u,1));scan(phase);break}
 case 9:run(13,(i,u)=>{let q=PI*u;curve(v=>polar(q,.2+1.72*v,1.5*Math.min(1,v/(.05+.55*a))*exp(-v*(4-3*b))*(1+.55*cos(t*3-7*u))-.4),i===floor(phase*13)?H:A,1.4,.85,38)});break;
 case 10:base(-.9);run(24,(i,u)=>{let X=x(u**(1+b)),v=V(X,-.9+2.35*(.8+.2*cos(t*3-i*.5))/(1+u*9*a),.38*sin(i+t));line(V(X,-.9),v,I,1.3);note(v,i===0?H:A)});break;
 case 11:run(21,(i,u)=>curve(v=>V(x(v),.68-1.55*gauss((v-.12-.76*a-.1*sin(t-4*u))/(.035+.23*b)),2.65*u-1.32),i===20?A:M,i===20?2:.85,.8,64));break;
 case 12:run(26,(i,u)=>run(14,(k,v)=>{let h=0;for(let l=0;l<3;l++)h+=gauss((u-.12-l*.31-.22*(a-.5)-.08*sin(t+l))/(.18-.13*b))*gauss((v-.5-.22*cos(t+l))/.3);
 point(V(x(u),h*1.75-.6,v*2.7-1.35),h>.8?H:h>.28?A:I,1.4+1.5*h,.85)}));break;
 case 13:graph(u=>polar(u*TAU*4+t*.25,1.3,(u-.5)*b*3));run(4,i=>hit(polar(a*TAU+t*.25,1.3,((i+a)/4-.5)*b*3)));break;
 case 14:disk(.53);run(36,(i,u)=>{let q=i/36*TAU,h=clamp((.55+.45*sin(q*5+t)*cos(q*3-spin)-a)*(1+4*b),0,1);
 path([polar(q,.53),polar(q,1.1+.68*h,h),polar(q+.15,1.1+.68*h,h),polar(q+.15,.53)],h>.8?H:h>.1?A:M,1,.78,null,true)});break;
 case 15:run(2,i=>{let f=u=>gauss((u-.5+(i-.5)*a*.78)/(.07+.28*b));curve(u=>V(x(u),f(u)*1.6-.6,i-.5),i?A:I);});graph(u=>V(x(u),.88*(cos(10*u+t)+cos(10*u+t*(1+3*a)))*gauss((u-.5)/(.15+.3*b)),.95),H);break;
 case 16:{let sum=0,m=0;run(21,(i,u)=>{let h=(.3+.7*abs(sin(t+9*u)))*gauss((u-a)/(.18+b*.65));sum+=h;m+=x(u)*h;line(V(x(u),-.7),V(x(u),h*1.6-.7),I,2)});base(-.7);let v=V(m/sum,-.7);hit(v,5);path([add(v,V(-.25,-.4)),v,add(v,V(.25,-.4))],A,2);break}
 case 17:run(13,(i,u)=>{let v=V(x(u),-.85);for(let k of [-1,1]){let w=add(v,V(.09*k,1.9*exp(-b*u*2),k*u*(.3+a)*(1+.22*sin(t+i))));line(v,w,k>0?A:I,1.25);point(w,k>0?H:I,2)}});break;
 case 18:run(13,(i,u)=>{let w=.03+u*.44*a;curve(v=>V(x(v),1.65*gauss((v-.5-.25*sin(t-u))/w)*exp(-b*u*2)-.64,2.8*u-1.4),i===0?H:A,1.1,1-u*.55)});break;
 case 19:run(7,(i,u)=>run(7,(k,v)=>{let f=(l,r)=>V((l-3)*.47,(r-3)*b*.44+.23*sin(t+l*a+r),.39*(r-3)+.12*(l-3));let z=f(i,k);if(i)line(z,f(i-1,k),M,1,.6);if(k)line(z,f(i,k-1),M,1,.6);point(z,mod(k*7+i-floor(t*4),12)===0?H:A,2.8)}));break;
 case 20:base();run(8,i=>{let n=i%3===0?1+round(7*a):1;run(n,k=>{let u=(i+k/n)/8;line(V(x(u),n>1?.5:0),V(x(u+(.1+.86*b)/(8*n)),n>1?.5:0),A,4);line(V(x(u),-.4),V(x(u),.8),M,.7,.5)})});scan(phase);break;
 case 21:run(2,i=>{let f=q=>rotate(polar(q,1.47),V(1,0,0),i?.84:-.84);curve(u=>f(u*TAU),i?I:A);let v=f(i?-t*(.5+3*a)+b*TAU:t);line(V(),v,i?I:A,2);hit(v,5)});break;
 case 22:scan(phase,.65);run(16,(i,u)=>{let v=V(x(u),-.5,-.6),w=V(x(u)+(i%2?.2*a:0),i%4===0?b+.32:.25,.65);line(v,w,M);point(v,I,2);note(w,i===floor(phase*16)?H:A,4)});break;
 case 23:run(6,(i,u)=>{let z=u*2.7-1.35;base(-.8,z);run(8,k=>{let q=mod(k+i*a*2-t*1.6,8)/8;line(V(x(q),.48*sin(k*2)+(u-.5)*b*1.6,z),V(x(q)+.21,.48*sin(k*2)+(u-.5)*b*1.6,z),q<.1?H:i===0?A:I,3)})});break;
 case 24:run(12,(i,u)=>{let v=V(x(u),0);line(add(v,V(0,0,-1)),add(v,V(0,0,1)),M);run(8,k=>{let h=mod(t*.6+hash(i+12*k),1),pass=hash(i+33*k)<a+(u-.5)*(b-.5);point(V(x(u),pass?1.5-3*h:abs(1.5-3*h),k*.24-.84),pass?A:I,2.4)})});break;
 case 25:run(9,(i,u)=>{let y=1.2-2.4*u,z=u*2.6-1.3;base(y,z);run(5,k=>{let q=mod(k*.2+u*(1-b)-t*.14,1);line(V(x(q),y,z),V(x(Math.min(1,q+.02+a*.24)),y,z),k===0?H:A,3)})});break;
 case 26:run(6,(i,u)=>{let n=4+round(14*b),f=q=>V((i%3-1)*1.25+.51*cos(q),.65-floor(i/3)*1.3+.51*sin(q),0);curve(q=>f(q*TAU),M,1,.8,40);run(n,k=>point(f(k*TAU/n),I,1.7));let v=f(t*(1+u*a));line(f(0).map((w,k)=>k?w:w-.51),v,A,1.6);hit(v)});break;
 case 27:base(1.2);run(15,(i,u)=>{let q=(.18+.75*b)*sin(t*(1.9+u*a)),v=V(x(u),1.2-2.3*cos(q),2.3*sin(q));line(V(x(u),1.2),v,I);point(v,abs(q)<.1?H:A,3.8)});break;
 case 28:{let levels=2+round(4*a);let branch=(u,w,l)=>{let v=V(x(u),1.3-2.6*l/levels,l*.24-.7);if(l<levels)for(let k of [-1,1]){let q=branch(u+k*w*(.15+.18*b),w/2,l+1);line(v,q,M,1)}point(v,l===floor(phase*(levels+1))?H:A,2.6);return v};branch(.5,1,0);hit(V(0,1.3-2.6*phase,levels*phase*.24-.7),4);break}
 case 29:disk(1.45);run(32,i=>point(polar(TAU*i/32,1.45),I,2));curve(u=>polar(TAU*(b+u*(.04+.95*a)),1.45,.32),A,3);hit(polar(TAU*(b+phase*(.04+.95*a)),1.45,.32),5);break;
 case 30:base(1.05);run(24,(i,u)=>{let q=s.y[i],v=V(x(u),1.05-2*cos(q),2*sin(q));line(V(x(u),1.05),v,I);point(v,i===0?H:A,3.8);if(i)line(v,V(x((i-1)/23),1.05-2*cos(s.y[i-1]),2*sin(s.y[i-1])),M,.7)});break;
 case 31:run(24,(i,u)=>{let y=2.7*u-1.35+.6*Math.tanh(s.y[i]);disk(.8+.24*cos(PI*u),y,i===23?H:A,.8);point(V(0,y),I,2)});break;
 case 32:{let rods=s.y.map((q,i)=>[V(x(i/23),cos(q),sin(q)),V(x(i/23),-cos(q),-sin(q))]);rods.forEach(([l,r],i)=>{line(l,r,I);if(i){line(l,rods[i-1][0],A,2);line(r,rods[i-1][1],A,2)}});hit(rods[0][0]);break}
 case 33:base(-1);run(24,(i,u)=>{let v=V(x(u),Math.tanh(s.y[i])*1.15,.42*sin(t+i));line(V(x(u),-1),v,M,1.3);note(v,abs(s.y[i])>.7?H:A,3.3)});break;
 case 34:run(5,(k,v)=>{let f=u=>V(x(u),.75+1.62*Math.tanh(s.y[round(u*23)]),v*2-1);curve(f,k===2?A:I,1.4,.85,24);hit(f(.5+.39*sin(t*1.3)))});break;
 case 35:run(24,(i,u)=>{let z=i%3*.56-.56;line(V(x(u),-1.12,z-.24),V(x(u),-1.12,z+.24),I,3);point(V(x(u),-1.03+Math.min(2.6,s.y[i]),z),s.y[i]<.14?H:A,4)});break;
 case 36:run(24,(i,u)=>{let q=PI*u;disk((1.3+.45*Math.tanh(s.y[i]))*sin(q),1.35*cos(q),i===12?H:A,.82)});break;
 case 37:base();run(24,(i,u)=>{let v=V(x(u)+.45*Math.tanh(s.y[i]),0,0);ring(v,.45,V(1),A,1,.75,24)});wireSphere(V(1.35*sin(t)),.23,H);break;
 case 38:run(24,(i,u)=>{let r=Math.tanh(s.y[i]),y=u*2.7-1.35;path([V(r-.89,y,-.7),V(r+.89,y,-.7),V(r+.89,y,.7),V(r-.89,y,.7)],abs(s.v[i])>1.3?H:A,1,.8,null,true)});break;
 case 39:run(24,i=>{let v=V((i%6-2.5)*.62,0,(floor(i/6)-1.5)*.83);ring(v,.28,V(0,1),M,1,.65,26);let w=add(v,polar(s.y[i],.28));line(v,w,A,1.8);point(w,H,2.2)});break;
 default:{
 if(j===40)for(let k of [-1,1])wireSphere(V(1.25*k),.15,k>0?H:A);
 if(j===41||j===45)box();
 if(j===42){disk(.16+1.12*a,0,H);run(16,i=>line(polar(i*TAU/16,.16+1.12*a),polar(i*TAU/16,1.65),M,.75,.7))}
 if(j===43)for(let k of [-1,1]){let r=k*(.34+.84*b);line(V(r,-1.5),V(r,1.5),M);ring(V(r),.57,V(0,1),I)}
 if(j===44){wireSphere(V(),.18,H);disk(1.7)}
 if(j===45){let k=PI*(1+round(5*a))/1.6;for(let i=-6;i<=6;i++){let r=(i*TAU-mod(t,TAU))/k;if(abs(r)<1.6)ring(V(r),1,V(1),M,1,.58)}}
 if(j===46)disk(.25,-1.5,H);
 if(j===47){disk(1.8);wireSphere(V(),.08,H)}
 if(j===48)for(let k of [-1,1])ring(V(k*1.9,-k*.4),.52,V(1),k>0?I:A);
 if(j===49)run(14,(i,u)=>curve(q=>V(x(q),-1.24+.17*cos(3*x(q)+x(u)),x(u)),M,.8,.55,32));
 for(const [i,o] of s.particles.entries()){
 let c=i%23===0?H:o.side>0?A:I;
 if(j===42&&o.x[1]<0)c=H;
 if(j===49&&o.x[1]<-1)c=M;
 if(j!==47&&i%2===0)path(o.trail,c,.9,.45);
 point(o.x,c,i%23?1.65:2.9,.94)
 }
 }}
 metrics([[current().controls[0].label,p.a+'%'],[current().controls[1].label,p.b+'%'],['Rate',fmt(p.speed/100,2)+'×'],['Time',fmt(t,1)+' s']])
}
const initializers=studies.map((_,j)=>()=>initialize(j)),steppers=studies.map(()=>advance),renderers=studies.map(()=>drawNew),actions=studies.map((_,j)=>s=>{
 if(j<30){s.t+=1.2;s.kick=1}
 else if(j<40){for(let i=0;i<24;i++)s.v[i]+=j===35?2:2.7*cos(i*.45)}
 else {s.kick=1;impulse(s.particles,1.55);if(j===47)for(let o of s.particles)o.x=mul(randomDir(),.03)}
});

const STEP=1/120;
let lastRender=-Infinity;
function tick(now){if(!host.isConnected||!visibleNow){last=now;return}let dt=clamp((now-last)/1000,0,.065);last=now;if(playing&&!held){acc+=dt*rate;while(acc>=STEP){steppers[idx](sim,current().p,STEP);time+=STEP;frame++;acc-=STEP}}
if(now-lastRender>(mini?(query.has('thumb')?110:30):reduced?30:14)&&W>0&&H>0){lastRender=now;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);primitives=[];labels=[];
 if(host.geometry)host.geometry.length=0
 host.motionTime=sim.t
 host.cv=controlSignal(current().id,current().p,host.motionTime)
 setupProjection();renderers[idx](sim,current().p);drawAll();audioEngine?.update();host.onFrame?.();$('clock').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+fmt(mod(time,60),1).padStart(4,'0')}
if(!query.has('thumb'))requestAnimationFrame(tick)}

const query=params,mini=query.has('mini'),embedded=true;
const audioEngine=query.has('thumb')?null:createSound({
  $,host,camera,current,
  transport:{
    get playing(){return playing},
    get held(){return held},
    resume(){playing=true;held=false;syncTransport();updateControls()}
  },
  getSimulation:()=>sim,
  getTime:()=>time,
  getImpulses:()=>[]
});

let visibleNow=true;
root.classList.toggle('mini',mini);
root.classList.toggle('embed',embedded);
if(reduced||query.has('paused'))playing=false;
const startId=query.get('id')||'DEFAULT_STUDY';
readTheme();resize();navigate(Math.max(0,studies.findIndex(x=>x.id===startId)));syncTransport();
host.instrument={
 preview(){
  if(!query.has('thumb'))return
  playing=false
  tick(performance.now())
  return canvas.toDataURL()
 },
 sound(on){if(!audioEngine||audioEngine.enabled()===on)return;if(on)audioEngine.startAudio(false);else audioEngine.mute()},
 volume(g){$('loudness').value=g;$('loudness').oninput?.()},
 rate(v){rate=v}, view(y,p,z){Object.assign(camera,{yaw:y,pitch:p,zoom:z});syncCam()},
 
 paint(p){for(const [k,v] of Object.entries({ground:p.paper,ink:p.ink,muted:p.mid,dim:p.mid,rule:p.hair,panel:p.soft,active:p.blue,head:p.red,focus:p.red}))root.style.setProperty('--'+k,v);readTheme()},
 show(v){if(v===visibleNow)return;visibleNow=v;if(v){last=performance.now();if(!query.has('thumb'))requestAnimationFrame(tick)}},
 play(v){playing=v;syncTransport()},
 slider(){return $('behavior').querySelector('input[type=range]')},
 state(){return {panX:camera.panX,panY:camera.panY,yaw:camera.yaw,pitch:camera.pitch,zoom:camera.zoom,projection:camera.projection,params:clone(current().p),playing}},
 restore(v){if(!v)return;for(const [k,val] of Object.entries(v.params)){if(!Object.hasOwn(current().p,k))continue;if(typeof val==="number"&&Math.abs(val)<=10000||typeof val==="boolean"||typeof val==="string"&&val.length<64||Array.isArray(val)&&val.length<=256&&val.every(Number.isFinite))current().p[k]=val};Object.assign(camera,{panX:v.panX||0,panY:v.panY||0,yaw:v.yaw,pitch:v.pitch,zoom:v.zoom,projection:v.projection});playing=v.playing;buildControls();syncCam();syncTransport()}
};
if(!query.has('thumb'))requestAnimationFrame(tick);

host.instrument.stop=()=>{visibleNow=false;audioEngine?.detach();monitor.disconnect()};
};

export { mountSeries };
