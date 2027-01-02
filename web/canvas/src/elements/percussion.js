import { releaseLimit } from '../audio/classic-drums.js';
import { modelIds, initial, voice, invalidate } from '../audio/pm-synthesis.js';
import { percussionAudio } from '../audio/percussion.js';
import { membraneField, membraneView } from './membranes.js';

/* PM-01 */ // Percussive Matter — a separate bank of sounds for each sequencer slot.
function newKit(){
 return Array.from({length:16},(_,i)=>voice(initial[i%initial.length]))
}
function copyKit(kit){return kit.map(v=>({...v}))}
function saveKits(kits){
 const samples=[],refs=new Map()
 const slots=kits.map(vs=>vs&&vs.map(v=>{
  if(!v.sample)return {...v}
  if(!refs.has(v.sample)){refs.set(v.sample,samples.length);samples.push({...v.sample})}
  return {...v,sample:refs.get(v.sample)}
 }))
 return {slots,samples}
}
function restoreKits(data){
 if(!data?.slots)return [newKit()]
 if(!Array.isArray(data.slots)||data.slots.length>16||!Array.isArray(data.samples)||data.samples.length>256)throw Error('Invalid percussion bank')
 const samples=data.samples.map(s=>{
  if(typeof s?.data!=='string'||s.data.length>512000||s.data.length<1280||s.data.length%4||atob(s.data).length%2)throw Error('Invalid percussion sample')
  return Object.freeze({name:String(s.name).slice(0,64),data:s.data})
 })
 const range={tune:[-24,24],pan:[-100,100],attack:[0,120],decay:[1,850],gate:[1,100]}
 return data.slots.map(vs=>{
  if(!vs)return null
  if(vs.length!==16)throw Error('Invalid kit size')
  return vs.map(item=>{
   if(!modelIds.includes(item.id))throw Error('Invalid sound model')
   const v=voice(item.id)
   for(const k of Object.keys(v)){
    if(typeof v[k]==='boolean')v[k]=item[k]===true
    if(typeof v[k]!=='number')continue
    const [min,max]=k==='release'?[1,releaseLimit(item.id)]:range[k]??[0,100]
    if(Number.isFinite(item[k]))v[k]=Math.max(min,Math.min(max,item[k]))
   }
   if(item.sample!=null){
    if(!Number.isInteger(item.sample)||!samples[item.sample])throw Error('Missing PCM')
    v.sample=samples[item.sample]
   }
   if(v.end-v.start<.999){v.start=0;v.end=100}
   return v
  })
 })
}
function mountPercussion(host,query){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 root.innerHTML='<style>canvas{display:block;width:100%;height:100%;touch-action:none}</style><canvas id="canvas" aria-label="Resonant membranes. Tap to strike and select a voice. Drag to orbit, pinch or scroll to zoom."></canvas>'
 const canvas=root.getElementById('canvas'),screen=membraneView(host,canvas,query.has('thumb'),strike)
 const engine=percussionAudio(host),flashes=new WeakMap()
 let audition=null,names=Array(16).fill(''),kits=[newKit()],slot=0,count=3,selected=0,playing=true,alive=true,tempo=1
 let last=performance.now(),painted=-Infinity,pal={},clock=0
 function kit(n=slot){
  if(!kits[n]){names[n]=names[slot];kits[n]=copyKit(kits[slot])}
  return kits[n]
 }
 function bind(index,n){
  if(slot===index&&count===n)return
  kit(index);slot=index;count=n;selected=Math.min(selected,count-1);host.refreshKit?.();host.syncMix?.()
 }
 function pulse(e){
  const vs=audition||kit(e.slot),v=vs[e.i]
  if(!v)return
  engine.hit(vs,e)
  flashes.set(v,{time:performance.now()+1000*(e.delay||0),amp:e.amp??1})
 }
 function strike(i=selected){
  if(i<0||i>=count)return
  selected=i;host.refreshKit?.();host.syncMix?.()
  pulse({slot,i,count,amp:.95})
 }
 function draw(now){
  screen.step(now)
  const voices=(audition||kit()).slice(0,count)
  const field=membraneField(voices,selected,now,flashes,pal)
  host.motionTime=clock;host.power=field.power
  if(host.geometry)host.geometry=field.lines
  screen.draw(field,pal,voices,selected,slot)
 }
 function tick(t){
  if(!alive||!host.isConnected)return
  if(playing)clock+=Math.max(0,t-last)*tempo*.001
  last=t
  if(t-painted>=30){painted=t;draw(t);engine.update();host.onFrame?.()}
  requestAnimationFrame(tick)
 }
 host.instrument={
  preview(){draw(performance.now());return canvas.toDataURL()},paint(p){pal=p},view:screen.view,resetView:screen.resetView,show(){},rate(v){tempo=v},
  state(){return {...screen.camera(),membranes:1,params:{slot,count,selected,...(names.some(Boolean)?{kitNames:names.slice()}:{}),...saveKits(kits)}}},
  restore(s){
   if(!s)return
   if(s.membranes)screen.view(s.yaw,s.pitch,s.zoom)
   const p=s.params
   kits=restoreKits(p)
   names=Array.from({length:16},(_,i)=>String(p.kitNames?.[i]||'').slice(0,40))
   slot=Number.isInteger(p.slot)&&kits[p.slot]?p.slot:0
   if(!kits[slot])kits[slot]=newKit()
   count=Number.isInteger(p.count)&&p.count>=1&&p.count<=16?p.count:3
   selected=Number.isInteger(p.selected)&&p.selected>=0&&p.selected<count?p.selected:0
  },
  kit,bind,pulse,strike,
  kitName(n=slot){return names[n]||''},
  audition(vs){audition=vs},
  loadKit(vs,name,slots=[slot],size=count){
   audition=null
   for(const i of slots){kits[i]=copyKit(vs);names[i]=name}
   if(!host.linked){count=size;selected=Math.min(selected,count-1)}
   host.refreshKit?.();host.syncMix?.()
  },
  copy(from,to){kits[to]=copyKit(kit(from));names[to]=names[from]},
  clear(i){if(i!==slot){kits[i]=null;names[i]=''}},
  change(v){invalidate(v);engine.remix()},
  mix(v,values){Object.assign(v,values);engine.remix();host.syncMix?.()},
  get slot(){return slot},get count(){return count},get selected(){return selected},
  select(i){selected=i;host.refreshKit?.();host.syncMix?.()},
  volume:engine.volume,sound:engine.sound,cancel:engine.cancel,
  play(on){playing=on;engine.play(on)},
  stop(){alive=false;screen.stop();engine.stop()}
 }
 if(!query.has('thumb'))requestAnimationFrame(tick)
}
export { mountPercussion, newKit, copyKit, saveKits, restoreKits };
