import { letters } from '../core/patterns.js';
import { sourceLines, sourceRevisions } from './source-lines.js';
import { isSequencer, performanceSettings, bounds, choices, inputLevel } from '../core/performance.js';
import { orbit, drawScene } from './scene.js';

const names=['Instrument','Information','Visuals']
const symbols=[
 'M2 12h4l3-9 5 18 3-9h5',
 'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 11v5m0-9v.5',
 'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10'
]
const repo='https://github.com/GritCorp/semaforms-library/blob/main/web/canvas/src/elements/'
function make(parent,tag,cls='',text=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
function button(p,text,fn,cls=''){
 const b=make(p,'button',cls,text);b.onclick=fn;return b
}
function link(p,title,url){
 const a=make(p,'a','',title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
}
const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
function sequenceTransport(u,bar,{before,persist,update}){
 bar.classList.add('sequenceBar')
 const row=make(bar,'div','sequenceTransport')
 row.setAttribute('role','group')
 row.setAttribute('aria-label',u.name+' transport')
 function run(state,rewind){
  before()
  if(rewind)u.api.rewind()
  u.transportState=state
  update(u);persist()
 }
 const start=button(row,'',()=>run('playing',true))
 const play=button(row,'',()=>run(u.transportState==='playing'?'paused':'playing',false))
 const stop=button(row,'',()=>run('stopped',true))
 function draw(b,label,path,active){
  b.title=label+' · '+u.name
  b.setAttribute('aria-label',b.title)
  b.innerHTML=svg(path)
  b.classList.toggle('on',active)
 }
 u.syncTransport=running=>{
  const live=u.transportState==='playing'
  draw(start,'Start from beginning','M5 5v14M19 5 9 12l10 7Z',false)
  draw(play,live?'Pause':'Play',live?'M8 5v14M16 5v14':'M6 4l13 8-13 8Z',live&&running)
  draw(stop,'Stop','M5 5h14v14H5Z',u.transportState==='stopped')
  if(!running)play.title+=' · Canvas paused'
 }
}
function speaker(u,bar,{before,persist,update}){
 const b=u.speaker=button(bar,'',null,'volume')
 const bubble=make(bar,'div','bubble'),read=make(bubble,'span'),track=make(bubble,'div','track')
 bubble.hidden=true
 const pm=u.id==='PM-01'
 if(pm){bar.classList.add('kitBar');bubble.style.width='65px'}
 const target=()=>pm?u.api.kit()[u.api.selected]:u
 const level=t=>pm?t.vol:t.gain
 const muted=t=>pm?t.mute:t.muted
 const label='Tap to mute · Drag vertically for volume · Double tap resets to 40%'
 let fade,prev=-Infinity,previous,down,enabled=false
 function show(){
  clearTimeout(fade);bubble.hidden=false
  fade=setTimeout(()=>{if(!down)bubble.hidden=true},900)
 }
 u.syncVolume=(active=enabled)=>{
  enabled=active
  const t=target(),v=level(t),off=muted(t),letter=pm?letters[u.api.selected]:''
  if(down&&down.target!==t){down=null;bubble.hidden=true}
  const icon=svg('M11 4L5 9H2v6h3l6 5Z'+(off?'M16 9l6 6m-6 0 6-6':(v>0?'M15 9q3 3 0 6':'')+(v>33?'M18 6q5 6 0 12':'')+(v>66?'M20 3q7 9 0 18':'')))
  b.innerHTML=icon
  if(pm)make(b,'span','',letter+' '+v+'%')
  const prefix=pm?letter+' ':''
  b.title=prefix+(off?'Muted · ':'')+v+'% · '+label
  b.setAttribute('aria-label',(off?'Unmute ':'Mute ')+u.name+(pm?' voice '+letter:'')+', volume '+v+'%. Arrow keys adjust, Home resets.')
  b.setAttribute('aria-pressed',String(!!off))
  b.classList.toggle('on',active&&!off&&!u.muted)
  read.textContent=prefix+v+'%';track.style.setProperty('--level',v+'%')
  if(pm){u.voiceSlider?.sync();u.voiceMute?.setAttribute('aria-pressed',String(!!off))}
 }
 if(pm)u.host.syncMix=()=>u.syncVolume()
 function change(v){
  const n=Math.min(100,Math.max(0,Math.round(v)))
  if(pm)u.api.mix(target(),{vol:n})
  else{u.gain=n;u.applyGain();u.syncVolume();u.gainSlider?.sync()}
  show();persist()
 }
 function toggle(){
  if(pm)u.api.mix(target(),{mute:!target().mute})
  else{u.muted=!u.muted;update(u)}
  persist()
 }
 b.onpointerdown=e=>{
  if(e.button||down)return
  b.setPointerCapture(e.pointerId)
  down={id:e.pointerId,y:e.clientY,gain:level(target()),target:target(),moved:false};show()
 }
 b.onpointermove=e=>{
  if(!down||e.pointerId!==down.id||down.target!==target())return
  const dy=down.y-e.clientY
  if(!down.moved){
   if(Math.abs(dy)<4)return
   down.moved=true;before();prev=-Infinity
  }
  change(down.gain+dy*.72)
 }
 b.onpointerup=e=>{
  if(!down||down.id!==e.pointerId)return
  const tap=!down.moved&&down.target===target();down=null
  if(tap){
   const now=performance.now()
   if(now-prev<320&&previous===target()){toggle();change(40);prev=-Infinity}
   else{before();toggle();prev=now;previous=target()}
  }
  show()
 }
 b.onpointercancel=b.onlostpointercapture=e=>{
  if(down?.id===e.pointerId){down=null;show()}
 }
 b.onclick=e=>{if(!e.detail&&performance.now()-prev>350){before();toggle()}}
 b.onkeydown=e=>{
  if(['Home','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();before();change(e.key==='Home'?40:level(target())+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*(e.shiftKey?10:1))
  }
 }
}
function info(u,page,ctx){
 const {catalog,connect,add,all}=ctx
 page.replaceChildren()
 const root=u.host.shadowRoot,get=id=>root.getElementById(id)?.textContent||''
 const [group,id,family,name,desc]=catalog.get(u.id)
 const engine=id==='PM-01'?'Percussive Matter':u.material&&u.material!=='legacy'?'Spectral Matter':u.chaoticPreset&&u.chaoticPreset!=='legacy'?'Chaotic Matter':'Classic'
 const meta=make(page,'div','meta',id+' / '+family)
 const revision=id==='VOX-01'?'Presque 03':sourceRevisions[group]
 make(meta,'span','','Base · '+revision).title='Source revision of this element module'
 make(page,'h3','',name)
 const tabs=make(page,'div','pages'),body=make(page,'div','reading')
 const extra=u.infoPanel
 const more=button(page,'',()=>{
  ctx.choose(u)
  u.moreOpen=!u.moreOpen
  measure()
  if(u.moreOpen)ctx.showDetails(u,more,extra)
 },'disclose infoMore')
 more.setAttribute('aria-controls',extra.id)
 more.innerHTML=svg(symbols[1])
 const label=make(more,'span','moreLabel','More')
 make(more,'span','','⌄')
 let split
 // Fill spare lines above the fold without duplicating text in the extension.
 function splitParagraph(row,limit){
  if(row?.tagName!=='P'||row.offsetTop>=limit)return false
  const text=row.textContent,words=text.split(/\s+/)
  let lo=0,hi=words.length
  while(hi-lo>1){
   const mid=(lo+hi)>>1
   row.textContent=words.slice(0,mid).join(' ')
   if(row.offsetTop+row.offsetHeight<=limit)lo=mid
   else hi=mid
  }
  if(!lo){row.textContent=text;return false}
  row.textContent=words.slice(0,lo).join(' ')
  split={row,text,tail:make(extra,'p','',words.slice(lo).join(' '))}
  return true
 }
 // Use local layout pixels. Screen rectangles change during a flip and at every zoom.
 function measure(){
  if(u.face!==1)return
  const wasOpen=!extra.hidden
  if(split){split.row.textContent=split.text;split.tail.remove();split=null}
  if(extra.children.length)body.append(...extra.children)
  extra.hidden=true
  more.setAttribute('aria-expanded','false')
  more.hidden=true
  const overflow=body.scrollHeight>body.clientHeight
  more.hidden=!overflow
  u.moreOpen=overflow&&!!u.moreOpen
  if(u.moreOpen){
   more.setAttribute('aria-expanded','true')
   body.scrollTop=0
   const rows=Array.from(body.children)
   const limit=body.clientHeight-5
   let cut=rows.findIndex(row=>row.offsetTop+row.offsetHeight>limit)
   if(cut===-1)cut=Math.max(0,rows.length-1)
   else if(splitParagraph(rows[cut],limit))cut++
   // Keep headings with the following paragraph, and routes with their descriptions.
   if(cut>0&&(rows[cut-1].className==='caption'||rows[cut]?.tagName==='SMALL'))cut--
   extra.append(...rows.slice(cut))
   extra.hidden=false
  }
  label.textContent=u.moreOpen?'Less':'More'
  more.setAttribute('aria-label',label.textContent+' information for '+u.name)
  more.setAttribute('aria-expanded',String(u.moreOpen))
  if(wasOpen||u.moreOpen)ctx.arrange()
 }
 u.measureInfo=measure
 function show(tab){
  u.infoTab=tab
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.textContent===tab))
  split=null;body.replaceChildren();extra.replaceChildren();body.scrollTop=0
  if(tab==='Voices'&&id==='VOX-01'){
   const a=u.api
   const addButton=(title,fn)=>{
    const b=button(body,title,fn,'relation')
    Object.assign(b.style,{display:'block',width:'100%',padding:'6px 8px',margin:'5px 0',textAlign:'left',color:'var(--a)',background:'var(--hover)',fontSize:'12px',height:'auto',whiteSpace:'normal'})
    return b
   }
   const back=()=>u.flip(-1)
   if(a.bridge){
    make(body,'div','caption','Mac studio · connected')
    make(body,'p','','Use the voice menu beside Presque. Each model downloads once. Controls includes room inputs and WAV export.')
    addButton('Return to voice controls',back)
    make(body,'p','','Recorded plays the three original scenes. Pocket TTS and Mistral Voxtral generate speech locally. Choose a scene for comparison or leave dialogue on Live.')
   }else{
    const device=a.info().mode==='device'
    make(body,'div','caption',device?'Device · live':'Recorded · Elle + Lui')
    if(device)addButton('Return to recordings + effects',()=>{a.browserSource('recorded');back()})
    else{
     make(body,'p','','Three recorded scenes with reverb. For new dialogue, device speech needs two local French voices and bypasses audio effects and recording.')
     const b=addButton('Enable device speech · dry',()=>{
      if(a.browserSource('device'))back()
      else b.textContent='Two local French voices needed · retry'
     })
    }
    make(body,'div','caption','Local neural voices')
    make(body,'p','','Apple Silicon Mac · Download once, unzip and open Presque.command. Choose Pocket TTS or Mistral Voxtral in the tab it opens. Allow space for several GB on first use.')
    const download=link(body,'Download Mac Studio','https://github.com/GritCorp/semaforms-library/raw/main/web/presque/Presque-Studio-Mac-03.zip')
    Object.assign(download.style,{display:'block',padding:'8px',background:'var(--hover)',fontSize:'12px'})
    addButton('Open a running Mac studio ↗',()=>{window.open('http://127.0.0.1:8743/','_blank','noopener')})
    make(body,'p','','Windows, Intel Mac and mobile devices can use the browser edition. The local launcher currently requires Apple Silicon.')
   }
  }else if(tab==='Manual'){
   const links=make(body,'div','sources')
   if(id==='VOX-01')link(links,'GitHub','https://github.com/GritCorp/semaforms-library/tree/main/web/presque')
   else if(isSequencer(id))make(links,'span','','Sequencer')
   else button(links,engine+' ↗',()=>ctx.engineGuide(u,engine),'engineLink')
   if(id!=='VOX-01')link(links,'GitHub',repo+group+'.js#L'+sourceLines[id]).setAttribute('aria-label','GitHub source for '+name+' (opens in a new tab)')
   make(body,'p','',get('description')||desc)
   make(body,'div','caption','Axes')
   make(body,'p','',get('axisHint')||get('depthMeaning'))
   make(body,'div','caption','Play')
   const primary=[...u.quick.querySelectorAll('input')].map(e=>e.getAttribute('aria-label'))
   if(id==='VOX-01')make(body,'p','','Enable Sound to start. Reply gap sets the silence between voices, Long pause separates thoughts. Hold stops the current line. Replay repeats the same take with your new pitch and speed. Open Controls to cast both voices. Alternate tries another reply.')
   else if(id==='PM-01')make(body,'p','','Tap a membrane to select and strike its voice. Drag the speaker vertically for its volume, tap to mute. Flick to spin, touch to stop. Pinch or scroll to zoom. Mixer holds the kit output. Open Kits to save, import or audition sounds before loading them into one or all patterns.')
   else make(body,'p','','Flick to spin, touch to stop. Pinch or scroll to zoom. Adjust '+primary.join(' and ')+' below the drawing. Open Controls for tuning and drift.')
   if(id==='SEQ-03')make(body,'p','','Open Controls to add rings and chain patterns. A dashed pad copies the active pattern with every connected kit. External accepts another sequencer as a pattern trigger.')
   if(isSequencer(id))make(body,'p','','Choose a destination in Connect. Start plays from the beginning. Pause holds your place and Stop rewinds. Turn on Canvas sound to hear the destination.')
   else if(id==='VOX-01')make(body,'p','','Recorded uses the three Elle + Lui scenes. Open Presque.command to select a live model. Recordings and neural voices share reverb, pan, FX and recording. Device speech is dry.')
   else if(id!=='PM-01')make(body,'p','',engine==='Classic'?get('sonicInfo'):engine==='Spectral Matter'?'Choose a material on the front. Adjust Freeze window to narrow its playback region, or choose Full flow.':'Select a chaotic preset on the front. Use Trigger in Controls to send an impulse.')
   make(body,'div','credit','GRITCORP + SEMAFORMS · Build r1.1')
  }else if(tab==='Related'){
   make(body,'div','caption',family+' / add to Canvas')
   const matches=[...catalog.values()].filter(t=>t[2]===family&&t[1]!==id)
   for(const t of matches){
    const row=button(body,t[1]+'   '+t[3],()=>add(u,t[1]),'relation')
    make(row,'span','','+')
   }
  }else{
   if(id==='VOX-01')make(body,'p','','The two agents alternate independently. Mac studio adds camera, OSC and microphone options in Controls.')
   if(id!=='VOX-01'&&!isSequencer(id))make(body,'div','caption','Input / level, pitch + visual height')
   function ringRow(target,source,title,type=source.id){
    const row=make(body,'div','relation ringRoute')
    make(row,'div','',title)
    const lanes=type==='SEQ-02'
    if(target.id==='PM-01'){
     const on=!!source&&target.input===source
     const btn=button(row,'All rings',()=>connect(target,on?null:type,source,0))
     btn.className='allRings';btn.setAttribute('aria-pressed',String(on))
     btn.title=(on?'Disconnect ':'Connect ')+title
     return
    }
    const bank=source?.api.bank?.data,n=bank?bank.slots[bank.current].length:3
    for(const [i,name] of (lanes?['A','B']:[...'ABCDEFGHIJKLMNOP'.slice(0,n)]).entries()){
     const on=!!source&&target.input===source&&(target.inputRing??0)===i
     const b=button(row,name,()=>connect(target,on?null:type,source,i))
     b.setAttribute('aria-pressed',String(on))
     b.title=(on?'Disconnect ':source?'Connect ':'Add & connect ')+(lanes?'lane ':'ring ')+name+' · '+title
     b.setAttribute('aria-label',b.title)
    }
   }
   const incoming=u.input
   if(incoming&&!isSequencer(incoming.id)){
    const row=button(body,'← '+incoming.name,()=>connect(u,null),'relation')
    make(row,'span','','Disconnect')
   }
   if(id!=='VOX-01'&&!isSequencer(id))for(const type of ['SEQ-03','SEQ-02']){
    if(id==='PM-01'&&type==='SEQ-02')continue
    const drivers=all().filter(v=>v.id===type)
    if(!drivers.length)ringRow(u,null,'+ '+catalog.get(type)[3],type)
    for(const v of drivers)ringRow(u,v,'← '+(drivers.length>1?v.box.querySelector('.num').textContent+' ':'')+v.name)
   }
   if(id!=='VOX-01'&&!isSequencer(id)&&id!=='PM-01'&&id!=='WAV-01'&&incoming?.id!=='WAV-01'){
    const row=button(body,'← '+catalog.get('WAV-01')[3],()=>connect(u,'WAV-01'),'relation')
    make(row,'span','',all().some(v=>v.id==='WAV-01')?'Connect':'Add & connect')
   }
   if(isSequencer(id)||id==='WAV-01'){
    make(body,'div','caption','Output / choose a destination')
    for(const t of all().filter(t=>t!==u&&!isSequencer(t.id))){
     if(t.id==='VOX-01')continue
     if(t.id==='PM-01'&&id!=='SEQ-03')continue
     const title='→ '+t.box.querySelector('.num').textContent+' '+t.name
     if(isSequencer(id)){ringRow(t,u,title);continue}
     const row=button(body,title,()=>connect(t,t.input===u?null:id,u),'relation')
     make(row,'span','',t.input===u?'Disconnect':'Connect')
    }
   }
   if(id==='PM-01')make(body,'p','','One connection routes ring A to voice A, B to B and so on. Connect the same sequencer to several kits for layers.')
   else if(id!=='VOX-01')make(body,'p','','Choose a ring or lane to send level and pitch to an instrument. Select it again to disconnect. Each instrument accepts one input. Pause or stop the sequencer to close its gates.')
  }
  measure()
 }
 for(const title of (id==='VOX-01'?['Voices','Manual','Connect']:['Manual','Related','Connect']))button(tabs,title,()=>show(title))
 show(u.infoTab||(id==='VOX-01'?'Voices':'Manual'))
}
function visuals(u,page,ctx){
 const {before,persist,pal,stage}=ctx
 const v=u.visual
 const preview=make(page,'canvas','orbit')
 preview.setAttribute('aria-label','Live 3D preview of '+u.name+'. Flick to spin, touch to stop. Pinch or scroll to zoom.')
 const setup=make(page,'div','setup')
 const refresh=[]
 const sync=()=>refresh.forEach(fn=>fn())
 const drag=orbit(preview,v,before,()=>{sync();persist()})
 u.stepPreview=drag.step
 u.draw=()=>drawScene(preview,[u],v,pal())
 for(const [k,values] of Object.entries(choices)){
  const l=make(setup,'label','',k==='form'?'Form':'Effect')
  const s=make(l,'select');s.setAttribute('aria-label',l.textContent)
  for(const val of values)s.add(new Option(val,val))
  s.onchange=()=>{before();v[k]=s.value;persist()}
  refresh.push(()=>s.value=v[k])
 }
 const rows=make(page,'div','knobs')
 function pair(a,b){
  rows.replaceChildren();refresh.splice(2)
  for(const k of [a,b]){
   const label=k[0].toUpperCase()+k.slice(1)
   const l=make(rows,'label'),o=make(l,'output')
   l.append(label);const r=make(l,'input');r.type='range';r.min=bounds[k][0];r.max=bounds[k][1];r.setAttribute('aria-label',label)
   const render=()=>{
    r.value=Math.round(v[k]);o.textContent=r.value+(k==='spin'?'°/s':'%')
    r.style.setProperty('--p',100*(+r.value-r.min)/(r.max-r.min)+'%')
   }
   r.onpointerdown=before;r.onkeydown=e=>{if(!e.repeat)before()}
   r.oninput=()=>{v[k]=+r.value;render();persist()}
   refresh.push(render)
  }
  sync()
 }
 const tabs=make(page,'div','pages')
 const pages=[['Shape','height','scale'],['Motion','spin','react'],['Matter','density','grain']]
 for(const [title,a,b] of pages){
  const btn=button(tabs,title,()=>{
   for(const other of tabs.children)other.setAttribute('aria-pressed',String(other===btn))
   pair(a,b)
  })
 }
 tabs.firstChild.click()
 button(tabs,'Reset',()=>{before();drag.stop();Object.assign(v,performanceSettings());sync();persist()})
 button(tabs,'Stage ↗',stage,'openStage')
}
let infoSerial=0
function mountFaces(u,bar,front,ctx){
 const {arrange,choose}=ctx
 u.visual=performanceSettings(u.visual)
 const box=u.box
 // Index 0 is Instrument, 1 Information and 2 Visuals.
 const destination=side=>u.face===side?0:side
 const left=button(bar,'',()=>turnTo(destination(2)))
 make(bar,'span','faceID',u.id)
 if(isSequencer(u.id))sequenceTransport(u,bar,ctx)
 else speaker(u,bar,ctx)
 const title=make(bar,'span','faceName'),right=button(bar,'',()=>turnTo(destination(1)))
 const bay=make(box,'div','bay'),prism=make(bay,'div','prism')
 prism.append(front)
 u.infoPanel=make(box,'section','details infoDetails')
 u.infoPanel.id='more-info-'+(++infoSerial)
 u.infoPanel.setAttribute('aria-label','More information for '+u.name)
 u.infoPanel.onwheel=e=>e.stopPropagation()
 u.infoPanel.hidden=true
 const panels=[front,make(prism,'section','infoFace'),make(prism,'section','visualFace')]
 panels.forEach((face,i)=>{
  face.classList.add('facet');face.style.setProperty('--turn',i*120+'deg')
  face.setAttribute('aria-label',names[i]+' · '+u.name)
  if(i)face.onwheel=e=>e.stopPropagation()
 })
 visuals(u,panels[2],ctx)
 u.capture=on=>{u.host.geometry=on?[]:null}
 u.applyGain=()=>{
  if(isSequencer(u.id))return
  const gain=u.input&&u.id!=='PM-01'?Math.round(u.gain*inputLevel(u)):u.gain
  if(u.lastGain!==gain){u.lastGain=gain;u.api.volume(gain)}
 }
 u.host.onFrame=()=>{u.stepPreview(performance.now());u.applyGain();if(u.face===2)u.draw();if(u.face===0&&u.fxOpen&&u.expanded)u.drawFX()}
 u.refreshInfo=()=>{if(u.face===1)info(u,panels[1],ctx)}
 let angle=0
 function paint(){
  const i=u.face
  panels.forEach((face,j)=>{face.inert=i!==j})
  box.dataset.face=names[i]
  for(const [b,index] of [[left,destination(2)],[right,destination(1)]]){
   b.innerHTML=svg(symbols[index]);b.title=names[index]
   b.setAttribute('aria-label',names[index]+' for '+u.name)
  }
  title.textContent=i===0&&isSequencer(u.id)?'Sequencer':names[i]
  prism.style.transform='translateZ(calc(-1 * var(--depth))) rotateY('+angle+'deg)'
  u.capture(i===2)
  u.panel.hidden=i!==0||!u.expanded
  if(i===1)u.refreshInfo()
  else{u.infoPanel.hidden=true;u.moreOpen=false}
 }
 function turnTo(target){
  if(target===u.face)return
  // Take one 120° step even on a direct Information ↔ Visuals change.
  angle+=(target-u.face+3)%3===1?-120:120
  choose(u);u.face=target;paint();arrange()
 }
 u.face=0;paint()
 u.flip=step=>turnTo((u.face+step+3)%3)
}
export { mountFaces };
