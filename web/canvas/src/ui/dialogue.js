import { spec } from '../elements/presque.js';
import { DONNEES } from '../core/presque.js';
function dialoguePanel(u,box,quick,{el,action,slider,persist,before}){
 const a=u.api,p=a.params
 box.style.gridTemplateColumns='repeat(2,minmax(0,1fr))'
 const wide=node=>{node.style.gridColumn='1 / -1';return node}
 function pair(keys){
  for(const key of keys){
   const [label,min,max,step,def,unit]=spec[key]
   const format=v=>unit==='pan'?(v===0?'C':Math.abs(v)+(v<0?' L':' R')):unit==='st'?(v>0?'+':'')+v.toFixed(1)+' st':unit==='×'?v.toFixed(2)+'×':unit==='s'?v.toFixed(2)+' s':v+unit
   const field=slider(box,label,{min,max,step,format,get value(){return p[key]}},v=>a.change(key,v))
   field.title=label+' · Double-click for default'
   field.ondblclick=()=>{before();field.value=def;field.oninput()}
  }
 }
 const device=a.info().mode==='device'
 if(quick){pair(device?['gap','rest']:['gap','wet']);return}
 const source=wide(el(box,'label'));source.textContent='Dialogue'
 const scenes=el(source,'select');scenes.setAttribute('aria-label','Dialogue')
 scenes.onchange=()=>{before();a.setScene(Number(scenes.value));persist()}
 const fields={}
 for(const w of ['A','B']){
  const l=el(box,'label');l.textContent='Voice '+w
  const s=fields[w]=el(l,'select');s.setAttribute('aria-label','Voice '+w)
  s.onchange=()=>{before();a.change('voice'+w,s.value);persist()}
 }
 u.host.refreshVoices=()=>{
  u.host.refreshRoom?.()
  const voices=a.voices(),i=a.info(),recorded=i.mode==='recorded'
  scenes.replaceChildren()
  for(const [k,v] of [recorded?'All three recordings':'Live · generated dialogue','La chaise vide','La radio','L’horloge'].entries())scenes.add(new Option(v,String(k-1)))
  scenes.value=String(i.scene)
  scenes.disabled=i.phase!=='ready'||i.changing
  if(u.host.voiceNote)u.host.voiceNote.textContent=(!a.bridge?'Live voices require Presque.command. Use the tab it opens. ':recorded?'Recorded lines. Select Pocket or Voxtral above for live synthesis. ':i.phase==='error'?'Use Repair below or select another engine. ':i.phase!=='ready'?'Preparing both voices… ':i.scene<0?'New lines synthesized locally. ':'Fixed text synthesized locally. ')+'Reverb is live. Replay to hear pitch or speed changes.'
  if(u.host.voiceNote&&!a.bridge)u.host.voiceNote.textContent=device?'Device speech bypasses reverb, FX and recording. Flip right to change voices.':'Flip right for live dialogue and local engines.'
  if(u.host.reasoning)u.host.reasoning.hidden=recorded||i.scene>=0
  for(const w of ['A','B']){
   const s=fields[w];s.parentElement.hidden=recorded;s.disabled=recorded||!voices.length;s.replaceChildren()
   for(const v of voices)s.add(new Option(v.name,v.id))
   if(voices.length)s.value=a.preferred(w)?.id||''
   else s.add(new Option(a.bridge?'Connecting…':'No French voice',''))
  }
 }
 u.host.refreshVoices()
 pair(['rateA','rateB','pitchA','pitchB','levelA','levelB'])
 if(!device)pair(['panA','panB','tail','pre'])
 pair(device?['variation']:['rest','variation'])
 const note=wide(el(box,'small','ringCaption'))
 note.style.whiteSpace='normal';note.style.lineHeight='1.45'
 u.host.voiceNote=note
 if(a.bridge){
  const area=wide(el(box,'div'))
  Object.assign(area.style,{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',borderTop:'1px solid var(--edge)',paddingTop:'9px'})
  const modeLabel=el(area,'label');modeLabel.textContent='Presence'
  const mode=el(modeLabel,'select');mode.setAttribute('aria-label','Presence')
  for(const [key,name] of [['essai','Studio · always on'],['camera','Camera'],['osc','OSC · 9010']])mode.add(new Option(name,key))
  const micLabel=el(area,'label');micLabel.textContent='Microphone'
  const mic=el(micLabel,'select');mic.setAttribute('aria-label','Microphone')
  mic.add(new Option('Off','off'));mic.add(new Option('Listen in pauses','on'))
  mode.onchange=()=>a.inputs(mode.value,a.info().roomMic)
  mic.onchange=()=>a.inputs(a.info().inputMode,mic.value==='on')
  const description=wide(el(area,'small','ringCaption'))
  description.style.whiteSpace='normal'
  const leds=action(area,'LED · OSC',()=>a.lights(!a.info().led))
  const repair=action(area,'Repair engine',()=>a.selectMode(a.info().mode,true))
  let exporting=false
  const render=wide(action(area,'Export La chaise vide · WAV',async()=>{
   exporting=true;u.host.refreshRoom()
   try{await a.audition()}catch{window.alert('WAV export unavailable. Check the engine and select Studio with microphone off.')}
   finally{exporting=false;u.host.refreshRoom()}
  }))
  for(const b of [leds,repair,render])Object.assign(b.style,{fontSize:'11px',background:'var(--hover)',minHeight:'26px',padding:'2px 6px'})
  u.host.refreshRoom=()=>{
   const i=a.info(),busy=i.inputState==='busy'||i.roomChanging,neural=['pocket','voxtral'].includes(i.mode)
   area.style.display=i.switchable?'grid':'none'
   mode.value=i.inputMode||'essai';mic.value=i.roomMic?'on':'off'
   mode.disabled=busy;mic.disabled=busy||!i.roomMic&&(!neural||i.scene>=0||i.phase!=='ready')
   description.textContent=i.inputMessage||((i.scene>=0||!neural)?'Visitor words need live generated dialogue.':i.inputMode==='osc'?'Send /presence to local UDP 9010.':i.roomMic?'Listening in selected pauses.':'Microphone off.')
   leds.textContent='LED · 9011 '+(i.led?'on':'off')
   repair.disabled=!neural||!['error','ready'].includes(i.phase)||i.changing||exporting
   render.disabled=exporting||!neural||i.phase!=='ready'||i.roomMic||i.inputMode!=='essai'||busy
   render.textContent=exporting?'Rendering eight lines…':'Export La chaise vide · WAV'
  }
 }

 const more=wide(el(box,'details')),head=el(more,'summary')
 head.textContent='Reasoning & vocabulary';head.style.cursor='pointer'
 const rules=el(more,'div')
 Object.assign(rules.style,{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginTop:'8px'})
 const parent=box;box=rules
 pair(['biasA','biasB'])
 const note2=wide(el(box,'small','ringCaption'));a.notes(note2)
 const l=wide(el(box,'label'));l.textContent='Visitor word'
 const field=el(l,'select'),fill=()=>{
  field.replaceChildren();field.add(new Option('Choose a word…',''))
  for(const word of DONNEES.monde.split('\n').filter(v=>v&&!v.startsWith('#')).map(v=>v.split('|')[0].split(/[ ’]/).at(-1)).sort((a,b)=>a.localeCompare(b,'fr')))field.add(new Option(word,word))
 }
 fill();field.onchange=()=>{if(field.value){field.title=a.word(field.value)?'Queued':'Word unavailable';field.value=''}}
 const stop=wide(el(box,'label'));stop.textContent='Additional excluded words · one per line'
 const area=el(stop,'textarea');area.value=p.ban;area.rows=3;area.maxLength=3500;area.style.width='100%';area.onwheel=e=>e.stopPropagation()
 area.onfocus=before;area.onchange=()=>{a.change('ban',area.value);persist()}
 u.host.reasoning=more;u.host.refreshVoices()
 box=parent
}
function dialogueFooter(u,footer,{action}){
 const a=u.api
 footer.classList.add('material-footer')
 function button(name,fn){
  const b=action(footer,name,fn)
  Object.assign(b.style,{flex:'1',fontSize:'11px',padding:'0 3px',minWidth:0})
  return b
 }
 const hold=button('Hold',()=>{hold.textContent=a.jump('hold')?'Resume':'Hold'})
 u.host.updateHold=()=>{hold.textContent=a.held?'Resume':'Hold'}
 for(const [text,op] of [['Replay','replay'],['Next','next']])button(text,()=>{a.jump(op);hold.textContent='Hold'})
}
function enginePicker(u,heading,close){
 if(!u.api.bridge)return
 const a=u.api,select=document.createElement('select')
 select.setAttribute('aria-label','Voice engine')
 Object.assign(select.style,{maxWidth:'55%',minWidth:'0',height:'24px',fontSize:'12px',color:'var(--a)',background:'var(--hover)',padding:'0 4px'})
 if(heading.insertBefore)heading.insertBefore(select,close);else heading.append(select)
 select.onpointerdown=e=>e.stopPropagation()
 u.host.refreshEngine=()=>{
  const i=a.info()
  select.replaceChildren()
  if(!i.mode)select.add(new Option('Connecting…',''))
  if(i.switchable||!a.bridge||i.mode==='recorded')select.add(new Option('Recorded · Elle + Lui','recorded'))

  for(const [id,title] of [['pocket','Pocket TTS'],['voxtral','Mistral Voxtral']]){
   if(i.switchable||i.mode===id)select.add(new Option(title+(i.mode===id?'':i.installed.includes(id)?'':' ↓'),id))
  }
  if(i.phase==='error'){const error=new Option('Failed · '+i.label,'retry');error.disabled=true;select.add(error);select.value='retry'}
  else select.value=i.mode
  select.title=a.bridge?'Voice engine for this studio · ↓ installs on first use':'For live models, launch Presque.command first'
  select.disabled=i.changing||!['ready','error'].includes(i.phase)||a.bridge&&!i.switchable
 }
 select.onchange=()=>{if(select.value!=='retry')a.selectMode(select.value)}
 u.host.refreshEngine()
}
export { dialoguePanel, dialogueFooter, enginePicker };
