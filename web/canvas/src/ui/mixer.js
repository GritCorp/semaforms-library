import { stripSettings, stripBounds } from '../audio/mixer.js';
import { stripMeter, limiterStatus, readMaster } from '../audio/master.js';

function mixPanel({$,el,before,persist,mixer,choose,thumbnail,all,selected}){
 const toggle=$('mixToggle'),panel=$('mixPanel'),row=$('mixRow'),main=$('mixMain')
 let strips=[],views=[],open=false,pre=false,frame=0,last=-Infinity,previous=[],config=null
 const device=u=>u?.id==='VOX-01'&&u.api.info().mode==='device'
 const num=u=>String(all().indexOf(u)+1).padStart(2,'0')
 function apply(){
  const solo=strips.some(u=>u.host.strip.solo)
  for(const u of strips){
   const h=u.host,v=h.strip
   h.stripSilent=v.mute||solo&&!v.solo
   h.stripGraph?.apply()
   if(device(u))u.api.syncDesk?.()
  }
 }
 function highlight(){
  for(const v of views){
   const active=v.u&&v.u===selected()
   v.box.classList.toggle('picked',!!active)
   if(active&&v.box!==config){
    const x=v.box.offsetLeft
    if(x<row.scrollLeft||x+v.box.offsetWidth>row.scrollLeft+row.clientWidth)row.scrollLeft=x
   }
  }
 }
 function sync(){
  const next=all().filter(u=>u.host.strip)
  const ids=next.map(u=>num(u)+device(u))
  const changed=next.length!==strips.length||next.some((u,i)=>u!==strips[i]||previous[i]!==ids[i])
  if(!changed)return
  strips=next;previous=ids;apply()
  if(open)render()
 }
 function button(parent,name,label,click){
  const b=el(parent,'button')
  b.textContent=name;b.title=label;b.setAttribute('aria-label',label);b.onclick=click
  return b
 }
 function range(parent,label,key,u,vertical=false){
  const master=!u,volume=key==='volume'
  const read=()=>volume?mixer.values.volume:master?stripSettings(mixer.values.mix,true)[key]:u.host.strip[key]
  const [min,max]=volume?[0,100]:stripBounds[key]
  const line=el(parent,'label',vertical?'mixSlider':'mixParam')
  const name=master?'Master':num(u)+' '+u.name
  if(!vertical)el(line,'span').textContent=label
  const val=el(line,'output')
  const r=el(line,'input')
  r.type='range';r.min=min;r.max=max;r.step=key==='level'?.5:1
  r.title=label+' · Double-click to reset'
  r.setAttribute('aria-label',name+' '+label)
  if(vertical)r.setAttribute('aria-orientation','vertical')
  function draw(){
   const x=read()
   const text=key==='pan'?x?Math.abs(x)+(x<0?' L':' R'):'C':
    volume||key==='room'||key==='echo'?x+'%':x===-60?'−∞ dB':(x>0?'+':'')+x+' dB'
   r.value=x;val.textContent=text;r.setAttribute('aria-valuetext',text)
  }
  let drag=false
  r.onpointerdown=()=>{drag=true;before()}
  r.onpointerup=r.onpointercancel=r.onlostpointercapture=()=>{drag=false}
  function change(x){
   if(x===read())return
   if(!drag)before()
   if(volume)mixer.restore({...mixer.values,volume:x})
   else if(master)mixer.restore({...mixer.values,mix:{...stripSettings(mixer.values.mix,true),[key]:x}})
   else{u.host.strip[key]=x;u.host.stripGraph?.apply();if(device(u))u.api.syncDesk?.()}
   draw();persist()
  }
  r.oninput=()=>change(+r.value)
  r.ondblclick=()=>change(volume?80:stripSettings(null,master)[key])
  draw()
  return draw
 }
 function build(u){
  const master=!u,h=u?.host,ext=device(u),name=master?'Master':num(u)+' '+u.name
  const box=el(master?main:row,'div','mixBox')
  const strip=el(box,'div','mixStrip')
  if(u)strip.onclick=()=>choose(u)
  const top=el(strip,'div','mixHead')
  if(master)el(top,'b').textContent='MASTER'
  else{
   const focus=button(top,num(u)+' '+u.id,'Select '+name,()=>choose(u))
   thumbnail(focus,u.id)
  }
  const opts=button(top,'···',name+' settings',()=>{
   config=config===box?null:box
   for(const v of views)v.fold()
   if(config&&!master)row.scrollLeft=box.offsetLeft+Math.max(0,box.offsetWidth-row.clientWidth)
   main.scrollLeft=0
  })
  const title=el(strip,'div','mixName');title.textContent=master?'Stereo out':u.name;title.title=name
  const sub=el(strip,'div','mixSub')
  if(master)sub.title='Limiter type and gain reduction'
  else if(ext)sub.textContent='Device · dry'
  else range(sub,'Pan','pan',u)
  const body=el(strip,'div','mixBody')
  const redraw=range(body,master?'Volume':'Fader',master?'volume':'level',u,true)
  const scale=el(body,'div','mixScale')
  for(const n of [0,-12,-24,-36,-48])el(scale,'span').textContent=n
  const bars=['L','R'].map(c=>{
   const bar=el(body,'div','mixMeter')
   const fill=el(bar,'div')
   bar.title=name+' '+c+' · dBFS'
   return fill
  })
  const bottom=el(strip,'div','mixBottom')
  const buttons=[]
  if(master){bottom.title='Gain reduction in dB';bottom.textContent='GR 0 dB'}
  else for(const [key,label] of [['mute','Mute'],['solo','Solo']]){
   const b=button(bottom,label[0],label+' '+name,()=>{
    before();h.strip[key]=!h.strip[key];apply();views.forEach(v=>v.paint());persist()
   })
   buttons.push(()=>b.setAttribute('aria-pressed',String(h.strip[key])))
  }
  const extra=el(box,'div','mixDetail')
  el(extra,'b').textContent=master?'MASTER / RETURNS':'GAIN / EQ / SENDS'
  range(extra,'Trim','trim',u)
  if(ext)el(extra,'p').textContent='Device speech bypasses EQ, pan, meters and recording. Level applies on the next line.'
  else for(const [key,label] of [['low','Low'],['mid','Mid'],['high','High'],['room','Reverb'],['echo','Delay']])range(extra,label,key,u)
  let tap
  const view={box,u,
   fold(){extra.hidden=config!==box;opts.setAttribute('aria-expanded',String(!extra.hidden))},
   paint(){
    buttons.forEach(f=>f())
    box.classList.toggle('silent',!!h?.stripSilent)
   },
   release(){tap?.close();tap=null},
   tick(now){
    let data
    if(master){
     const {mode,reduction}=limiterStatus()
     sub.textContent=mode
     bottom.textContent='GR '+Math.abs(reduction).toFixed(1)+' dB'
     bottom.classList.toggle('working',reduction<-.1)
     data=readMaster(now);redraw()
    }else if(!ext){
     tap??=stripMeter(h,pre);data=tap?.(now)
    }
    bars.forEach((bar,i)=>{
     const peak=data?.[i].peak||0
     bar.style.height=Math.max(0,Math.min(100,100+20*Math.log10(peak||.00001)*100/48))+'%'
     bar.classList.toggle('hot',peak>=1)
    })
   }}
  view.fold();view.paint();return view
 }
 function clear(){
  views.forEach(v=>v.release());views=[];config=null
  row.replaceChildren();main.replaceChildren()
 }
 function render(){
  const scroll=row.scrollLeft
  clear()
  $('mixCount').textContent=String(strips.length).padStart(2,'0')
  if(!strips.length)el(row,'div','mixEmpty').textContent='Add an instrument to create a channel.'
  views=[...strips.map(build),build(null)]
  row.scrollLeft=scroll;highlight()
 }
 function tick(t){
  if(t-last>40){last=t;views.forEach(v=>v.tick(t))}
  if(open)frame=requestAnimationFrame(tick)
 }
 function show(on){
  open=on;panel.hidden=!on;toggle.setAttribute('aria-expanded',String(on))
  document.body.classList.toggle('mixOpen',on)
  if(on){render();frame=requestAnimationFrame(tick)}
  else{clear();cancelAnimationFrame(frame)}
 }
 $('mixTap').onclick=()=>{
  pre=!pre;$('mixTap').textContent=pre?'Pre-fader':'Post-fader'
  views.forEach(v=>v.release())
 }
 toggle.onclick=()=>show(!open)
 $('mixClose').onclick=()=>{show(false);toggle.focus()}
 return {sync,highlight,refresh(){if(open)render()}}
}
export { mixPanel };
