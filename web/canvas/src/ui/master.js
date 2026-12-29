import { masterDefaults, setMaster, readMaster } from '../audio/master.js';

function masterControls({before,persist}){
 let values=setMaster()
 const views=[]
 function restore(data){
  values=setMaster(data)
  for(const draw of views)draw()
 }
 for(const id of ['canvasMaster','stageMaster']){
  const panel=document.getElementById(id)
  for(const [key,label] of [['volume','Volume'],['drive','Drive']]){
   const dial=document.createElement('div')
   dial.className='masterDial'
   dial.tabIndex=0
   dial.setAttribute('role','slider')
   dial.setAttribute('aria-label','Master '+key)
   dial.setAttribute('aria-valuemin','0')
   dial.setAttribute('aria-valuemax','100')
   dial.setAttribute('aria-orientation','vertical')
   dial.title='Master '+key+' · Drag up or right to increase · Shift for fine adjustment · Double-click to reset'
   dial.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6.1 25.9a14 14 0 1 1 19.8 0"/><path class="arc" pathLength="100" d="M6.1 25.9a14 14 0 1 1 19.8 0"/><circle cx="16" cy="16" r="10"/><path class="needle" d="M16 8v6"/></svg><span>'+label+'</span>'
   const readout=document.createElement('b')
   dial.append(readout);panel.append(dial)
   views.push(()=>{
    const value=values[key]
    dial.style.setProperty('--turn',(value*2.7-135)+'deg')
    dial.style.setProperty('--arc',value+' 100')
    dial.setAttribute('aria-valuenow',value)
    dial.setAttribute('aria-valuetext',value+'%')
    readout.textContent=value+'%'
   })
   let drag
   function change(value){
    value=Math.round(Math.max(0,Math.min(100,value)))
    if(value===values[key])return
    if(!drag||!drag.changed)before()
    if(drag)drag.changed=true
    restore({...values,[key]:value});persist()
   }
   dial.onpointerdown=e=>{
    if(e.button!==0||drag)return
    dial.focus();dial.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,value:values[key]}
   }
   dial.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=drag.y-e.clientY
    if(!drag.axis){
     if(Math.max(Math.abs(dx),Math.abs(dy))<2)return
     drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'
    }
    drag.value=Math.max(0,Math.min(100,drag.value+(drag.axis==='x'?dx:dy)/(e.shiftKey?5:1.2)))
    drag.x=e.clientX;drag.y=e.clientY
    change(drag.value)
   }
   dial.onlostpointercapture=dial.onpointercancel=dial.onpointerup=e=>{
    if(drag?.id===e.pointerId)drag=null
   }
   dial.ondblclick=()=>change(masterDefaults[key])
   dial.onkeydown=e=>{
    const v=values[key],step=e.shiftKey?5:1
    const keys={ArrowUp:v+step,ArrowRight:v+step,ArrowDown:v-step,ArrowLeft:v-step,
     PageUp:v+10,PageDown:v-10,Home:0,End:100,Enter:masterDefaults[key]}
    if(!Object.hasOwn(keys,e.key))return
    e.preventDefault();e.stopPropagation();change(keys[e.key])
   }
  }
 }
 restore(values)
 return {restore,monitor:masterMeter(),get values(){return values}}
}
export { masterControls };

function masterMeter(){
 const panels=['canvasMeter','stageMeter'].map(id=>{
  const panel=document.getElementById(id)
  panel.title='Master output · RMS and peak hold · dBFS'
  const rows=['Left','Right'].map(label=>{
   const row=document.createElement('div')
   row.className='vuChannel'
   row.setAttribute('role','meter')
   row.setAttribute('aria-label',label+' master level')
   row.setAttribute('aria-valuemin','-72');row.setAttribute('aria-valuemax','0')
   row.innerHTML='<b>'+label[0]+'</b><div class="vuTrack"><div class="vuFill"></div><div class="vuPeak"></div></div>'
   panel.append(row)
   return row
  })
  return rows
 })
 const db=v=>Math.max(-72,Math.min(0,20*Math.log10(v||0)))
 function paint(data){
  for(const rows of panels)rows.forEach((row,i)=>{
   const level=db(data?.[i].level),peak=db(data?.[i].peak)
   row.style.setProperty('--level',(level+72)/72*100+'%')
   row.style.setProperty('--peak',(peak+72)/72*100+'%')
   row.style.setProperty('--showPeak',peak>-72?1:0)
   const value=Math.round(level)
   if(row.getAttribute('aria-valuenow')!==String(value)){
    row.setAttribute('aria-valuenow',value)
    row.setAttribute('aria-valuetext',value===-72?'Below −72 dBFS':value+' dBFS')
   }
  })
 }
 let frame=0,last=-Infinity
 function tick(now){
  if(now-last>=30){last=now;paint(readMaster(now))}
  frame=requestAnimationFrame(tick)
 }
 paint(null)
 return on=>{
  if(on&&!frame)frame=requestAnimationFrame(tick)
  if(!on&&frame){cancelAnimationFrame(frame);frame=0;paint(null)}
 }
}
