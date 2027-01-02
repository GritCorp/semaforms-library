import { mixPanel } from './ui/mixer.js';
import { stripSettings } from './audio/mixer.js';
import { mountPresque } from './elements/presque.js';
import { dialoguePanel, dialogueFooter, enginePicker } from './ui/dialogue.js';
import { mountKits } from './ui/kits.js';
import { mountPercussion } from './elements/percussion.js';
import { beatControls } from './ui/beat-controls.js';
import { letters } from './core/patterns.js';
import { makeOlive } from './core/olive.js';
import { openingComposition } from './core/opening.js';
import { makeTriptychComposition } from './core/triptych.js';
import { masterControls } from './ui/master.js';
import { ensembleSettings } from './audio/ensemble.js';
import { effectsPanel } from './ui/effects.js';
import { delaySettings } from './audio/delay.js';
import { isSequencer, ringSettings } from './core/performance.js';
import { isHit } from './elements/signal-math.js';
import { mountFaces } from './ui/faces.js';
import { stageView } from './ui/scene.js';
import { items, filterShelf } from './elements/catalog.js';
import { mountSpace } from './elements/space.js';
import { mountMatter } from './elements/matter.js';
import { mountSeries } from './elements/series.js';
import { spectralAssignments, spectralMaterials, spectralMaterial } from './audio/spectral.js';
import { chaoticAssignments, chaoticPresets, chaoticPreset, chaoticSeed } from './audio/chaotic.js';
import { sharedAudio, clearReturns, monitorReturns } from './audio/master.js';
import { jiSpan, jiIntervals, initDrift } from './core/tuning.js';
import { record, serializeComposition, parseComposition } from './core/composition.js';
import { initThemes } from './ui/themes.js';
import { initRecorder } from './ui/recorder.js';

const $=id=>document.getElementById(id),stage=$('stage'),world=$('world'),tray=$('tray'),family=$('family'),clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),el=(p,t,c='')=>{let e=document.createElement(t);e.className=c;p.append(e);return e}
const paths={pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',off:'M11 4L5 9H2v6h3l6 5ZM16 9l6 6m-6 0 6-6',sound:'M11 4L5 9H2v6h3l6 5ZM15 8q4 4 0 8M18 5q7 7 0 14',settings:'M3 7h3m5 0h10M3 17h10m5 0h3M6 5h5v4H6zM13 15h5v4h-5z',close:'M6 6l12 12M6 18 18 6',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',plus:'M4 12h16M12 4v16',minus:'M4 12h16',fit:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',select:'M4 3l16 10-7 1-4 7z',hand:'M6 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v9q0 6-6 6-4 0-6-4l-4-6q0-3 4 0Z',undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',theme:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 3v18m-3-16v14M6 7v10',file:'M6 9l6 6 6-6'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='pause'?4:1.75)+'" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
for(const id of ['select','hand','prev','next','fit','minus','plus','undo','redo'])$(id).innerHTML=icon(id)
$('changes').onclick=()=>{
 const log=$('changeLog')
 log.showModal()
 log.scrollTop=0
}
$('closeChanges').onclick=()=>$('changeLog').close()
$('file').innerHTML+=icon('file')
let activePalette;const pal=()=>activePalette
let paper=false,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,sound=false,pan=false,focus=null,units=[],x=0,y=0,z=1,page=0,history=[],future=[],clock,changed=false
const voiceDemo=!!document.documentElement?.hasAttribute('data-presque')||new URLSearchParams(globalThis.location?.search||'').get('element')==='VOX-01'
const shelfItems=[['presque','VOX-01','Voice','Presque','Two French voices reason, remember and disagree.','Speech amplitude'],...items]
const makers={presque:mountPresque,percussion:mountPercussion,space:mountSpace,matter:mountMatter,series:mountSeries}
const catalog=new Map(shelfItems.map(t=>[t[1],t])),order=['WAV-01','FRQ-05','VOX-01','SPC-01','MEC-07','FLD-04','SEQ-03','PM-01','MEC-03','PHY-04','WAV-08','PRT-01','MEC-01','SIG-10']
const list=[...order.map(i=>catalog.get(i)),...items.filter(t=>!order.includes(t[1]))]
family.add(new Option('Beats','beats'))
family.add(new Option('Spectral','spectral'))
family.add(new Option('Chaotic','chaotic'))
for(const f of new Set(shelfItems.map(t=>t[2])))family.add(new Option(f,f))
const previews=new Map()
function thumbnail(parent,id){
 const key=paper+':'+id
 if(!previews.has(key)){
  const host=mount(parent,id,true)
  try{previews.set(key,host.instrument.preview())}
  finally{host.instrument.stop();host.remove()}
 }
 const img=el(parent,'img')
 img.alt='';img.draggable=false;img.src=previews.get(key)
}
function mount(parent,id,thumb=false){
 const u=el(parent,'sf-unit');makers[catalog.get(id)[0]](u,new URLSearchParams({id,mini:1,...thumb?{thumb:1}:{}}));u.instrument.paint(pal())
 return u
}
function shelf(){ family.options[0].textContent=innerWidth<750?'All':'All families'
 tray.replaceChildren()
 const all=family.value==='beats'?[catalog.get('SEQ-03'),catalog.get('PM-01')]:filterShelf(list,family.value,spectralAssignments,chaoticAssignments),n=Math.max(2,Math.floor(tray.clientWidth/(innerWidth<750?89:123))),pages=Math.ceil(all.length/n)
 page=(page+pages)%pages;$('total').textContent=all.length
 $('next').disabled=$('prev').disabled=pages<=1
 all.slice(page*n,page*n+n).forEach(t=>{
 const b=el(tray,'button','tile');b.title=t[3]+' · '+t[1]+' — Drag or tap to add';b.setAttribute('aria-label','Add '+t[3]);thumbnail(b,t[1]);el(b,'span').textContent=t[3]
 b.onpointerdown=e=>{
 if(e.button)return
 let ghost
 gesture(e,m=>{if(!ghost&&Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)>5){ghost=el(document.body,'div','ghost');ghost.textContent=t[3]}if(ghost)Object.assign(ghost.style,{left:m.clientX+'px',top:m.clientY+'px'})},m=>{
 ghost?.remove();if(!m)return
 let r=stage.getBoundingClientRect()
 if(ghost&&m.clientY<r.top)return
 insert(t[1],ghost?[(m.clientX-x)/z,(m.clientY-r.top-y)/z]:null)
 })
 };b.onclick=e=>{if(!e.detail)insert(t[1])}
 })
}
family.onchange=()=>{page=0;shelf()};$('prev').onclick=()=>{page--;shelf()};$('next').onclick=()=>{page++;shelf()}
function gesture(e,move,end){
 const b=e.currentTarget;b.setPointerCapture(e.pointerId)
 b.onpointermove=m=>{if(e.pointerId===m.pointerId)move(m)}
 b.onlostpointercapture=()=>{if(b.onpointermove)finish(null)}
 function finish(m){b.onpointermove=b.onlostpointercapture=b.onpointerup=b.onpointercancel=null;end(m)}
 b.onpointerup=finish;b.onpointercancel=()=>finish(null)
}
function project(){
 world.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';stage.style.backgroundPosition=x+'px '+y+'px';const step=24*z*(z<.48?3:1);stage.style.backgroundSize=step+'px '+step+'px';$('percent').textContent=Math.round(z*100)+'%';persist()
}
const cx=()=>stage.clientWidth/2,cy=()=>stage.clientHeight/2-26
function zoom(v,a=cx(),b=cy()){let nz=clamp(v,.08,4);x=a-(a-x)*nz/z;y=b-(b-y)*nz/z;z=nz;project()}
function fit(){
 let l=Math.min(...units.map(u=>u.x)),r=Math.max(...units.map(u=>u.x+u.w)),t=Math.min(...units.map(u=>u.y)),b=Math.max(...units.map(u=>u.y+u.shift+u.box.offsetHeight))
 z=units.length?clamp(Math.min((stage.clientWidth-48)/(r-l),(stage.clientHeight-100)/(b-t)),.08,1.35):1
 x=cx()-(units.length?(l+r)*z/2:0);y=cy()-(units.length?(b+t)*z/2:0);project()
}
$('fit').onclick=fit;$('minus').onclick=()=>zoom(z/1.2);$('plus').onclick=()=>zoom(z*1.2);$('percent').onclick=()=>zoom(1)
stage.onwheel=e=>{e.preventDefault();zoom(z*Math.exp(-e.deltaY*.0017),e.clientX,e.clientY-stage.offsetTop)}
const touches=new Map()
function hand(v){pan=v;stage.classList.toggle('panning',v);$('hand').classList.toggle('on',v);$('select').classList.toggle('on',!v)}
$('hand').onclick=()=>hand(true);$('select').onclick=()=>hand(false)
stage.onpointerdown=e=>{if(e.target!==stage&&e.target!==world)return;choose(null);stage.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])}
function pinch(){const [[a,b],[c,d]]=touches.values();return [(a+c)/2,(b+d)/2-stage.offsetTop,Math.max(1,Math.hypot(a-c,b-d))]}
stage.onpointermove=e=>{let p=touches.get(e.pointerId);if(!p)return;let a=touches.size===2&&pinch();touches.set(e.pointerId,[e.clientX,e.clientY]);if(a){let b=pinch();zoom(z*b[2]/a[2],a[0],a[1]);x+=b[0]-a[0];y+=b[1]-a[1]}else{x+=e.clientX-p[0];y+=e.clientY-p[1]}project()}
stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=e=>touches.delete(e.pointerId)
const layout=innerWidth<750?'small':'large',key=(voiceDemo?'sf.canvas.presque.03.':'sf.canvas.prism.r1.')+layout
const mixer=masterControls({before,persist})
const desk=mixPanel({$,el,before,persist,mixer,choose,thumbnail,all:()=>units,selected:()=>focus})
const beats=beatControls({el,slider,action,before,persist,arrange,connect,update,all:()=>units,rerender,listen:()=>sound&&running,
 addKit(u){const kit=neighbor(u,'PM-01');connect(kit,u.id,u,0,true);choose(kit);fit()},
 addSource(u){const source=neighbor(u,'SEQ-03');connect(u,source.id,source,0,true);rerender(u);fit()}})
function rerender(u){
 u.refreshKits?.()
 controls(u,u.quick,true)
 if(u.expanded&&!u.fxOpen)inspect(u)
 arrange()
}
function bindKit(u){
 if(u.id!=='PM-01')return
 u.host.linked=!!u.input
 const d=u.input?.api.bank?.data
 if(d){
  d.slots.forEach((v,i)=>{if(v)u.api.kit(i)})
  u.api.bind(d.current,d.slots[d.current].length)
 }
}
function attachBank(u){
 const b=u.api.bank
 const targets=()=>units.filter(t=>t.input===u&&t.id==='PM-01')
 u.host.pulse=e=>{
  for(const t of units)if(t.input===u){
   if(t.id==='PM-01')t.api.pulse(e)
   else if(t.api.bank&&t.inputRing===e.i)t.api.bank.external(e.delay)
  }
 }
 u.host.cancelPulses=()=>targets().forEach(t=>t.api.cancel())
 u.host.copyKit=(from,to)=>targets().forEach(t=>t.api.copy(from,to))
 u.host.clearKit=i=>targets().forEach(t=>t.api.clear(i))
 u.host.patternChanged=changed=>{
  u.showPatterns?.()
  if(!changed)return
  rerender(u)
  for(const t of targets())bindKit(t)
  for(const t of units)if(t.face===1)t.refreshInfo()
 }
}
const snapshot=()=>serializeComposition({paper,x,y,z,units,master:mixer.values})
function persist(){clearTimeout(clock);clock=setTimeout(()=>{try{localStorage.setItem(key,snapshot())}catch{$('hint').textContent='Use File to save a copy'}},280)}
function before(){history.push(snapshot());if(history.length>35)history.shift();future=[];buttons()}
function buttons(){desk.sync();$('launch').disabled=!units.length;$('undo').disabled=!history.length;$('redo').disabled=!future.length;$('count').textContent=String(units.length).padStart(2,'0')+' ELEMENT'+(units.length===1?'':'S');$('empty').hidden=!!units.length}
function choose(u){focus=u;desk.highlight();units.forEach(v=>{v.box.classList.toggle('selected',u===v);v.box.style.zIndex=u===v?1:0})}
function position(u){Object.assign(u.box.style,{left:u.x+'px',top:u.y+'px',width:u.w+'px'});u.box.style.setProperty('--height',u.h+'px');u.box.style.setProperty('--depth',(u.w-2)/Math.sqrt(12)+'px')}
function update(u){
 if(isSequencer(u.id)){
  u.host.sequenceRatio=u.ratio
  u.api.rate(u.speed)
  u.api.play(running&&u.transportState==='playing')
  u.syncTransport(running)
  for(const target of units)if(target.input===u)target.applyGain()
  return
 }
 if(u.id==='PM-01')u.host.kitMuted=u.muted
 if(!running||!sound||u.muted)u.host.lastPitchTime=null
 u.host.spectralSpeed=u.speed;u.host.chaoticSpeed=u.speed;u.host.pitchRatio=jiIntervals.find(q=>q.label===u.ratio).mult;u.applyGain();u.api.rate(u.speed);u.api.sound(sound&&!u.muted);u.api.play(running)
 u.syncVolume(sound)

}
function transport(){
 for(const [id,k,name] of [['play',running?'pause':'play',running?'Pause':'Play'],['listen',sound?'sound':'off',sound?'Sound on':'Sound off']]){
 $(id).innerHTML=icon(k);$(id).title=name;$(id).setAttribute('aria-label',name)}
 $('listen').classList.toggle('on',sound);mixer.monitor(sound&&running);monitorReturns(sound&&running);units.forEach(update)
}
$('play').onclick=()=>{running=!running;transport()}
$('listen').onclick=async()=>{if(!sound){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}try{await sharedAudio().resume()}catch{return alert('Enable audio in your browser and retry.')}running=true}sound=!sound;transport();}
document.addEventListener('visibilitychange',()=>{if(document.hidden){sound=false;transport();persist()}})
function slider(parent,name,source,oninput){
 let l=el(parent,'label'),o=el(l,'output');l.append(name)
 const r=el(l,'input');r.type='range';r.setAttribute('aria-label',name)
 function sync(){for(const k of ['min','max','step','value'])r[k]=source[k];r.disabled=!!source.disabled;r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%');o.textContent=source.format?source.format(+r.value):source.labels?.[0]?.querySelector('output')?.textContent||r.value;if(source.format)r.setAttribute('aria-valuetext',o.textContent)}
 r.sync=sync;r.onpointerdown=before;r.onkeydown=e=>{if(e.key.startsWith('Arrow'))before()};r.oninput=()=>{oninput(+r.value);sync();persist()};sync();return r
}
function controls(u,box,quick=false){
 box.replaceChildren()
 if(u.id==='VOX-01')return dialoguePanel(u,box,quick,{el,action,slider,persist,before})
 if(u.id==='PM-01'){if(quick)beats.quick(u,box);else beats.kit(u,box);return}
 const root=u.host.shadowRoot,inputs=[...root.querySelectorAll('#behavior input,#behavior select')]
 const primary=inputs.filter(s=>s.type==='range').slice(0,2)
 for(const s of quick?primary:inputs.filter(s=>!primary.includes(s))){
 const name=s.labels[0].firstChild.textContent
 const send=v=>{s.value=v;s.dispatchEvent(new Event('input'));if(!quick)controls(u,u.quick,true);if(!quick&&isSequencer(u.id))u.refreshSteps?.();if(u.expanded&&quick&&!u.fxOpen)inspect(u)}
 if(s.tagName==='SELECT'){let l=el(box,'label');l.textContent=name;let field=s.cloneNode(true);l.append(field);field.value=s.value;field.onchange=()=>{before();send(field.value);inspect(u);arrange();persist()}}
 else slider(box,name,s,send)
 }
}
function action(p,name,fn){let b=el(p,'button');b.textContent=name;b.onclick=fn;return b}
function arrange(){
 const above=[]
 for(const u of [...units].sort((a,b)=>a.y-b.y)){
  u.shift=0
  for(const v of above){
   if(v.x+v.w<=u.x||u.x+u.w<=v.x||v.y+v.h>u.y)continue
   u.shift=Math.max(u.shift,v.y+v.shift+v.box.offsetHeight+12-u.y)
  }
  u.box.style.top=(u.y+u.shift)+'px'
  if(!u.panel.hidden||!u.infoPanel.hidden||u.shift)above.push(u)
 }
}
// Only a deliberate disclosure click can make room below a card. Never reframe on flip.
function showDetails(u,toggle,panel){
 const dock=$('dock').getBoundingClientRect(),card=u.box.getBoundingClientRect()
 const bottom=(card.right<dock.left||card.left>dock.right?stage.getBoundingClientRect().bottom:dock.top)-8
 const overflow=panel.getBoundingClientRect().bottom-bottom
 const room=toggle.getBoundingClientRect().top-stage.getBoundingClientRect().top-10
 if(overflow>0&&room>0){y-=Math.min(overflow,room);project()}
}
function unfold(u,open){
 u.expanded=!!open
 u.toggle.setAttribute('aria-expanded',String(u.expanded&&!u.fxOpen))
 u.fxButton?.setAttribute('aria-expanded',String(u.expanded&&u.fxOpen))
 u.host.watchFX=u.expanded&&u.fxOpen&&u.fxTab==='density'
 u.host.fxVersion++
 u.panel.hidden=!u.expanded
 if(u.expanded)inspect(u)
}
function ringEditor(u,settings){
 const v=u.api.ring()
 const velocity={min:0,max:100,step:1,value:v.velocity,format:n=>n+'%'}
 slider(settings,'Velocity',velocity,n=>v.velocity=velocity.value=n)
 const grid=el(settings,'div','ringSteps')
 const length={min:25,max:400,step:5,format:n=>n+'%'}
 let index=0
 const field=slider(settings,'Note length',length,n=>{
  v.lengths[index]=length.value=n
  draw()
 })
 field.parentElement.style.gridColumn='1 / -1'
 const accent={min:0,max:100,step:1,value:100,format:n=>n+'%'}
 const strength=slider(settings,'Step accent',accent,n=>{v.accents[index]=n/100;accent.value=n;draw()})
 const label=el(settings,'small','ringCaption')
 function select(i){
  index=i;length.value=v.lengths[i];accent.value=Math.round(v.accents[i]*100);strength.sync();field.sync();draw()
 }
 function draw(){
  for(const [i,b] of Array.from(grid.children).entries()){
   const hit=isHit(i,v.steps,v.hits,v.rotation)
   b.style.opacity=hit?.35+.65*v.accents[i]:1;b.className=hit?'hit':''
   b.setAttribute('aria-pressed',String(i===index))
   b.title='Step '+(i+1)+(hit?' · hit':' · rest')+' · '+v.lengths[i]+'%'
   b.setAttribute('aria-label',b.title)
   b.style.setProperty('--length',Math.min(100,v.lengths[i])+'%')
  }
  label.textContent='Step '+(index+1)+(grid.children[index].className?' · hit':' · rest')+'   /   100% = one step'
 }
 u.refreshSteps=()=>{
  grid.replaceChildren()
  for(let i=0;i<v.steps;i++)action(grid,String(i+1),()=>select(i))
  select(Math.min(index,v.steps-1))
 }
 u.refreshSteps()
 el(settings,'small','ringCaption').textContent='Ring '+letters[u.api.state().params.voice]+' · envelope'
 for(const [k,max] of [['attack',1000],['decay',1000],['sustain',100],['release',2000]]){
  const src={min:0,max,value:v[k],step:k==='sustain'?1:5,format:n=>n+(k==='sustain'?'%':' ms')}
  slider(settings,k[0].toUpperCase()+k.slice(1),src,n=>v[k]=src.value=n)
 }
}
function inspect(u){
 const panel=u.panel;panel.replaceChildren()
 if(u.fxOpen){
  effectsPanel(u,{el,action,slider,before,persist,arrange,showDetails,pal})
  return
 }
 const settings=el(panel,'div','params');controls(u,settings);if(u.api.bank)beats.patterns(u,settings)
 if(u.id==='VOX-01'){
  const tools=el(panel,'div','line')
  const alt=action(tools,'Alternate',()=>u.api.jump('other'))
  u.host.updateAlternate=()=>{alt.hidden=u.api.info().mode==='recorded'||u.api.info().scene>=0};u.host.updateAlternate()
  action(tools,'Duplicate',()=>duplicate(u));action(tools,'Remove',()=>remove(u))
  return
 }
 const ring=u.id==='SEQ-03'?u.api.ring():null
 const tuning=ring??u
 if(ring)ringEditor(u,settings)
 if(u.id==='SEQ-02'){
  const p=u.api.state().params
  el(settings,'small','ringCaption').textContent='Lane '+p.edit+' · event onsets'
  const grid=el(settings,'div','ringSteps')
  u.refreshSteps=()=>{
   grid.replaceChildren()
   const p=u.api.state().params
   for(let i=0;i<p['len'+p.edit];i++){
    const b=action(grid,String(i+1),()=>{before();b.setAttribute('aria-pressed',String(u.api.toggleBeat(i)));persist()})
    b.setAttribute('aria-label','Lane '+p.edit+' beat '+(i+1))
    b.setAttribute('aria-pressed',String(!!p['pat'+p.edit][i]))
   }
  }
  u.refreshSteps()
 }
 for(const [k,l,min,max,step] of [['gain','Volume',0,100,1],['speed','Playback speed',.1,3,.05]]){
 if(u.id==='PM-01'||k==='gain'&&isSequencer(u.id))continue
 if(ring&&k==='speed'){
  el(settings,'small','ringCaption').textContent='Ring '+letters[u.api.state().params.voice]+' · playback and pitch'
  slider(settings,l,{min,max,step,get value(){return ring.speed}},v=>u.api.ringSpeed(v))
  continue
 }
 const src={min,max,step,get value(){return u[k]}};const sliderEl=slider(settings,l,src,v=>{u[k]=v;update(u)});if(k==="gain")u.gainSlider=sliderEl}
 if(spectralAssignments[u.id]){
  const src={min:0,max:2,step:.025,value:u.freezeWindow,format:v=>v===0?'Full flow':(v*1000).toFixed(0)+' ms'};
  const freeze=slider(settings,'Freeze window',src,v=>{src.value=u.freezeWindow=u.host.spectralFreeze=v;persist()});
  freeze.parentElement.style.gridColumn='1 / -1';freeze.title='Full flow or bounded spectral scan (clamped to material length)';
  const st=el(settings,'small');st.style.gridColumn='1 / -1';st.textContent=u.host.spectralStatus||'Sound off';
  if(u.spectralListener)u.host.removeEventListener('spectralstatus',u.spectralListener);
  u.spectralListener=()=>{st.textContent=u.host.spectralStatus||'Sound off / paused'};
  u.host.addEventListener('spectralstatus',u.spectralListener);
 }
 if(chaoticAssignments[u.id]){
  const st=el(settings,'small');st.style.gridColumn='1 / -1';st.textContent=u.host.chaoticStatus||'Sound off';
  if(u.chaoticListener)u.host.removeEventListener('chaoticstatus',u.chaoticListener);
  u.chaoticListener=()=>{st.textContent=u.host.chaoticStatus||'Sound off / paused'};
  u.host.addEventListener('chaoticstatus',u.chaoticListener);
 }
 const pitch={min:-jiSpan,max:jiSpan,step:1,value:jiIntervals.findIndex(q=>q.label===tuning.ratio)-jiSpan,format:v=>jiIntervals[v+jiSpan].label}
 const control=slider(settings,'Transpose',pitch,v=>{pitch.value=v;tuning.ratio=jiIntervals[v+jiSpan].label;if(u.id==='SEQ-02')u.host.sequenceRatio=tuning.ratio;if(!ring)u.host.pitchRatio=jiIntervals[v+jiSpan].mult})
 control.parentElement.style.gridColumn='1 / -1'
 control.title='Just intonation · Double-click to reset to 1:1'
 control.ondblclick=()=>{before();control.value=0;control.oninput()}
 for(const [k,label,min,max,step,reset,format] of [
  ['driftSpeed','Drift speed',.01,2,.01,.10,v=>v.toFixed(2)+' Hz'],
  ['driftAmplitude','Drift amplitude',0,100,.1,0,v=>v?'±'+v.toFixed(1)+' ¢':'0 ¢']
 ]){
  const src={min,max,step,value:tuning[k],format}
  const input=slider(settings,label,src,v=>{src.value=tuning[k]=v;if(!ring)u.host[k]=v})
  input.parentElement.style.gridColumn='1 / -1'
  input.title=(k==='driftSpeed'?'Pitch drift cycles per second':'Maximum pitch deviation in cents')+' · Double-click to reset'
  input.ondblclick=()=>{before();input.value=reset;input.oninput()}
 }
 const tools=el(panel,'div','line')
 for(const [id,label] of [['excite','Trigger'],['resetCam','Reset camera'],['restart','Restart']]){
 if(id==='restart'&&isSequencer(u.id))continue
 const s=u.host.shadowRoot.getElementById(id);if(s)action(tools,label,()=>{before();s.click();if(id==='excite'&&chaoticAssignments[u.id])u.host.chaoticImpulse=(u.host.chaoticImpulse||0)+1;persist()})}
 action(tools,'Duplicate',()=>duplicate(u));action(tools,'Remove',()=>remove(u))
}
const stageShow=stageView(()=>units,pal,$('listen'),$('play'))
$('launch').onclick=stageShow
function relations(){units.forEach(u=>{bindKit(u);u.refreshInfo()
 if(u.expanded&&(u.api.bank||u.id==='PM-01')&&!u.fxOpen)inspect(u)
})}
function neighbor(u,id){
 let left=u.x+u.w+22,top=u.y
 while(units.some(v=>Math.abs(v.x-left)<v.w-1&&Math.abs(v.y-top)<v.h-1))top+=u.h+18
 return create({id,x:left,y:top,w:u.w,h:u.h})
}
function add(u,id){before();const v=neighbor(u,id);choose(v);relations();fit();persist()}
function connect(u,id,source,ring=0,recorded=false){
 if(!recorded)before()
 if(u.api.bank&&source){
  for(let t=source;t;t=t.input)if(t===u){alert('Choose a sequencer outside this trigger path.');return}
 }
 if(u.id==='PM-01')u.api.cancel()

 u.inputRing=ring
 let added=false
 u.input=id?(source||units.find(v=>v.id===id&&u!==v)):null
 if(id&&!u.input){u.input=neighbor(u,id);added=true}
 u.applyGain();relations();if(added)fit();persist()
}
function engineGuide(u,engine){
 const dialog=$('engineGuide')
 dialog.replaceChildren()
 action(dialog,'Close ×',()=>dialog.close()).className='guideClose'
 el(dialog,'div','caption').textContent=u.id+' / '+u.name
 el(dialog,'h2').textContent=engine
 const spectral=engine==='Spectral Matter',chaotic=engine==='Chaotic Matter'
 const supported=spectral?spectralAssignments:chaotic?chaoticAssignments:null
 const steps=u.id==='PM-01'?[
  'Use Connect to send every Euclidean ring to the corresponding kit voice. Tap a membrane to hear its voice. The speaker adjusts only that voice.',
  'Choose a model and adjust its timbre, envelope and sample mix. Each pattern recalls all voices and mixer settings. Canvas FX and output level stay shared.'
 ]:spectral?[
  'The engine follows the changing pitches, levels and noise of an analysed sound. Each object shapes a different part of that sound.',
  'On the Instrument face, choose VHS, Air, Friction, Cello or Trombone. Enable Sound, then move the two sliders below the drawing.',
  'Open Controls and shorten Freeze window to repeat a small region of the sound. Set it back to Full flow to hear the entire trajectory. Choose Classic under Material to switch engines.'
 ]:chaotic?[
  'A nonlinear system generates a continuous voice. Small changes in the object’s motion can alter the sound over time.',
  'Enable Sound and try the presets on the Instrument face. Open Controls and press Trigger to disturb the system, then listen as it settles.',
  'Adjust Playback speed to change the rate of motion. Choose Classic in the preset menu to return to the original voice.'
 ]:[
  'Classic is available on every element. Depending on the instrument, its movement shapes oscillators, resonances, noise or discrete events.',
  'Enable Sound and move the two sliders below the drawing. In Controls, try a different tuning ratio. Raise Drift amplitude and change Drift speed to hear the pitch move around that interval.',
  'For rhythmic control, open Information and choose Connect. Euclidean Rings gates the level. Phase Loom varies it continuously.'
 ]
 for(const line of steps)el(dialog,'p').textContent=line
 el(dialog,'div','caption').textContent='Compatible instruments'
 el(dialog,'p').textContent=u.id==='PM-01'?'PM-01 · Percussive Matter':supported?items.filter(t=>Object.hasOwn(supported,t[1])).map(t=>t[3]).join(' · '):'All '+items.length+' Canvas instruments'
 action(dialog,'Return to '+u.name,()=>{dialog.close();u.flip(-1)}).className='accent'
 dialog.showModal()
}
function create(data){
 const u={w:354,h:364,gain:40,muted:false,speed:1,...data,input:null}
 if(!Number.isInteger(u.inputRing)||u.inputRing<0||u.inputRing>15)u.inputRing=0
 if(!jiIntervals.some(q=>q.label===u.ratio))u.ratio='1:1'
 u.name=catalog.get(u.id)[3];const box=u.box=el(world,'article');position(u)
 const bar=el(box,'div','bar'),frame=el(box,'div','frame')
 const heading=el(frame,'div','heading')
 el(heading,'span','num').textContent=String(units.length+1).padStart(2,'0')
 el(heading,'b').textContent=u.name
 const close=action(heading,'',()=>remove(u));close.title='Remove '+u.name;close.setAttribute('aria-label',close.title);close.innerHTML=icon('close')
 // Older compositions stored these four settings once on the sequencer.
 if(u.id==='SEQ-03'){
  const voices=u.state?.params?.voices
  if(Array.isArray(voices))u.state.params.voices=voices.map(v=>ringSettings(v,u))
  Object.assign(u,{speed:1,ratio:'1:1',driftSpeed:.1,driftAmplitude:0})
 }
 u.host=mount(frame,u.id)
 if(!isSequencer(u.id))u.host.strip=stripSettings(data.strip)
 u.host.saveCamera=persist
 u.host.inputPitch=()=>u.id==='PM-01'?1:u.input?.host.ringPitches?.[u.inputRing]??1
 initDrift(u);u.api=u.host.instrument;u.api.restore(u.state)
 if(spectralAssignments[u.id]){
  u.material=u.host.spectralMaterial=spectralMaterial(u.id,u.material);
  u.freezeWindow=u.host.spectralFreeze=clamp(Number.isFinite(u.freezeWindow)?u.freezeWindow:0,0,2);
 }
 if(chaoticAssignments[u.id]){
  u.chaoticPreset=u.host.chaoticPreset=chaoticPreset(u.id,u.chaoticPreset,!!u.state);
  u.chaoticSeed=u.host.chaoticSeed=chaoticSeed(u.chaoticSeed);
 }
 if(!u.state&&u.id!=='PM-01'&&u.id!=='VOX-01'){let v=u.api.state();u.api.view(v.yaw,v.pitch,v.zoom*(u.id==='SPC-01'?.82:u.id==='SEQ-03'?.99:1.09))}
 if(u.id==='VOX-01'){u.host.canvasZoom=()=>z;u.host.editCamera=before;enginePicker(u,heading,close)}
 u.quick=el(frame,'div','quick');controls(u,u.quick,true)
 if(u.api.bank){
  attachBank(u)
  beats.strip(u,el(frame,'div','beatStrip'))
 }
 if(u.id==='PM-01'){
  u.host.refreshKit=()=>rerender(u)
  u.host.editCamera=before
 }
 // The compact material selector stays visible independently of Controls.
 // It uses the original footer height so diagrams keep their available space.
 const hasMaterial=spectralAssignments[u.id]||chaoticAssignments[u.id]
 const footer=el(frame,'div',hasMaterial?'withFX material-footer':'withFX')
 if(u.id==='VOX-01')dialogueFooter(u,footer,{action})
 if(u.id==='PM-01')mountKits(u,footer,{el,action,before,persist,listen:()=>sound&&running})
 if(spectralAssignments[u.id]){
  const label=el(footer,'label');label.textContent='Material';Object.assign(label.style,{display:'flex',alignItems:'center',gap:'4px',paddingLeft:'12px',minWidth:'0',flex:'1'});
  const select=el(label,'select');select.setAttribute('aria-label','Spectral material');Object.assign(select.style,{height:'30px',minWidth:'0',maxWidth:'100%',flex:'1',fontSize:'11px'});
  for(const [id,m] of Object.entries(spectralMaterials))select.add(new Option(id==='mechanism'?'VHS':m.title.split(' · ')[0],id));
  select.add(new Option('Classic','legacy'));select.value=u.material;
  const hint=()=>{select.title=spectralMaterials[u.material]?.title||'Classic engine'};hint();
  select.onchange=()=>{before();u.material=u.host.spectralMaterial=select.value;hint();persist()};
 }
 if(chaoticAssignments[u.id]){
  const label=el(footer,'label');label.textContent='Chaotic';Object.assign(label.style,{display:'flex',alignItems:'center',gap:'4px',paddingLeft:'12px',minWidth:'0',flex:'1'});
  const select=el(label,'select');select.setAttribute('aria-label','Chaotic preset');Object.assign(select.style,{height:'30px',minWidth:'0',maxWidth:'100%',flex:'1',fontSize:'11px'});
  for(const id of chaoticAssignments[u.id])select.add(new Option(chaoticPresets[id].name,id));
  select.add(new Option('Classic','legacy'));select.value=u.chaoticPreset;
  const hint=()=>{select.title=chaoticPresets[u.chaoticPreset]?.text||'Classic engine'};hint();
  select.onchange=()=>{before();u.chaoticPreset=u.host.chaoticPreset=select.value;hint();persist()};
 }
 function disclose(fx){
  const open=!u.expanded||!!u.fxOpen!==fx
  u.fxOpen=fx
  choose(u);unfold(u,open);arrange()
  if(open)showDetails(u,fx?u.fxButton:u.toggle,u.panel)
  persist()
 }
 if(isSequencer(u.id)){
  u.transportState=['stopped','paused'].includes(data.transportState)?data.transportState:'playing'
  u.muted=false
  u.fxOpen=false
  delete u.ensemble
  delete u.delay
 }else{
 u.ensemble=u.host.ensemble=ensembleSettings(data.ensemble)
 u.delay=u.host.delay=delaySettings(data.delay)
 u.fxTab=data.fxTab==='delay'?'delay':'density'
 u.host.delayTempo=()=>u.input?.host.ringTempos?.[u.inputRing]??u.host.tempo??0
 u.host.delayVersion=0
 u.host.fxVersion=0
 u.fxOpen=!!data.fxOpen
 const fx=u.fxButton=action(footer,'FX',()=>disclose(true))

 fx.className='fxTab'
 fx.classList.toggle('fxActive',u.ensemble.enabled||u.delay.enabled)
 fx.setAttribute('aria-label','FX for '+u.name)
 }
 const toggle=u.toggle=action(footer,'',()=>disclose(false))
 toggle.className='disclose'
 toggle.innerHTML=icon('settings')+'Controls<span>⌄</span>'
 toggle.setAttribute('aria-label','Controls for '+u.name)
 u.panel=el(box,'section','details');u.panel.setAttribute('aria-label',u.name+' parameters')
 if(u.id==='VOX-01')u.host.rebuildPresque=()=>{
  desk.sync();u.fxOpen=false;u.fxButton.hidden=u.api.info().mode==='device'
  controls(u,u.quick,true);unfold(u,u.expanded);arrange()
 }
 mountFaces(u,bar,frame,{before,persist,update,arrange,choose,showDetails,catalog,connect,add,engineGuide,all:()=>units,pal,stage:stageShow})
 box.append(u.panel)
 unfold(u,u.expanded)
 const size=el(box,'div','size');size.title='Resize'
 box.addEventListener('pointerdown',e=>{choose(u);if(e.composedPath().includes(u.host))before()},true)
 box.addEventListener('pointerup',persist)
 for(const target of [bar,heading,size])target.onpointerdown=e=>{
 if(e.target.closest('button,select'))return
 before();const {x:a,y:b,w,h}=u
 gesture(e,m=>{let dx=(m.clientX-e.clientX)/z,dy=(m.clientY-e.clientY)/z
 if(target!==size){u.x=a+dx;u.y=b+dy}else{u.w=clamp(w+dx,290,1300);u.h=clamp(h+dy,245,1100)}
 position(u);if(target===size&&u.face===1)u.measureInfo();u.box.style.top=(u.y+u.shift)+'px'},()=>{arrange();persist()})}
 units.push(u);arrange();buttons();update(u);return u
}
function insert(id,at){
 before();hand(false);const touch=stage.clientWidth<600
 if(!at&&z<.7)zoom(.88)
 const a=at||[(cx()-x)/z,(cy()-y)/z],w=touch?310:354,h=touch?310:364
 let left=a[0]-w/2,top=a[1]-h/2;if(!at){while(units.some(v=>Math.abs(v.x-left)<16&&Math.abs(v.y-top)<16)){left+=32;top+=44}}top=Math.max(top,(5-y)/z);const u=create({id,x:left,y:top,w,h,...id==='VOX-01'?{gain:82}:{}});choose(u);relations();persist()
}
function duplicate(u){before();const v=create({...record(u),x:u.x+42,y:u.y+48});v.input=u.input;bindKit(v);choose(v);relations();persist()}
function retire(u){
 u.api.stop();u.host.stripGraph?.close()
}
function remove(u){before();retire(u);u.box.remove();units=units.filter(v=>v!==u);for(const v of units)if(v.input===u){v.input=null;v.api.cancel?.();v.applyGain()}units.forEach((v,i)=>v.box.querySelector('.num').textContent=String(i+1).padStart(2,'0'));relations();choose(null);arrange();buttons();persist()}
function reset(){choose(null);units.forEach(retire);clearReturns();units=[];world.replaceChildren();buttons()}
function example(){
 reset()
 const trio=[
  ['FRQ-05',{a:68,b:62,speed:25},40,.60],
  ['SIG-10',{cycles:12,rate:2.1,drift:9,harm:.61,modulation:.59},40,.30],
  ['WAV-02',{a:94,b:100,speed:29},37,.45]
 ]
 trio.forEach(([id,params,gain,speed],i)=>{
  const u=create({id,x:(i-1)*328,y:0,w:310,h:310,gain,speed,expanded:false})
  const state=u.api.state()
  u.api.restore({...state,params:{...state.params,...params}})
  controls(u,u.quick,true)
 })
 fit()
 if(stage.clientWidth<750){
  zoom(Math.min(.38,(stage.clientWidth-16)/966,(stage.clientHeight-85)/310))
  y=Math.max(8,cy()-210*z);project()
 }
}
function restore(data){
 const a=parseComposition(data,catalog)
 reset();mixer.restore(a.master);shelf();x=a.x;y=a.y;z=a.z;a.units.forEach(create)
 a.units.forEach(({source},i)=>{
  const driver=units[source]
  if(!Number.isInteger(source)||source===i||!driver)return
  if(units[i].api.bank||units[i].id==='PM-01'){
   if(!driver.api.bank)return
   for(let t=driver;t;t=t.input)if(t===units[i])return
   units[i].input=driver;return
  }
  if(!isSequencer(units[i].id)&&(isSequencer(driver.id)||driver.id==='WAV-01')){
   units[i].input=driver
   if(driver.id==='SEQ-02'&&units[i].inputRing>1)units[i].inputRing=0
  }
 })
 relations();units.forEach(u=>u.applyGain());project()
}
function travel(from,to){if(!from.length)return;to.push(snapshot());restore(from.pop());buttons()}
$('undo').onclick=()=>travel(history,future);$('redo').onclick=()=>travel(future,history)

$('file').onclick=()=>{$('menu').hidden=!$('menu').hidden}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu,#file'))$('menu').hidden=true})
$('menu').onclick=()=>$('menu').hidden=true
$('clear').onclick=()=>{before();reset();fit()};$('demo').onclick=()=>{before();openOlive(true)}
action($('menu'),'Original trio',()=>{before();example()})
const spectralDemo=action($('menu'),'Spectral Matter demo',()=>{
 before();reset();sound=false;running=true;
 const ids=['SPC-01','SPC-09','MEC-07','PHY-07'];
 ids.forEach((id,i)=>create({id,x:(i%2)*332-332,y:Math.floor(i/2)*350,w:310,h:310,gain:48,speed:.7,freezeWindow:i===1?.18:0,expanded:false}));
 transport();fit();persist()
});

action($('menu'),'Chaotic Matter demo',()=>{
 before();reset();sound=false;running=true;
 Object.keys(chaoticAssignments).forEach((id,i)=>create({id,x:(i%2)*332-332,y:Math.floor(i/2)*350,w:310,h:310,gain:40,speed:1,expanded:false}));
 transport();fit();persist()
});
$('help').onclick=()=>$('guide').showModal();$('close').onclick=()=>$('guide').close()
$('save').onclick=()=>{let a=document.createElement('a');a.download='Semaforms-canvas.json';a.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
$('load').onclick=()=>$('json').click()
$('json').onchange=async e=>{const f=e.target.files[0];if(!f)return;const backup=snapshot();try{before();sound=false;restore(await f.text());transport();fit()}catch{restore(backup);transport();alert('Unable to open this composition.')}e.target.value=''}
addEventListener('keydown',e=>{
 if($('kitLibrary').open||$('engineGuide').open||$('performance').open||$('recBox').open||$('editor').open||$('guide').open||e.target.matches('input,select,textarea')||e.target.matches('button')&&e.key===' ')return
 const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey
 if(mod&&k==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
 else if(mod&&k==='d'&&focus){e.preventDefault();duplicate(focus)}
 else if(!mod){if(k==='escape'){if(focus?.face){focus.flip(focus.face===1?-1:1);return}choose(null);$('menu').hidden=true}
 if(k==='h'||k==='v')hand(k==='h')
 if(k==='f')fit()
 if(k===' '){e.preventDefault();$('play').click()}
 if(['backspace','delete'].includes(k)&&focus)remove(focus)}
})
addEventListener('resize',()=>{shelf();fit()})

const useOlive=initThemes({
  $, setPalette(colours,isPaper){activePalette=colours;paper=isPaper},
  getUnits:()=>units, redrawShelf:shelf, invalidatePreviews:()=>{previews.clear();desk.refresh()}
})
hand(false);transport()
function percussionDemo(){
 reset()
 const small=stage.clientWidth<720
 const seq=create({id:'SEQ-03',x:0,y:0,w:366,h:436})
 const kit=create({id:'PM-01',x:small?0:388,y:small?458:0,w:366,h:436,gain:62})
 kit.input=seq
 const b=seq.api.bank,d=b.data
 const variants=[
  [[4,16,0,1],[3,16,2,1],[7,16,1,1]],
  [[3,16,0,1],[2,16,4,1],[5,12,1,1]],
  [[5,16,0,1],[3,12,3,1],[9,16,0,1.5]],
  [[2,16,0,1],[5,16,1,1.5],[3,8,2,2]]
 ]
 for(const [i,lanes] of variants.entries()){
  d.slots[i]=lanes.map(([hits,steps,rotation,speed])=>ringSettings({hits,steps,rotation,speed}))
  if(i)kit.api.copy(0,i)
 }
 d.names.splice(0,4,'Core','Gaps','Drift','Fill')
 d.pool=[0,1,2,3];d.chain=[0,0,1,2,0,1,2,3];d.mode='Chain'
 Object.assign(kit.api.kit(1)[1],{id:'5B',rev:37,vol:45})
 Object.assign(kit.api.kit(2)[2],{id:'4C',instability:47,pan:30})
 Object.assign(kit.api.kit(3)[1],{id:'6B',instability:60,matter:35})
 const state=seq.api.state()
 state.params.voices=d.slots[0];state.params.bpm=94
 seq.api.restore(state);seq.api.rewind();update(seq);rerender(seq);relations();fit();persist()
}
action($('menu'),'Percussive Matter demo',()=>{before();sound=false;transport();percussionDemo()})
action($('menu'),'Triptych beat loop demo',()=>{
 before();sound=false;running=false;transport();
 restore(JSON.stringify(makeTriptychComposition()));
 // Hold all three clocks at zero so enabling Sound starts the full groove together.
 units.filter(u=>u.id==='SEQ-03').forEach(u=>u.api.rewind());
 transport();fit();persist()
})
function prismDemo(){
 reset()
 const small=stage.clientWidth<750
 const ids=['FRQ-05','SPC-01','SEQ-03']
 for(const [i,id] of ids.entries()){
  create({id,x:i*(small?342:376),y:0,w:small?330:356,h:small?374:412,speed:i===0?.65:1,gain:36})
 }
 if(!small){units[1].flip(-1);units[2].flip(1);choose(null)}
 fit()
 if(small){z=clamp(Math.min((stage.clientWidth-24)/330,(stage.clientHeight-82)/374),.1,1);x=(stage.clientWidth-330*z)/2;y=Math.max(6,(stage.clientHeight-374*z-64)/2);project()}
}
action($('menu'),'Three faces demo',()=>{before();prismDemo()})
function openRidgeAndRibbon(){
 restore(JSON.stringify(openingComposition))
 fit()
}
action($('menu'),'Ridge and Ribbon',()=>{
 before();sound=false;transport();openRidgeAndRibbon()
})
function openOlive(explicit=false){
 sound=false;running=true;transport()
 useOlive(explicit)
 restore(JSON.stringify(makeOlive()))
 fit()
}
function openPresque(){
 sound=false;running=true;transport();reset();shelf()
 mixer.restore({volume:80,drive:0})
 const small=stage.clientWidth<520
 const u=create({id:'VOX-01',x:0,y:0,w:small?342:438,h:small?328:375,gain:82,expanded:true})
 choose(u);fit()
}
action($('menu'),'Presque · Voice',()=>{before();openPresque()})
function openCanvas(){
 let stored
 try{stored=localStorage.getItem(key)??(voiceDemo?null:localStorage.getItem('sf.canvas.3'+layout))}catch{}
 if(stored!=null){
  try{restore(stored);return}catch{}
 }
 if(voiceDemo)openPresque();else openOlive()
}
openCanvas()

initRecorder({
  $,stage,pal,
  getScene:()=>({paper,x,y,z,units,focus,running,sound}),
  setPlayback(next){
    if(Object.hasOwn(next,'running'))running=next.running;
    if(Object.hasOwn(next,'sound'))sound=next.sound;
    transport()
  }
})

