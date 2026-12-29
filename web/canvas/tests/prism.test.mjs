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
function instrument(id){
 const host=new Node(),group=catalog.get(id)[0]
 const mount={series:mountSeries,space:mountSpace,matter:mountMatter}[group]
 mount(host,new URLSearchParams({id,mini:1}))
 const u={host,api:host.instrument,box:new Node(),gain:36,id,name:catalog.get(id)[3],panel:new Node(),quick:new Node(),x:0,y:0,w:345,h:355,speed:1}
 const bar=new Node()
 const update=()=>u.syncVolume?u.syncVolume(true):u.syncTransport(true)
 mountFaces(u,bar,new Node(),{before:noop,persist:noop,choose:noop,arrange:noop,update,catalog,all:()=>[u],pal,showDetails:noop})
 u.bar=bar;update()
 return u
}
test('all Canvas instruments rotate in both directions, render geometry, preserve state and accept every effect',()=>{
 for(const item of items){
  jobs.length=0
  const u=instrument(item[1]),state=u.api.state()
  u.bar.firstChild.click()
  assert.equal(u.face,2)
  u.api.play(true)
  const before=strokes
  for(const job of jobs.splice(0))job(performance.now()+100)
  assert(u.host.geometry.length,item[1])
  assert(strokes>before)
  assert(Number.isFinite(u.host.motionTime))
  for(const effect of ['Fold','Fault','Slit light']){
   u.visual.effect=effect
   drawScene(new Node(),[u],u.visual,pal(),true)
  }
  u.flip(-1);assert.equal(u.face,1)
  u.flip(-1);assert.equal(u.face,0)
  const left=u.bar.firstChild,right=u.bar.children.at(-1)
  for(const [side,face] of [[right,1],[left,2],[right,1],[right,0],[left,2],[left,0]]){
   side.click()
   assert.equal(u.face,face)
   assert.equal(left.title,face===2?'Instrument':'Visuals')
   assert.equal(right.title,face===1?'Instrument':'Information')
  }
  assert.deepEqual(u.api.state().params,state.params)
  u.api.stop()
 }
})
test('drag, mute, double-tap and keyboard volume preserve the face',()=>{
 const u=instrument('FRQ-05'),b=u.speaker
 u.flip(1)
 const p={pointerId:1,clientY:120}
 b.onpointerdown(p);b.onpointermove({...p,clientY:70});b.onpointerup(p)
 assert.equal(u.gain,72);assert(!u.muted)
 b.onpointerdown(p);b.onpointerup(p);assert(u.muted)
 b.onpointerdown(p);b.onpointerup(p);assert(!u.muted);assert.equal(u.gain,40)
 b.onkeydown({key:'ArrowDown',preventDefault:noop});assert.equal(u.gain,39)
 assert.equal(u.face,1)
})
test('voice A gates 5 steps out of 16, modulation varies and visual bounds are finite',()=>{
 const p={bpm:60,voices:[{steps:16,hits:5,rotation:3}]}
 assert.equal(Array.from({length:16},(_,i)=>controlSignal('SEQ-03',p,i/4)).reduce((a,b)=>a+b),5)
 assert(controlSignal('WAV-01',{a:0},.5)>.5)
 assert.equal(performanceSettings({scale:Infinity}).scale,100)
 assert.equal(performanceSettings({form:'bad'}).form,'Hybrid')
})
test('connections, edited Euclidean patterns and independent visual values round trip',()=>{
 const a=instrument('SEQ-03'),b=instrument('FRQ-05')
 b.visual.height=185;b.input=a;b.inputRing=2
 a.api.ring().lengths[4]=175;a.api.ring().release=220
 const s=a.api.state();s.params.voices[0].hits=3;a.api.restore(s)
 const json=serializeComposition({units:[a,b],x:0,y:0,z:1})
 const out=parseComposition(json,catalog)
 assert.equal(out.units[1].source,0)
 assert.equal(out.units[1].inputRing,2)
 assert.equal(out.units[0].state.params.voices[0].lengths[4],175)
 assert.equal(out.units[0].state.params.voices[0].release,220)
 assert.equal(out.units[0].state.params.voices[0].hits,3)
 assert.equal(out.units[1].visual.height,185)
 assert.equal(out.units[0].visual.height,100)
})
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
function startupState(script){
 let result
 Function('inspectStart',script.replace('\nopenCanvas()\n','\nopenCanvas()\ninspectStart(snapshot(),sound)\n'))((json,sound)=>{result={data:JSON.parse(json),sound}})
 return result
}
test('first launch loads Ridge and Ribbon with both routes, saved FX and sound off',async()=>{
 const {openingComposition}=await import('../src/core/opening.js')
 for(const width of [390,1320]){
  const {script}=await controllerFixture()
  globalThis.innerWidth=width
  doc.getElementById('stage').clientWidth=width
  const result=startupState(script)
  assert.equal(result.sound,false)
  assert.deepEqual(result.data.master,{volume:98,drive:0})
  assert.deepEqual(result.data.units,openingComposition.units)
  assert.deepEqual(result.data.units.map(u=>[u.id,u.source,u.inputRing]),[['SPC-01',1,0],['SEQ-03',undefined,undefined],['WAV-09',1,1]])
  assert.equal(result.data.units[1].state.params.bpm,40)
  assert.equal(result.data.units[0].material,'cello')
  assert.equal(result.data.units[2].chaoticPreset,'intermittence')
 }
})
test('returning visitors keep even a deliberately empty composition and their master settings',async()=>{
 const saved={version:1,master:{volume:35,drive:5},paper:false,x:6,y:20,z:1,units:[]}
 for(const prefix of ['sf.canvas.prism.','sf.canvas.3']){
  const {script}=await controllerFixture()
  localStorage.getItem=k=>k.startsWith(prefix)?JSON.stringify(saved):null
  const data=startupState(script).data
  assert.deepEqual(data,saved)
 }
})
test('standalone controller opens the three-face demo and Stage',async()=>{
 const {script,find,byText}=await controllerFixture()
 Function(script)()
 byText(doc.getElementById('menu'),'Three faces demo').click()
 const cards=doc.getElementById('world').children
 assert.deepEqual(cards.map(x=>x.dataset.face),['Instrument','Visuals','Information'])
 for(const job of jobs.splice(0))job(performance.now()+100)
 const iris=cards[0],nav=iris.firstChild
 const world=doc.getElementById('world')
 // At low zoom the old reveal() changed scale and clamped both axes.
 for(const zoom of ['minus','plus']){
  for(let i=0;i<(zoom==='minus'?7:14);i++)doc.getElementById(zoom).click()
  const transform=world.style.transform
  for(const corner of [0,-1,0,0,-1,-1]){
   nav.children.at(corner).click()
   assert.equal(world.style.transform,transform)
  }
  assert.equal(iris.dataset.face,'Instrument')
 }
 nav.children.at(-1).click()
 const guide=find(iris,n=>n.className==='engineLink')
 guide.click()
 assert.equal(doc.getElementById('engineGuide').open,true)
 doc.getElementById('engineGuide').open=false
 byText(iris,'Connect').click()
 for(const ring of ['A','B','C']){
  const driver=find(iris,n=>n.title==='Connect ring '+ring+' · ← Euclidean Rings')
  assert(driver);driver.click()
  assert.equal(find(iris,n=>n.title==='Disconnect ring '+ring+' · ← Euclidean Rings').attrs['aria-pressed'],'true')
 }
 const phase=find(iris,n=>n.textContent==='← Phase Loom')
 assert(phase);phase.click()
 assert.equal(cards.length,4)
 assert(find(iris,n=>n.textContent==='Disconnect'))
 nav.children.at(-1).click()
 assert.equal(iris.dataset.face,'Instrument')
 doc.getElementById('launch').click()
 for(const job of jobs.splice(0))job(performance.now()+250)
 assert(doc.getElementById('performance').open)
})
test('the 72 sound generators expose independent, initially bypassed FX beside Controls',async()=>{
 const {script,byText}=await controllerFixture()
 // Load all 74 legacy elements without FX fields, then exercise the actual bundled UI.
 const units=items.map(([,id],i)=>{
  const u=instrument(id)
  const state=u.api.state()
  u.api.stop()
  return {id,state,x:i*370,y:0,w:345,h:355,speed:1,gain:40}
 })
 const stored=JSON.stringify({version:1,x:0,y:0,z:1,units})
 localStorage.getItem=k=>k.startsWith('sf.canvas.prism.')?stored:null
 jobs.length=0
 Function(script)()
 const all=doc.getElementById('world').children
 assert.equal(all.length,74)
 for(const [i,card] of all.entries()){
  const name=items[i][3]
  const fx=byText(card,'FX')
  if(items[i][1].startsWith('SEQ-')){
   assert.equal(fx,undefined)
   const [start,play,stop]=card.firstChild.children[2].children
   assert.equal(play.title,'Pause · '+name)
   play.click();assert.equal(play.title,'Play · '+name)
   play.click();assert.equal(play.title,'Pause · '+name)
   stop.click();assert.equal(play.title,'Play · '+name)
   start.click();assert.equal(play.title,'Pause · '+name)
   continue
  }
  assert.equal(fx.attrs['aria-label'],'FX for '+name)
  assert.equal(fx.parentElement.children.at(-1).attrs['aria-label'],'Controls for '+name)
  fx.click()
  const power=byText(card,'Ensemble')
  assert.equal(power.attrs['aria-pressed'],'false',name)
  power.click()
  assert.equal(power.attrs['aria-pressed'],'true',name)
  byText(card,'Delay').click()
  const echo=byText(card,'Echo')
  assert.equal(echo.attrs['aria-pressed'],'false',name)
  echo.click()
  assert.equal(echo.attrs['aria-pressed'],'true',name)
  byText(card,'Density').click()
  assert.equal(byText(card,'Ensemble').attrs['aria-pressed'],'true',name)
  byText(card,'Delay').click()
  assert.equal(byText(card,'Echo').attrs['aria-pressed'],'true',name)
  byText(card,'Density').click()
  fx.click()
  fx.click()
  assert.equal(byText(card,'Ensemble').attrs['aria-pressed'],'true',name)
  fx.click()
 }
})

test('More unfolds only the remaining rows and adapts to resizing, tabs and flips',()=>{
 const u=instrument('SPC-01')
 u.bar.children.at(-1).click()
 const find=(root,cls)=>root?.className===cls?root:(root?.children||[]).map(child=>find(child,cls)).find(Boolean)
 const body=find(u.box,'reading'),toggle=find(u.box,'disclose infoMore')
 assert(toggle.hidden)
 const rows=body.children.slice()
 rows.forEach((row,i)=>{row.offsetHeight=32;row.offsetTop=i*34})
 body.scrollHeight=rows.length*34
 body.clientHeight=120
 u.measureInfo()
 assert(!toggle.hidden)
 toggle.click()
 assert.equal(toggle.attrs['aria-expanded'],'true')
 assert(!u.infoPanel.hidden)
 assert.equal(u.infoPanel.children[0].className,'caption')
 assert.deepEqual([...body.children,...u.infoPanel.children],rows)
 toggle.click()
 assert(u.infoPanel.hidden)
 assert.deepEqual(body.children,rows)
 const intro=rows[1],text='This long introduction must keep all of its words after expansion and collapse.'
 intro.textContent=text
 Object.defineProperty(intro,'offsetHeight',{get(){return 20*Math.ceil(this.textContent.length/12)}})
 toggle.click()
 const joined=()=>intro.textContent+' '+u.infoPanel.children[0].textContent
 assert.equal(joined(),text)
 body.clientHeight=90;u.measureInfo()
 assert.equal(joined(),text)
 toggle.click()
 assert.equal(intro.textContent,text)
 assert.deepEqual(body.children,rows)
 toggle.click()
 body.clientHeight=body.scrollHeight
 u.measureInfo()
 assert(toggle.hidden&&u.infoPanel.hidden)
 body.clientHeight=120;u.measureInfo();toggle.click()
 find(u.box,'pages').children[1].click()
 assert(!u.infoPanel.children.includes(rows.at(-1)))
 u.bar.firstChild.click()
 assert.equal(u.face,2)
 assert(u.infoPanel.hidden)
 u.api.stop()
})

test('each Info link opens its own public element definition and reports the matching module revision',async()=>{
 const {readFileSync}=await import('node:fs')
 const {createHash}=await import('node:crypto')
 const find=(root,predicate)=>predicate(root)?root:(root?.children||[]).map(el=>find(el,predicate)).find(Boolean)
 const urls=new Set()
 for(const [group,id,,name] of items){
  const u=instrument(id)
  u.bar.children.at(-1).click()
  const a=find(u.box,el=>el.tagName==='A'&&el.textContent==='GitHub ↗')
  assert.ok(a,id)
  assert.equal(a.target,'_blank')
  assert.equal(a.rel,'noopener noreferrer')
  const url=new URL(a.href)
  assert.equal(url.origin+url.pathname,'https://github.com/GritCorp/semaforms-library/blob/main/web/canvas/src/elements/'+group+'.js')
  assert.match(url.hash,/^#L[1-9][0-9]*$/)
  const src=readFileSync(new URL('../src/elements/'+group+'.js',import.meta.url),'utf8')
  const row=src.split('\n')[Number(url.hash.slice(2))-1]
  assert.ok(row.includes(id)&&row.toLowerCase().includes(name.toLowerCase()),id+' '+name)
  const hash=createHash('sha1').update('blob '+Buffer.byteLength(src)+'\0').update(src).digest('hex').slice(0,7)
  assert.ok(find(u.box,el=>el.textContent==='Base · '+hash),id)
  urls.add(a.href)
  u.api.stop()
 }
 assert.equal(urls.size,74)
})

for(const id of ['SEQ-02','SEQ-03'])test(id+' routes without a synth, holds on pause and rewinds on stop',()=>{
 jobs.length=0
 const u=instrument(id),dest=instrument('FRQ-05')
 dest.input=u;dest.inputRing=1
 assert.equal(u.speaker,undefined)
 assert.equal(u.host.shadowRoot.getElementById('loudness').oninput,undefined)
 const t=performance.now()
 const tick=at=>{for(const job of jobs.splice(0))job(at)}
 u.api.play(true)
 tick(t+100)
 assert(u.host.motionTime>0)
 assert(u.host.ringPitches.every(x=>Number.isFinite(x)&&x>0))
 assert.equal(u.host.ringLevels.length,id==='SEQ-02'?2:3)
 const held=u.host.motionTime
 u.api.play(false);tick(t+200)
 assert.equal(u.host.motionTime,held)
 assert(u.host.ringLevels.every(x=>x===0))
 assert.equal(dest.lastGain,0)
 u.api.rewind();tick(t+300)
 assert.equal(u.host.motionTime,0)
 u.transportState='stopped'
 const data=parseComposition(serializeComposition({units:[u,dest],x:0,y:0,z:1}),catalog)
 assert.equal(data.units[0].transportState,'stopped')
 assert.equal(data.units[1].inputRing,1)
 if(id==='SEQ-02'){
  assert.equal(u.api.toggleBeat(0),false)
  assert.equal(u.api.toggleBeat(0),true)
 }
 u.api.stop();dest.api.stop()
})
