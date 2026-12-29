import { ensemblePanel } from './ensemble.js';
import { divisions, delayModes, delayRanges, delayPresets, delaySettings, delayTime } from '../audio/delay.js';

const effects=[
 {id:'density',name:'Density',settings:'ensemble',render:ensemblePanel},
 {id:'delay',name:'Delay',settings:'delay',render:delayPanel}
]
function effectsPanel(u,tools){
 const {el,action,persist,arrange,showDetails,pal}=tools
 const tabs=el(u.panel,'div','fxTabs')
 const buttons=effects.map(effect=>action(tabs,effect.name,()=>{
  if(u.fxTab===effect.id)return
  u.fxTab=effect.id
  u.panel.replaceChildren()
  effectsPanel(u,tools)
  arrange();showDetails(u,u.fxButton,u.panel);persist()
 }))
 const activity=()=>{
  u.fxButton.classList.toggle('fxActive',effects.some(e=>u[e.settings].enabled))
  effects.forEach((effect,i)=>{
   const b=buttons[i]
   b.setAttribute('aria-pressed',String(effect.id===u.fxTab))
   b.classList.toggle('fxEnabled',u[effect.settings].enabled)
  })
 }
 activity()
 u.host.watchFX=u.fxTab==='density'
 u.host.fxVersion++
 const selected=effects.find(e=>e.id===u.fxTab)
 selected.render(u,{...tools,activity,pal})
}

function delayPanel(u,{el,action,slider,before,persist,activity,arrange,showDetails,pal}){
 const p=u.delay,host=u.host,panel=u.panel
 const row=el(panel,'div','fxHeader')
 const power=action(row,'Echo',()=>{before();p.enabled=!p.enabled;change()})
 power.setAttribute('aria-label','Enable Delay on '+u.name)
 function menu(parent,title,values){
  const field=el(parent,'select')
  field.setAttribute('aria-label',title)
  for(const name of values)field.add(new Option(name,name))
  return field
 }
 const presets=menu(row,'Delay preset',['Custom',...Object.keys(delayPresets)])
 presets.onchange=()=>{
  if(presets.value==='Custom'){sync();return}
  before();Object.assign(p,delaySettings({...delayPresets[presets.value],enabled:p.enabled}))
  change(true)
 }
 const view=el(panel,'canvas','fxScope')
 view.width=640;view.height=144
 view.setAttribute('aria-label','Predicted echo levels in left and right channels')
 const info=el(panel,'div','fxReadout')
 const status=el(info,'span'),time=el(info,'span')
 const grid=el(panel,'div','params fxParams')
 const fields={}
 function choice(label,key,values){
  const wrap=el(grid,'label');wrap.textContent=label
  const select=menu(wrap,label,values)
  select.onchange=()=>{before();p[key]=select.value;change(true)}
  fields[key]=select
 }
 choice('Mode','mode',delayModes)
 const sourceLabel=el(grid,'label')
 sourceLabel.textContent='Time source'
 const clock=menu(sourceLabel,'Time source',['Milliseconds','Tempo sync'])
 clock.onchange=()=>{before();p.sync=clock.value==='Tempo sync';change(true)}
 function range(key){
  const [name,min,max,step,,unit]=delayRanges[key]
  fields[key]=slider(grid,name,{min,max,step,get value(){return p[key]},format:v=>v+unit},
   value=>{p[key]=value;change()})
 }
 range('time');choice('Division','division',Object.keys(divisions));range('bpm')
 for(const key of ['feedback','width','warmth','lowCut','wobble','rate','diffusion','mix'])range(key)
 const help=el(panel,'small','delayNote')
 let previousTempo,dirty=true
 function sync(){
  activity()
  power.setAttribute('aria-pressed',String(p.enabled))
  clock.value=p.sync?'Tempo sync':'Milliseconds'
  for(const [key,field] of Object.entries(fields)){
   if(field.sync)field.sync()
   else field.value=p[key]
  }
  presets.value=Object.keys(delayPresets).find(name=>{
   const defaults=delaySettings(delayPresets[name])
   return Object.keys(defaults).every(k=>k==='enabled'||defaults[k]===p[k])
  })??'Custom'
  fields.time.parentElement.hidden=p.sync
  fields.division.parentElement.hidden=!p.sync
  fields.bpm.parentElement.hidden=!p.sync||!!host.delayTempo()
  fields.wobble.parentElement.hidden=fields.rate.parentElement.hidden=p.mode!=='Tape'
  fields.diffusion.parentElement.hidden=p.mode!=='Diffuse'
  help.textContent={Stereo:'Left and right repeat independently.','Ping-pong':'Repeats alternate between left and right.',Tape:'Wobble bends the pitch of softened repeats.',Diffuse:'Diffusion blends the repeats into a soft tail.'}[p.mode]
  dirty=true
 }
 function change(resize=false){
  host.delayVersion++;sync();u.drawFX();persist()
  if(resize){arrange();showDetails(u,u.fxButton,panel)}
 }
 u.drawFX=()=>{
  const tempo=p.sync?host.delayTempo():0
  if(!dirty&&previousTempo===tempo&&lastColor===pal())return
  previousTempo=tempo;dirty=false;lastColor=pal()
  fields.bpm.parentElement.hidden=!p.sync||!!tempo
  const ms=delayTime(p,tempo)
  const source=tempo?((u.input?.id==='SEQ-02'?'Lane ':'Ring ')+'ABC'[u.inputRing])+' · '+Number(tempo.toFixed(2))+' BPM':''
  status.textContent=!p.enabled?'Bypassed':!p.mix?'Dry':source||p.mode
  time.textContent=Math.round(ms)+' ms'+(p.sync&&ms===8000?' · limit':'')
  const c=view.getContext('2d'),colors=pal()
  c.clearRect(0,0,640,144)
  c.lineWidth=2;c.strokeStyle=colors.hair;c.beginPath()
  c.moveTo(40,72);c.lineTo(622,72);c.stroke()
  c.font='18px monospace';c.fillStyle=colors.mid;c.fillText('L',10,47);c.fillText('R',10,112)
  const spacing=564*ms/Math.max(1200,ms*6)
  c.fillRect(46,18,4,108)
  for(let i=1;i<=Math.min(50,564/spacing);i++){
   const height=54*(p.feedback/100)**(i-1)
   if(height<.4)break
   const x=48+spacing*i
   for(const side of [-1,1]){
    const balance=p.mode==='Ping-pong'?(1+side*(i%2?-1:1)*p.width*.01)/2:1
    c.fillStyle=p.enabled?colors.blue:colors.mid
    c.fillRect(x,72,Math.min(5,spacing*.52),side*height*balance)
    if(p.mode==='Diffuse'){
     for(let j=1;j<12;j++){
      c.globalAlpha=.6*(1-j/12)*p.diffusion*.01
      c.fillRect(x+j*spacing/12,72,2,side*height*(1-j/12))
     }
    }
    c.globalAlpha=1
   }
  }
 }
 let lastColor
 sync();u.drawFX()
}
export { effectsPanel };
