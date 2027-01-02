import { releaseLimit } from '../audio/classic-drums.js';
import { pad, letters } from '../core/patterns.js';
import { modelIds, nameOf, voice } from '../audio/pm-synthesis.js';
import { readSample } from '../audio/percussion.js';

function beatControls({el,slider,action,before,persist,arrange,connect,update,all,addKit,addSource,rerender,listen}){
 function choose(parent,label,options,value,fn){
  const l=el(parent,'label')
  l.textContent=label
  const menu=el(l,'select');menu.setAttribute('aria-label',label)
  for(const [v,s] of options)menu.add(new Option(s,String(v)))
  menu.value=String(value)
  menu.onchange=()=>{before();fn(menu.value);persist()}
  return menu
 }
 function command(parent,text,fn){
  return action(parent,text,()=>{before();fn();persist()})
 }
 function row(p){return el(p,'div','beatRow')}
 function note(p,text){const l=el(p,'small','beatNote');l.textContent=text;return l}
 function options(values){return values.map(x=>[x,x])}
 function group(p,items,fn){
  const box=el(p,'div','beatPads')
  for(const [i,t] of items.entries())fn(action(box,t,()=>{}),i)
  return box
 }
 function quick(u,box){
  if(u.id==='PM-01'){
   const a=u.api,v=a.kit()[a.selected]
   choose(box,'Voice',Array.from({length:a.count},(_,i)=>[i,letters[i]+' · '+(a.kit()[i].blend===100?'Sample':nameOf(a.kit()[i]))]),a.selected,i=>a.select(+i))
   choose(box,'Model',modelIds.map(id=>[id,(id[0]==='8'?'808':id[0]==='9'?'909':id)+' · '+nameOf({id})]),v.id,id=>{
    const n=voice(id)
    Object.assign(v,{id,release:Math.min(v.release,releaseLimit(id)),texture:n.texture,instability:n.instability,blend:v.blend===100?0:v.blend})
    a.change(v);rerender(u);if(!u.input)a.strike()
   })
  }
 }
 function strip(u,box){
  const b=u.api.bank
  const grid=group(box,Array.from({length:16},(_,i)=>pad(i)),(btn,i)=>{
   btn.onclick=()=>{before();b.launch(i);persist()}
  })
  u.showPatterns=()=>{
   const p=b.data
   for(const [i,btn] of Array.from(grid.children).entries()){
    const full=!!p.slots[i]
    btn.title=(full?'Launch ':'Copy rhythm and sounds to ')+pad(i)+' '+p.names[i]
    btn.setAttribute('aria-label',btn.title.trim())
    btn.setAttribute('aria-pressed',String(p.current===i))
    btn.classList.toggle('emptySlot',!full)
    btn.classList.toggle('queued',b.plan?.slot===i)
   }
   if(u.patternLabel)u.patternLabel.textContent='P'+pad(p.current)+' '+p.names[p.current]+(b.plan?' · Next '+pad(b.plan.slot):'')
  }
  u.showPatterns()
 }
 function patterns(u,settings){
  const b=u.api.bank,d=b.data
  u.patternLabel=note(settings,'');u.showPatterns()
  const tools=row(settings)
  command(tools,'− Ring',()=>b.resize(u.api.bank.data.slots[d.current].length-1)).disabled=d.slots[d.current].length===1
  command(tools,'+ Ring',()=>b.resize(d.slots[d.current].length+1)).disabled=d.slots[d.current].length===16
  command(tools,'+ Kit',()=>addKit(u)).title='Add and connect Percussive Matter'
  const modes=['Manual','Chain','Random','External']
  choose(settings,'Patterns',options(modes),d.mode,m=>{
   d.mode=m;b.resetPlan();rerender(u)
  })
  choose(settings,'Launch',[[16,'Next bar'],[4,'Next beat'],[0,'Instant']],d.quant,v=>d.quant=+v)
  if(['Chain','Random'].includes(d.mode))choose(settings,'Change every',[1,2,4,8,16].map(x=>[x,x===1?'1 bar':x+' bars']),d.bars,v=>{d.bars=+v;b.resetPlan()})
  if(d.mode==='External'){
   choose(settings,'On trigger',options(['Next','Chain','Random']),d.action,v=>{d.action=v;b.resetPlan();rerender(u)})
   const sources=all().filter(t=>t!==u&&t.api.bank)
   const list=[['','Off']]
   for(const t of sources){
    const p=t.api.bank.data
    p.slots[p.current].forEach((_,i)=>list.push([all().indexOf(t)+'/'+i,'#'+pad(all().indexOf(t))+' · Ring '+letters[i]]))
   }
   choose(settings,'Trigger source',list,u.input?all().indexOf(u.input)+'/'+u.inputRing:'',v=>{
    const [n,i]=v.split('/').map(Number)
    connect(u,v?'SEQ-03':null,v?all()[n]:null,i||0,true);rerender(u)
   })
   command(row(settings),'+ Trigger sequencer',()=>addSource(u))
  }
  const mode=d.mode==='External'?d.action:d.mode
  if(mode==='Chain'||mode==='Random'){
   const chain=mode==='Chain',list=chain?d.chain:d.pool
   const box=el(settings,'div','beatEdit')
   const caption=note(box,'')
   function redraw(){
    caption.textContent=chain?'Chain · '+list.map(pad).join('  '):'Random pool · select patterns'
    for(const [i,btn] of Array.from(grid.children).entries())btn.setAttribute('aria-pressed',String(!chain&&list.includes(i)))
    b.resetPlan();arrange()
   }
   const grid=group(box,Array.from({length:16},(_,i)=>pad(i)),(btn,i)=>{
    btn.disabled=!d.slots[i]
    btn.setAttribute('aria-label',(chain?'Append ':'Include ')+pad(i))
    btn.onclick=()=>{
     before()
     if(chain){if(list.length<64)list.push(i)}
     else if(!list.includes(i))list.push(i)
     else if(list.length>1)list.splice(list.indexOf(i),1)
     redraw();persist()
    }
    btn.setAttribute('aria-pressed',String(!chain&&list.includes(i)))
   })
   caption.textContent=chain?'Chain · '+list.map(pad).join('  '):'Random pool · select patterns'
   if(chain){
    const line=row(box)
    command(line,'Backspace',()=>{if(list.length>1)list.pop();redraw()})
    command(line,'Start with current',()=>{list.splice(0,list.length,d.current);redraw()})
   }
  }
  const line=row(settings)
  command(line,'Rename',()=>{
   const i=d.current,name=prompt('Pattern '+pad(i),d.names[i])
   if(name!=null){d.names[i]=name.trim().slice(0,20);u.showPatterns()}
  })
  command(line,'Clear slot',()=>{if(confirm('Clear pattern '+pad(d.current)+' and its linked sounds?'))b.clear()}).disabled=b.filled().length===1
  note(settings,'Tap a dashed pad to copy all rings and linked kits. Tap a queued pad again to cancel.')
 }
 function kit(u,settings){
  const a=u.api,v=a.kit()[a.selected]
  const tools=row(settings)
  command(tools,'Strike',()=>{if(!listen()){alert('Enable Canvas sound to hear the kit.');return}a.strike()})
  command(tools,'Reset view',()=>a.resetView())
  if(!u.input)command(tools,'+ Euclidean',()=>addSource(u))
  else note(tools,'P'+pad(a.slot)+' · '+letters[a.selected]+' / '+a.count+' voices')
  const tabs=row(settings)
  for(const key of ['Timbre','ADSR','Sample','Mixer']){
   const b=action(tabs,key,()=>{u.pmTab=key;rerender(u)})
   b.setAttribute('aria-pressed',String((u.pmTab||'Timbre')===key))
  }
  u.voiceMute=null
  u.voiceSlider=slider(settings,'Volume '+letters[a.selected],{min:0,max:100,step:1,get value(){return v.vol},format:n=>n+'%'},n=>a.mix(v,{vol:n}))
  u.voiceSlider.parentElement.style.gridColumn='1 / -1'
  function field(key,label,min=0,max=100,step=1,suffix='%',fn){
   const src={min,max,step,get value(){return v[key]},format:n=>n+suffix}
   slider(settings,label,src,n=>{v[key]=n;fn?.();a.change(v)})
  }
  if(u.pmTab==='ADSR'){
   field('attack','Attack',0,120,.1,' ms');field('decay','Decay',1,850,1,' ms')
   field('sustain','Sustain');field('release','Release',1,releaseLimit(v.id),1,' ms');field('gate','Gate length');field('rev','Reverb')
  }else if(u.pmTab==='Mixer'){
   for(let i=0;i<a.count;i++){
    const x=a.kit()[i],line=row(settings)
    const pick=action(line,letters[i]+' · '+(x.blend===100?'Sample':nameOf(x)),()=>a.select(i))
    pick.setAttribute('aria-pressed',String(i===a.selected))
    for(const key of ['mute','solo']){
     const btn=command(line,key,()=>{a.mix(x,{[key]:!x[key]});btn.setAttribute('aria-pressed',String(x[key]))})
     if(i===a.selected&&key==='mute')u.voiceMute=btn
     btn.setAttribute('aria-label',key+' '+letters[i]);btn.setAttribute('aria-pressed',String(x[key]))
    }
    if(i===a.selected){field('pan','Pan',-100,100,1,'');field('rev','Reverb')}
   }
   command(row(settings),'Clear mute / solo',()=>{for(const x of a.kit())x.mute=x.solo=false;a.mix(v,{});rerender(u)})
   slider(settings,'Kit output',{min:0,max:100,step:1,get value(){return u.gain},format:n=>n+'%'},n=>{u.gain=n;update(u)})
   const mute=command(row(settings),'Mute kit',()=>{u.muted=!u.muted;update(u);mute.setAttribute('aria-pressed',String(u.muted))})
   mute.setAttribute('aria-pressed',String(u.muted))
  }else if(u.pmTab==='Sample'){
   const file=el(settings,'input');file.type='file';file.accept='audio/*';file.hidden=true
   action(row(settings),'Load audio',()=>file.click())
   note(settings,v.sample?.name||'First four seconds · mono')
   file.onchange=async()=>{
    if(!file.files[0])return
    try{
     const sample=await readSample(file.files[0])
     if(!all().includes(u))return
     before();Object.assign(v,{sample,blend:100,start:0,end:100});a.change(v);rerender(u);persist()
    }catch(e){alert(e.message)}
   }
   if(v.sample){
    field('start','Start',0,99,.1,'%',()=>v.start=Math.min(v.start,v.end-1))
    field('end','End',1,100,.1,'%',()=>v.end=Math.max(v.end,v.start+1))
    field('blend','Sample mix',0,100,1,'%',()=>quickRefresh(u));field('tune','Tune',-24,24,.1,' st')
    command(row(settings),'Remove sample',()=>{Object.assign(v,{sample:null,start:0,end:100,blend:0});a.change(v);rerender(u)})
   }
  }else{
   field('tune','Tune',-24,24,.1,' st');field('impact','Impact');field('sat','Saturation');field('texture','Texture')
   field('instability','Instability');field('matter','Synthesis');field('body','Tail');field('rev','Reverb')
   if(v.blend===100)note(settings,'Lower Sample mix to hear the synthesizer.')
  }
 }
 function quickRefresh(u){u.quick.replaceChildren();quick(u,u.quick)}
 return {patterns,strip,kit,quick}
}
export { beatControls };
