import { factoryNames, factoryKit, encodeKit, decodeKit, library } from '../core/kits.js';
import { pad, letters } from '../core/patterns.js';
import { copyKit } from '../elements/percussion.js';
import { nameOf } from '../audio/pm-synthesis.js';
import { classicIds, classicWave } from '../audio/classic-drums.js';
import { sharedAudio } from '../audio/master.js';
import { percussionAudio } from '../audio/percussion.js';

function mountKits(u,footer,{el,action,before,persist,listen}){
 const a=u.api,button=action(footer,'Kits',open),label=el(button,'span')
 button.className='kitPicker'
 button.setAttribute('aria-haspopup','dialog')
 u.refreshKits=()=>{label.textContent=a.kitName();button.title='Percussion kits '+label.textContent}
 u.refreshKits()
 function open(){
  // Pin both the source snapshot and the destination while a chain keeps moving.
  const slot=a.slot,target='P'+pad(slot),bank=u.input?.api.bank
  const current={voices:copyKit(a.kit()),count:a.count,name:a.kitName()}
  const dialog=document.getElementById('kitLibrary')
  dialog.replaceChildren()
  const preview=percussionAudio({ensemble:{},delay:{}})
  let kit=current,padVoices,ticket=0,closed=false
  // Build one source at a time between frames, ahead of the first drum hit.
  const queue=classicIds.slice()
  function warm(){
   if(closed||!queue.length)return
   classicWave(queue.shift())
   requestAnimationFrame(warm)
  }
  requestAnimationFrame(warm)
  const row=()=>el(dialog,'div','kitRow')
  const header=row()
  el(header,'b').textContent='PM-01 / Kits · '+target
  action(header,'Close ×',()=>dialog.close())
  const tabs=row()
  const buttons=['Current',...factoryNames].map((n,i)=>action(tabs,n,()=>show(i?{name:n,voices:factoryKit(n),count:16}:current)))
  const list=row(),saved=el(list,'select')
  saved.setAttribute('aria-label','Saved kits')
  const remove=action(list,'Delete',async()=>{
   const key=saved.value
   if(!key||!confirm('Delete “'+key+'” from this browser?'))return
   try{await library('delete',key);show(current);await refresh()}catch{unavailable()}
  })
  remove.disabled=true
  const note=el(dialog,'div','kitNote')
  const grid=el(dialog,'div','kitGrid')
  const pads=Array.from(letters,(letter,i)=>{
   const b=action(grid,'',()=>{
    try{
     sharedAudio().resume().catch(()=>status.textContent='Audio unavailable.')
     preview.sound(true)
     preview.hit(padVoices,{i,count:16})
    }catch{status.textContent='Audio unavailable.'}
   })
   el(b,'b').textContent=letter
   return el(b,'span')
  })
  const apply=row(),scope=el(apply,'label'),all=el(scope,'input')
  all.type='checkbox'
  scope.append('All patterns')
  scope.hidden=!bank||bank.filled().length<2
  const load=action(apply,'',()=>{
   before()
   a.loadKit(kit.voices,kit.name,all.checked?bank.filled():[slot],kit.count)
   persist();dialog.close()
  })
  load.className='kitLoad'
  all.onchange=()=>load.textContent=all.checked?'Load all patterns':'Load kit → '+target
  all.onchange()
  const edit=row(),name=el(edit,'input')
  name.type='text';name.maxLength=40;name.placeholder='Name your kit';name.setAttribute('aria-label','Kit name')
  const file=()=>encodeKit(name.value.trim()||kit.name||'PM-01 '+target,kit.voices,kit.count)
  const save=action(edit,'Save kit',async()=>{
   const data=file()
   if(!name.value.trim()||factoryNames.includes(data.name)){
    status.textContent='Choose a new name for your kit.';name.focus();return
   }
   const id=ticket
   save.disabled=true
   try{
    try{await library('add',data)}catch(e){
     if(e?.name!=='ConstraintError')throw e
     if(id!==ticket||closed||!confirm('Replace “'+data.name+'” in this browser?'))return
     await library('put',data)
    }
    if(id!==ticket||closed)return
    show(decodeKit(data),data.name)
    await refresh(data.name)
    if(saved.value===data.name)status.textContent='Saved in this browser.'
   }catch{unavailable()}finally{save.disabled=false}
  })
  const files=row(),input=el(files,'input')
  input.type='file';input.hidden=true;input.accept='.json,application/json'
  action(files,'Import',()=>input.click())
  action(files,'Export',()=>{
   const data=file(),link=document.createElement('a')
   link.download=data.name.replace(/[^\p{L}\p{N} _-]/gu,'_')+'.pm-kit.json'
   link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  })
  const status=el(dialog,'div','kitNote')
  status.setAttribute('role','status')
  function unavailable(){status.textContent='Browser storage unavailable. Use Export to keep a copy.'}
  async function refresh(key=''){
   const names=await library('getAllKeys')
   if(closed)return
   saved.replaceChildren(new Option('Saved kits · '+names.length,''))
   for(const n of names)saved.add(new Option(n,n))
   saved.value=key&&kit.name===key?key:''
   remove.disabled=!saved.value
  }
  function show(next,key=''){
   ++ticket
   kit=next
   padVoices=kit.voices.map(v=>({...v,mute:false,solo:false}))
   preview.cancel(true)
   const live=bank&&listen()&&!u.muted&&next!==current&&u.input.transportState==='playing'
   a.audition(live?next.voices:null)
   saved.value=key;remove.disabled=!key
   name.value=factoryNames.includes(next.name)?'':next.name
   status.textContent='Save in this browser or export a portable copy.'
   note.textContent=(live?'Previewing on the loop':'Tap a pad to audition')+' · '+(bank?current.count+' rings':kit.count+' voices')
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0?next===current:next!==current&&!key&&factoryNames[i-1]===next.name)))
   pads.forEach((s,i)=>{
    const v=kit.voices[i],sample=v.sample&&v.blend===100
    s.textContent=sample?v.sample.name:nameOf(v)+(next.name==='909'&&i>=11?' II':'')
    const b=s.parentNode
    b.title=letters[i]+' · '+s.textContent
    b.classList.toggle('outside',i>=(bank?current.count:kit.count))
    if(v.mute)b.title+=' (muted in pattern)'
   })
  }
  saved.onchange=async()=>{
   const key=saved.value,id=++ticket
   if(!key)return show(current)
   try{
    const data=await library('get',key)
    if(id===ticket&&!closed)show(decodeKit(data),key)
   }catch{if(id===ticket&&!closed){show(current);unavailable()}}
  }
  input.onchange=async()=>{
   const f=input.files[0],id=++ticket
   if(!f)return
   input.value=''
   try{
    if(f.size>9000000)throw Error()
    const data=decodeKit(JSON.parse(await f.text()))
    if(id===ticket&&!closed)show(data)
   }catch{status.textContent='Could not read this PM-01 kit. Choose a valid kit file.'}
  }
  dialog.onclose=()=>{closed=true;a.audition(null);preview.stop();dialog.replaceChildren();dialog.onclose=null}
  show(current);refresh().catch(unavailable);dialog.showModal()
 }
}
export { mountKits };
