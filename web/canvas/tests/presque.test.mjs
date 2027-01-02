import { mountPercussion } from '../src/elements/percussion.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { items } from '../src/elements/catalog.js'
import { mountSeries } from '../src/elements/series.js'
import { mountSpace } from '../src/elements/space.js'
import { mountMatter } from '../src/elements/matter.js'
import { controlSignal, performanceSettings } from '../src/core/performance.js'
import { mountFaces } from '../src/ui/faces.js'
import { drawScene } from '../src/ui/scene.js'
import { serializeComposition, parseComposition } from '../src/core/composition.js'
const noop=()=>{}
let strokes=0
const brush=new Proxy({}, {get(obj,k){return (...args)=>{
 if(['arc','fillRect','lineTo','moveTo'].includes(k)){
  assert(args.slice(0,2).every(Number.isFinite),k+' invalid position')
  strokes++
 }
}}})
class Node {
 constructor(tag='div'){
  this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.nodes={};this.dataset={}
  this.style={setProperty:noop};this.classList={add:noop,toggle:noop,remove:noop,contains:()=>false}
  this.clientWidth=330;this.clientHeight=185;this.textContent='';this.isConnected=true
 }
 getContext(){return brush}
 get firstChild(){return this.children[0]||{textContent:this.textContent}}
 get lastElementChild(){return this.children.at(-1)||{}}
 get innerHTML(){return this.html||""}
 set innerHTML(html){
  this.html=html
  this.children=[]
  for(const _ of html.matchAll(/class="metric"/g)){let m=new Node();m.children=[{},{}];this.children.push(m)}
 }
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 getElementById(k){return this.nodes[k]??=new Node()}
 querySelector(s){return this.getElementById(s)}
 querySelectorAll(){return []}
 addEventListener(){}
 removeEventListener(){}
 append(...a){
  for(const node of a){
   if(typeof node==='object'){
    const parent=node.parentElement
    if(parent)parent.children=parent.children.filter(child=>child!==node)
    node.parentElement=this
   }
   this.children.push(node)
  }
 }
 get options(){return this.children}
 add(a){this.append(a)}
 remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(n=>n!==this)}
 replaceChildren(...a){this.children=[];this.append(...a)}
 attachShadow(){return this.shadowRoot=new Node()}
 click(){this.onclick?.({detail:1})}
 setPointerCapture(){}
}
const doc=new Node(),jobs=[]
Object.assign(globalThis,{
 document:doc,window:globalThis,innerWidth:1350,devicePixelRatio:1,
 removeEventListener:noop,addEventListener:noop,Option:class{},matchMedia:()=>({matches:false}),
 getComputedStyle:()=>({getPropertyValue:()=>'#ffffff'}),
 ResizeObserver:class{observe(){}disconnect(){}},
 requestAnimationFrame:cb=>jobs.push(cb)
})
doc.createElement=t=>new Node(t)
const catalog=new Map(items.map(t=>[t[1],t]))
const pal=()=>({paper:'#232323',mid:'#abaea7',hair:'#41433f',soft:'#444444'})
async function controllerFixture(){
 doc.nodes={}
 const {readFileSync}=await import('node:fs')
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const script=html.split('<script type="module">')[1].split('</script>')[0]
 Object.assign(globalThis,{
  location:{search:''},localStorage:{getItem:()=>null,setItem:noop},
  MutationObserver:class{observe(){}},cancelAnimationFrame:noop,innerHeight:850
 })
 Node.prototype.toDataURL=()=> 'data:,'
 Node.prototype.showModal=function(){this.open=true}
 Node.prototype.getBoundingClientRect=()=>({top:0,bottom:700,left:0,right:1300})
 Node.prototype.offsetHeight=410
 doc.body=new Node()
 doc.getElementById('family').add({})
 Object.assign(doc.getElementById('stage'),{clientWidth:1320,clientHeight:690})
 jobs.length=0
 const find=(root,pred)=>pred(root)?root:(root?.children||[]).map(child=>find(child,pred)).find(Boolean)
 const byText=(root,text)=>find(root,n=>n.tagName==='BUTTON'&&n.textContent===text)
 return {script,find,byText}
}
import { pitchTime, chamber, gains } from '../src/audio/dialogue.js'
import { drawVoices,portraitResolution,pauseTime,settings } from '../src/elements/presque.js'
import { readFileSync } from 'node:fs'
import { takes } from '../src/audio/takes.js'
test('Presque startup, settings, duplication, stage, restore and hot controls',async()=>{
 const {script,find,byText}=await controllerFixture()
 doc.documentElement={hasAttribute:key=>key==='data-presque'}
 let get
 Function('inspectStart',script.replace('\nopenCanvas()\n','\nopenCanvas()\ninspectStart(()=>({snapshot,sound,units,restore,duplicate,remove,transport}))\n'))(f=>get=f)
 const {units,sound,snapshot,restore,duplicate}=get()
 assert.equal(sound,false)
 const u=units[0]
 assert.equal(u.id,'VOX-01');assert(u.expanded)
 const portrait=u.host.shadowRoot.getElementById('canvas')
 const camera=()=>{const {yaw,pitch,zoom}=u.api.state();return [yaw,pitch,zoom]}
 assert.deepEqual(camera(),[0,0,1])
 const pointer=(pointerId,x,y,timeStamp)=>({pointerId,x,y,timeStamp})
 portrait.onpointerdown(pointer(1,10,20,0))
 portrait.onpointermove(pointer(1,60,40,40))
 portrait.onpointerup(pointer(1,60,40,41))
 const dragged=camera()
 assert(dragged[0]&&dragged[1])
 for(const job of jobs.splice(0))job(performance.now()+100)
 assert.notEqual(camera()[0],dragged[0])
 portrait.onpointerdown(pointer(1,10,20,110))
 portrait.onpointerdown(pointer(2,110,20,111))
 portrait.onpointermove(pointer(2,160,20,120))
 portrait.onpointerup(pointer(1,10,20,125))
 portrait.onpointerup(pointer(2,160,20,126))
 assert.equal(camera()[2],1.5)
 const saved=u.api.state()
 portrait.ondblclick()
 assert.deepEqual(camera(),[0,0,1])
 u.api.restore(saved)
 assert.deepEqual(camera(),[saved.yaw,saved.pitch,1.5])
 for(const [name,v] of [['Reply gap',2.4],['A · Pitch',-4.1],['B · Pitch',6],['B · Speed',1.25],['Reverb',42]]){
  const n=find(u.box,e=>e?.attrs?.['aria-label']===name)
  assert(n,name);n.value=v;n.oninput()
 }
 const params=u.api.state().params
 assert.equal(params.gap,2.4);assert.equal(params.wet,42);assert.equal(params.pitchA,-4.1)
 assert.equal(params.pitchB,6);assert.equal(params.rateB,1.25)
 for(const name of ['Next','Hold','Resume','Replay','Alternate'])byText(u.box,name).click()
 u.flip(-1)
 for(const job of jobs.splice(0))job(performance.now()+200)
 assert(u.host.geometry.length)
 u.flip(-1);u.flip(1);u.flip(1)
 duplicate(u);assert.equal(units.length,2)
 const s=snapshot();restore(s)
 assert.deepEqual(get().units[1].api.state().params,params)
 for(const u of get().units)u.api.stop()
})
test('voice rate and pitch remain independent at all corners and center',()=>{
 for(const sr of [24000,44100,48000])for(const st of [-12,0,7,12])for(const rate of [.5,1,1.65]){
  const input=Float32Array.from({length:sr},(_,i)=>Math.sin(2*Math.PI*180*i/sr))
  const {pcm,speed}=pitchTime(input,sr,rate,st)
  assert(pcm.every(Number.isFinite))
  const duration=pcm.length/(sr*speed)
  assert(Math.abs(duration-1/rate)<.0001)
  const hz=pcm.reduce((n,x,i)=>n+(x>=0&&pcm[i-1]<0),0)/duration
  assert(Math.abs(hz-180*2**(st/12))<4, [sr,st,rate,hz].join())
 }
})
test('reverb has distinct channels, controllable wet gain and a decaying tail',()=>{
 const a=chamber(48000,3.2,0),b=chamber(48000,3.2,1)
 const energy=x=>x.reduce((s,v)=>s+v*v,0)
 assert.equal(a.length,153600);assert.notDeepEqual(a,b);assert(energy(a)>.5)
 assert(energy(a.slice(96000))<energy(a.slice(0,48000))*.001)
 assert.deepEqual(gains(0),[1,0]);assert(gains(100)[0]<1e-14)
 assert(Math.abs(energy(gains(30))-1)<1e-8)
})
test('dialogue pauses, settings validation',()=>{
 let p=settings({gap:2,rest:7,variation:25,pitchA:73,rateB:0})
 assert.equal(p.pitchA,12);assert.equal(p.rateB,.5)
 assert.equal(pauseTime(p,'repos',0),7000)
 assert.equal(pauseTime(p,'constat',1),2500)
 assert.equal(pauseTime(p,'objection',-1),1500)
})
test('web starts on recordings. Opt in on the info face, remove dry-only controls, return to reverb',async()=>{
 const {script,find,byText}=await controllerFixture()
 doc.documentElement={hasAttribute:key=>key==='data-presque'}
 let get
 globalThis.speechSynthesis={getVoices:()=>['Audrey','Thomas'].map(name=>({name,lang:'fr-FR',localService:true}))}
 Function('inspectStart',script.replace('\nopenCanvas()\n','\nopenCanvas()\ninspectStart(()=>({units}))\n'))(f=>get=f)
 const u=get().units[0], control=name=>find(u.box,e=>e?.attrs?.['aria-label']===name)
 assert.equal(u.api.info().mode,'recorded')
 assert(!control('Voice engine'));assert(!control('Reverb').disabled)
 u.flip(1)
 byText(u.box,'Enable device speech · dry').click()
 assert.equal(u.api.info().mode,'device');assert.equal(u.face,0)
 assert(!control('Reverb'));assert(u.fxButton.hidden)
 u.flip(1)
 byText(u.box,'Return to recordings + effects').click()
 assert.equal(u.api.info().mode,'recorded');assert.equal(u.face,0)
 assert(!control('Reverb').disabled);assert(!u.fxButton.hidden)
 u.api.stop()
 delete globalThis.speechSynthesis
})
test('Studio engine picker, input controls, and voice readiness survive actual UI rebuilds',async()=>{
 const {script,find}=await controllerFixture()
 doc.documentElement={hasAttribute:key=>['data-studio','data-presque'].includes(key)}
 location.hostname='127.0.0.1'
 let get,mode='recorded',generation=0,roomMode='essai'
 globalThis.fetch=async (path,opts)=>{
  const d=JSON.parse(opts.body)
  if(path==='/engine'){mode=d.mode;generation++}
  if(path==='/inputs')roomMode=d.mode
  return {ok:true,json:async()=>({present:true,mode,name:mode,generation,roomMode,inputState:'ready',state:'ready',switchable:true,installed:['voxtral','pocket'],ban:'dieu*',voices:['A','B'].map(id=>({id,name:mode+id}))})}
 }
 const wait=()=>new Promise(r=>setTimeout(r,10))
 Function('inspectStart',script.replace('\nopenCanvas()\n','\nopenCanvas()\ninspectStart(()=>({units}))\n'))(f=>get=f)
 const u=get().units[0],control=name=>find(u.box,e=>e?.attrs?.['aria-label']===name)
 try{
  await wait()
  for(const name of ['pocket','voxtral','recorded']){
   const select=control('Voice engine');assert(select&&!select.disabled)
   select.value=name;select.onchange();await wait()
   assert.equal(u.api.info().mode,name)
   assert.equal(u.api.voices()[0].name,name+'A')
   assert(!control('Reverb').disabled)
  }
  control('Presence').value='osc';control('Presence').onchange();await wait()
  assert.equal(u.api.info().inputMode,'osc')
 }finally{u.api.stop()}
})

test('Presque link opens separately, while Voice remains on the normal shelf',async()=>{
 for(const demo of [true,false]){
  const {script,find}=await controllerFixture()
  doc.documentElement={hasAttribute:()=>false}
  location.search=demo?'?element=VOX-01':''
  const keys=[]
  localStorage.getItem=k=>{keys.push(k);return null}
  let get
  Function('inspectStart',script.replace('\nopenCanvas()\n','\nopenCanvas()\ninspectStart(()=>({units,key,sound,catalog,insert}))\n'))(f=>get=f)
  const {units,key,sound,catalog,insert}=get()
  assert.equal(sound,false)
  assert.equal(catalog.size,76)
  assert.equal(catalog.get('VOX-01')[2],'Voice')
  assert.equal(keys.includes(key),true)
  if(demo){
   assert(key.startsWith('sf.canvas.presque.'))
   assert(!keys.some(k=>k.startsWith('sf.canvas.prism.')))
   assert.deepEqual(units.map(u=>u.id),['VOX-01'])
  }else{
   assert(key.startsWith('sf.canvas.prism.'))
   assert(units.some(u=>u.id==='PM-01'))
   insert('VOX-01')
  }
  const u=units.find(u=>u.id==='VOX-01')
  assert.equal(u.api.info().mode,'recorded')
  u.api.setScene(2)
  assert.equal(u.api.state().scene,2)
  u.flip(1)
  const link=find(u.box,e=>e?.tagName==='A'&&e?.textContent==='Download Mac Studio ↗')
  assert(link.href.endsWith('/web/presque/Presque-Studio-Mac-03.zip'))
  for(const u of units)u.api.stop()
 }
})
test('Three scenes contain 18 standalone mono MP3 takes',()=>{
 assert.deepEqual([0,1,2].map(n=>takes.filter(t=>t.scene===n).length),[8,5,5])
 for(const t of takes){
  const b=Buffer.from(t.audio,'base64')
  assert(b.length>3500 && b[0]===255 && (b[1]&224)===224)
  assert(t.text && ['A','B'].includes(t.who))
 }
})

test('Presque animates only the speaking lips and keeps both noses still',()=>{
 const palette={blue:'#0061FF',ink:'#171816'}
 const c={save:noop,restore:noop,rect:noop,clip:noop,beginPath:noop,moveTo:noop,lineTo:noop,stroke:noop}
 function render(speaker,opening){
  const geometry=[]
  drawVoices(c,438,216,false,palette,speaker,opening,geometry)
  return geometry
 }
 const rest=render('A',0)
 const depths=rest.flatMap(([points])=>points.map(p=>p[2]))
 assert(Math.max(...depths)-Math.min(...depths)>.6)
 for(const [points,,alpha] of rest){
  assert(points.length>1&&alpha>=0&&alpha<=1)
  assert(points.every(p=>p.every(Number.isFinite)))
 }
 for(const [speaker,colour] of [['A',palette.blue],['B',palette.ink]]){
  const speaking=render(speaker,1)
  let raised=false,lowered=false,forward=false
  for(const [i,[row,ink]] of rest.entries()){
   for(const [j,[x,y,z]] of row.entries()){
    const [X,Y,Z]=speaking[i][0][j]
    assert.equal(X,x)
    if(ink!==colour||y>0){
     assert.equal(Y,y)
     assert.equal(Z,z)
    }
    assert(Z>=z)
    forward ||= Z>z
    raised ||= Y>y
    lowered ||= Y<y
   }
  }
  assert(raised&&lowered&&forward)
 }
})

test('Presque quarter turn brings both noses inward on the card, Visuals and Stage',()=>{
 const palette={blue:'#0061FF',ink:'#171816'}
 const xs=[[],[]]
 const trace=x=>xs[x<300?0:1].push(x)
 const c={save:noop,restore:noop,rect:noop,clip:noop,beginPath:noop,moveTo:trace,lineTo:trace,stroke:noop,
  setTransform:noop,clearRect:noop,fillRect:noop}
 const geometry=[]
 drawVoices(c,600,400,true,palette,'A',0,geometry,{yaw:90,pitch:0,zoom:1})
 // The projecting noses extend further towards the centre than the backs.
 assert(Math.max(...xs[0])>230)
 assert(Math.min(...xs[1])<370)
 const canvas={clientWidth:600,clientHeight:400,getContext:()=>c}
 const visual={form:'Wire',scale:100,height:100,react:0,spin:15,yaw:30,pitch:0}
 const host={portraitPivot:1,geometry:[-1,1].map(x=>[[[x,0,0],[x,0,.5]],palette.ink,1]),motionTime:4}
 for(const wide of [false,true]){
  xs[0].length=xs[1].length=0
  drawScene(canvas,[{host,visual,x:0,y:0,w:600,h:400}],wide?{yaw:0,pitch:0,scale:100}:visual,palette,wide)
  assert(xs[0][1]>xs[0][0]&&xs[1][1]<xs[1][0])
 }
})

test('Presque resolves Canvas zoom on Retina while bounding large backing stores',()=>{
 assert.equal(portraitResolution(436,216,2,1),2)
 assert.equal(portraitResolution(436,216,2,4),8)
 for(const [w,h] of [[1300,1100],[1300,260]]){
  const ratio=portraitResolution(w,h,2,4)
  assert(w*ratio<=4096&&w*h*ratio*ratio<=8000001)
 }
})
