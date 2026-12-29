import { parameters, presets, ensembleSettings } from '../audio/ensemble.js';
import { jiIntervals, jiSpan } from '../core/tuning.js';

function ensemblePanel(u,{el,action,slider,before,persist,arrange,showDetails,pal,activity}){
 const host=u.host,panel=u.panel,p=u.ensemble
 const row=el(panel,'div','fxHeader')
 const power=action(row,'Ensemble',()=>{before();p.enabled=!p.enabled;change()})
 power.setAttribute('aria-label','Enable Ensemble on '+u.name)
 const picker=el(row,'select')
 picker.setAttribute('aria-label','Ensemble preset')
 for(const name of ['Custom','Default',...Object.keys(presets)])picker.add(new Option(name,name))
 const mainKeys=Object.keys(parameters).slice(0,9)
 function presetName(){
  return Object.keys(presets).find(name=>mainKeys.every((k,i)=>p[k]===presets[name][i]))||
   (mainKeys.every(k=>p[k]===parameters[k][4])?'Default':'Custom')
 }
 picker.onchange=()=>{
  if(picker.value==='Custom'){picker.value=presetName();return}
  before()
  const values=presets[picker.value]
  const selected=Object.fromEntries(mainKeys.map((k,i)=>[k,values?.[i]??parameters[k][4]]))
  Object.assign(p,ensembleSettings({...selected,enabled:p.enabled,seed:p.seed}))
  host.ensembleFrozen=false
  change()
 }
 const scope=el(panel,'canvas','fxScope')
 scope.width=640;scope.height=144
 scope.setAttribute('aria-label','Voice positions from left to right, pitch vertically, loudness by size')
 const readout=el(panel,'div','fxReadout')
 const state=el(readout,'span'),count=el(readout,'span')
 const params=el(panel,'div','params fxParams'),fields=[]
 function add(box,k){
  const [name,min,max,step,,unit]=parameters[k]
  const field=slider(box,name,{min,max,step,get value(){return p[k]},format:v=>v+unit},v=>{
   p[k]=v
   if(k==='voices')p.groups=ensembleSettings(p).groups
   change()
  })
  fields.push(field)
  if(k==='mix')field.parentElement.style.gridColumn='1/-1'
 }
 for(const k of mainKeys)add(params,k)
 const tools=el(panel,'div','fxTools')
 const freeze=action(tools,'Freeze',()=>{host.ensembleFrozen=!host.ensembleFrozen;host.fxVersion++;status()})
 freeze.title='Hold recent audio while playing. Pause or bypass to clear.'
 action(tools,'Randomise',()=>{before();p.seed=Math.floor(Math.random()*4294967294)+1;change()})
 const more=action(tools,'Advanced',()=>{
  advanced.hidden=!advanced.hidden
  more.setAttribute('aria-expanded',String(!advanced.hidden))
  arrange()
  if(!advanced.hidden)showDetails(u,more,panel)
 })
 const advanced=el(panel,'div','fxAdvanced')
 advanced.hidden=true;more.setAttribute('aria-expanded','false')
 const extra=el(advanced,'div','params fxParams')
 for(const k of Object.keys(parameters).slice(9))add(extra,k)
 const type=el(extra,'label');type.textContent='Direction'
 const direction=el(type,'select')
 for(const name of ['Forward','Reverse','Mixed'])direction.add(new Option(name,name))
 direction.onchange=()=>{before();p.direction=direction.value;change()}
 el(advanced,'div','fxCaption').textContent='Harmonic groups'
 el(advanced,'small').textContent='Allocate voices to B–D. A plays the rest.'
 const table=el(advanced,'div','fxGroups')
 for(const text of ['','Voices','Pitch','Level'])el(table,'span').textContent=text
 const rows='ABCD'.split('').map((name,i)=>{
  el(table,'b').textContent=name
  const cells=['count','interval','level'].map(k=>{
   const field=el(table,'select')
   field.setAttribute('aria-label','Group '+name+' '+k)
   field.disabled=!i&&k==='count'
   if(k==='interval')jiIntervals.forEach((q,j)=>field.add(new Option(q.label,j-jiSpan)))
   if(k==='level')for(let j=0;j<=100;j+=5)field.add(new Option(j+'%',j))
   field.onchange=()=>{before();p.groups[i][k]=+field.value;p.groups=ensembleSettings(p).groups;change()}
   return field
  })
  return cells
 })
 function sync(){
  power.setAttribute('aria-pressed',String(p.enabled))
  activity()
  picker.value=presetName()
  direction.value=p.direction
  for(const field of fields)field.sync()
  rows.forEach(([n,r,l],i)=>{
   const g=p.groups[i],max=i?g.count+p.groups[0].count-1:p.voices
   if(n.options.length!==max+1){
    n.replaceChildren()
    for(let j=0;j<=max;j++)n.add(new Option(j,j))
   }
   n.value=g.count;r.value=g.interval;l.value=g.level
  })
  status()
 }
 function change(){
  if(!p.enabled||!p.mix)host.ensembleFrozen=false
  host.fxVersion++;sync();persist()
 }
 function status(){
  const live=!!host.ensembleView
  freeze.disabled=!live
  freeze.setAttribute('aria-pressed',String(!!host.ensembleFrozen))
  const text=!p.enabled?'Bypassed':!p.mix?'Dry':live?(host.ensembleFrozen?'Frozen':host.fxStatus):host.fxStatus==='FX unavailable'?host.fxStatus:'Ready'
  if(state.textContent!==text)state.textContent=text
  const total=p.voices+(p.voices===1?' voice':' voices')
  if(count.textContent!==total)count.textContent=total
 }
 sync()
 let last=-Infinity
 u.drawFX=()=>{
  const now=performance.now()
  if(now-last<45)return
  last=now;status()
  const c=scope.getContext('2d'),colors=pal()
  c.clearRect(0,0,640,144)
  c.lineWidth=2;c.strokeStyle=colors.hair;c.beginPath()
  c.moveTo(20,72);c.lineTo(620,72);c.moveTo(320,8);c.lineTo(320,136)
  for(let x=32;x<630;x+=48){c.moveTo(x,68);c.lineTo(x,76)}
  c.stroke()
  c.fillStyle=colors.mid;c.font='18px monospace';c.fillText('L',10,25);c.fillText('R',618,25)
  const points=host.ensembleView
  if(!points){
   c.fillStyle=colors.mid;c.textAlign='center'
   c.fillText(p.enabled?'Play with sound to see voices':'Enable Ensemble to hear voices',320,112)
   c.textAlign='left'
  }else for(const [pan,cents,amp,phase,ratio] of points){
   const x=320+pan*292,y=72-53*Math.tanh((cents+1200*Math.log2(ratio))/32)
   c.fillStyle=ratio===1?colors.blue:colors.red
   c.globalAlpha=.22+Math.min(.78,amp*20)*(.65+.35*Math.sin(phase*Math.PI)**2)
   c.beginPath();c.arc(x,y,4+Math.min(11,amp*120),0,Math.PI*2);c.fill()
  }
  c.globalAlpha=1
 }
 u.drawFX()
}
export { ensemblePanel };
