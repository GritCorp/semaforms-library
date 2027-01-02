import { dbGain } from '../audio/mixer.js';
import { takes } from '../audio/takes.js';
import { Presque, DONNEES, dire, normal } from '../core/presque.js';
import { voiceBus } from '../audio/dialogue.js';

/* VOX-01 */ // Presque, two symbolic speakers sharing one space.
const spec={
 gap:['Reply gap',0,12,.05,1.3,'s'],wet:['Reverb',0,100,1,0,'%'],
 rateA:['A · Speed',.5,1.65,.01,1,'×'],rateB:['B · Speed',.5,1.65,.01,1,'×'],
 pitchA:['A · Pitch',-12,12,.1,0,'st'],pitchB:['B · Pitch',-12,12,.1,0,'st'],
 levelA:['A · Level',0,120,1,94,'%'],levelB:['B · Level',0,120,1,94,'%'],
 panA:['A · Pan',-100,100,1,-21,'pan'],panB:['B · Pan',-100,100,1,21,'pan'],
 tail:['Decay',.3,7,.1,3.2,'s'],pre:['Pre-delay',0,160,1,26,'ms'],
 rest:['Long pause',0,30,.1,4.2,'s'],variation:['Gap variation',0,80,1,16,'%'],
 biasA:['A · Intention',0,100,1,68,'%'],biasB:['B · Intention',0,100,1,32,'%']
}
function settings(data={}){
 const x={}
 for(const [name,[,min,max,,def]] of Object.entries(spec))x[name]=Number.isFinite(data[name])?Math.min(max,Math.max(min,data[name])):def
 for(const name of ['voiceA','voiceB','ban'])x[name]=typeof data[name]==='string'?data[name].slice(0,name==='ban'?3500:120):''
 return x
}
const bridge=globalThis.location?.hostname==='127.0.0.1'&&!!globalThis.document?.documentElement?.hasAttribute('data-studio')
async function ask(op,data={},audio=false){
 const r=await fetch('/'+op,{method:'POST',headers:{'Content-Type':'application/json','X-Presque':'1'},body:JSON.stringify(data),cache:'no-store'})
 if(!r.ok)throw Error('Local voice service · '+r.status)
 return audio?r.arrayBuffer():r.json()
}
const pauseTime=(p,act,noise)=>1000*(act==='repos'?p.rest:p.gap)*(1+p.variation*.01*noise)
function mountPresque(host,query){
 const thumb=query.has('thumb'),root=host.shadowRoot||host.attachShadow({mode:'open'})
 root.innerHTML='<style>canvas{display:block;width:100%;height:100%;touch-action:none;cursor:default}</style><canvas id="canvas" aria-label="Presque · French dialogue"></canvas><span id="axisHint" hidden>Two resonating fields. A is left, B is right. Their amplitude follows the speech signal in the Mac edition.</span>'
 const canvas=root.getElementById('canvas')
 const params=settings()
 let palette={},gain=65,on=false,running=false,live=false,held=false,ended=false,engine,now,before,ready=null,cache=null,active=false,waiting=false
 let ahead=null,serial=0,room=true,timer=0,delayAt=0,noise=0,lastPaint=-1e4,bus=null,roomTimer,voiceList=[],notice='',status='',roomMic=false,showMemory
 let mode=bridge?'':'recorded',generation=-1,phase=bridge?'connecting':'ready',installed=[],switchable=false,changing=false
 let label=bridge?'Connecting…':'Recorded · Elle + Lui',ban=DONNEES.interdits
 let scene=-1,inputMode='essai',inputState='ready',inputMessage='',led=true,roomChanging=false
 async function inputs(newMode,newMic){
  if(roomChanging||!bridge)return
  if((newMic&&!roomMic||newMode==='camera'&&inputMode!=='camera')&&!window.confirm('Enable the selected local inputs? First use may download camera tools or a French speech model. macOS may ask for permission.')){refresh();return}
  roomChanging=true;room=false;gate();refresh()
  try{accept(await ask('inputs',{mode:newMode,micro:newMic}))}
  catch{notice='Input unavailable'}
  finally{roomChanging=false;refresh();gate()}
 }
 async function lights(value){try{accept(await ask('led',{enabled:value}))}finally{refresh()}}
 async function audition(){
  const name=mode
  const wav=await ask('audition',{generation},true)
  const link=document.createElement('a')
  link.download='Presque-La-Chaise-Vide-'+name+'.wav'
  link.href=URL.createObjectURL(new Blob([wav],{type:'audio/wav'}))
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 let utter=null
 const synth=bridge||thumb?null:globalThis.speechSynthesis
 function systemVoices(){
  return (synth?.getVoices()||[]).filter(v=>v.localService&&/^fr([-_]|$)/i.test(v.lang)).map(v=>({id:v.voiceURI||v.name,name:v.name,voice:v}))
 }
 function browserSource(which){
  if(bridge||!['recorded','device'].includes(which))return
  const list=which==='device'?systemVoices():presets
  if(list.length<2)return false
  soundOff();live=false;mode=which;voiceList=list;scene=-1
  label=mode==='device'?'Device · dry':'Recorded · Elle + Lui'
  restart();host.rebuildPresque?.()
  return true
 }
 const presets=[{id:'A',name:'Elle'},{id:'B',name:'Lui'}]
 if(!bridge)voiceList=presets
 function scripted(){return mode==='recorded'||scene>=0}
 function nextLine(e){
  if(!scripted())return e.next()
  for(let i=0;i<takes.length;i++){
   const line=takes[(e.tour++)%takes.length]
   if((scene<0||line.scene===scene)&&!e.interdit(line.text))return line
  }
  return null
 }
 function fresh(){
  engine=new Presque(DONNEES.monde,ban+'\n'+params.ban);bias();before=engine.copie();now=nextLine(engine)
 }
 function bias(){engine.agents[0].bias=params.biasA/100;engine.agents[1].bias=params.biasB/100}
 function preferred(w){
  if(mode==='device'){
   const pat=w==='A'?/amelie|amélie|audrey|aurelie|aurélie|estelle|julie|céline|marie|virginie/i:/thomas|nicolas|paul|henri|jacques|antoine|daniel|stuart/i
   const other=w==='B'?preferred('A'):null
   return voiceList.find(v=>v.id===params['voice'+w])||voiceList.find(v=>v!==other&&pat.test(v.name))||voiceList.find(v=>v!==other)
  }
  return voiceList.find(v=>v.id===(mode==='recorded'?w:params['voice'+w]))||voiceList.find(v=>v.id===w)
 }
 function info(){return {mode,phase,installed,switchable,changing,scene,label,notice,inputMode,inputState,inputMessage,roomMic,led,roomChanging}}
 function refresh(){host.refreshVoices?.();host.refreshEngine?.();host.updateAlternate?.()}
 function restart(){
  soundOff();live=false;cache=null;notice='';held=false;host.updateHold?.();fresh();refresh();gate()
 }
 function setScene(v){scene=v;restart()}
 function accept(r){
  const nextMode=r.mode||'pocket',nextState=r.state||'ready'
  const changed=mode!==nextMode||generation!==r.generation||phase!==nextState
  if(changed){
   soundOff();live=false;cache=null;notice=''
   mode=nextMode;generation=r.generation;phase=nextState
   installed=r.installed||[];switchable=!!r.switchable
   voiceList=r.voices;label=r.name
   if(phase==='error')notice='Setup failed · retry or repair'
   if(phase==='setup')notice='Downloading model…'
   if(phase==='loading')notice='Testing A + B…'
   fresh()
  }
  const inputsChanged=roomMic!==r.micro||inputMode!==r.roomMode||inputState!==r.inputState||inputMessage!==r.inputMessage||led!==r.led
  inputMode=r.roomMode;inputState=r.inputState;inputMessage=r.inputMessage;led=r.led;roomMic=r.micro
  if(ban!==r.ban){
   ahead=null;ban=r.ban;engine.filtrer(ban+'\n'+params.ban)
   if(!now||engine.interdit(now.text)){soundOff();live=false;cache=null;fresh()}
   else if(waiting)queue()
  }
  if(!r.present&&room){
   const borrowed=engine.emprunt
   engine.vide()
   if(borrowed){cache=null;fresh()}
  }
  room=r.present
  if(changed||inputsChanged)refresh()
  gate()
 }
 async function selectMode(v,repair=false){
  if(!bridge||changing||!switchable)return
  const install=repair||v!=='recorded'&&!installed.includes(v)
  const name=v==='pocket'?'Pocket TTS':'Mistral Voxtral'
  if(install&&!window.confirm('Download and install '+name+' on this Mac? Allow several GB of space. '+(v==='voxtral'?'Voxtral weights are for noncommercial evaluation (CC BY-NC 4.0). ':'')+'The element will show when both voices are ready.')){refresh();return}
  changing=true;room=false;gate();cache=null;notice='Switching…';refresh()
  try{accept(await ask('engine',{mode:v,install,repair}))}
  catch{phase='offline';room=false;notice='Reconnect · open Presque.command';gate()}
  finally{changing=false;refresh();gate()}
 }
 function signal(value){if(bridge&&now)ask('light',{who:now.who,value}).catch(()=>{})}
 function soundOff(){
  ahead=null;serial++;clearTimeout(timer);active=false;waiting=false;ready=null

  if(utter){utter.onend=utter.onerror=null;utter=null;synth?.cancel()}
  if(bus){signal(0);bus.close();bus=null}
 }
 function gate(){
  const v=on&&running&&!(mode==='device'&&host.stripSilent)&&room&&!held&&!ended&&!changing&&!roomChanging&&phase==='ready'
  if(v===live)return
  live=v
  if(!live){soundOff();return}
  if(mode!=='device'){bus=voiceBus(host,params);bus.volume(gain)}
  if(!held)start(now,cache)
 }
 let polling=false
 async function poll(){
  if(polling||ended||changing||roomChanging)return
  polling=true
  try{
   const r=await ask('room')
   if(!ended&&!changing&&!roomChanging&&(phase==='offline'||r.generation==null||r.generation>=generation))accept(r)
  }catch{
   if(!ended&&!changing){room=false;cache=null;phase='offline';notice='Reconnect · open Presque.command';gate();refresh()}
  }
  finally{polling=false}
 }
 function change(key,value){
  params[key]=value
  if(key==='biasA'||key==='biasB'){ahead=null;bias();if(waiting)queue()}
  if(key==='ban'){
   soundOff();cache=null;ready=null;live=false;fresh();gate()
  }
  if(key.startsWith('voice')){
   ahead=null;cache=null
   if(waiting)queue()
   else if(live&&!active){soundOff();live=false;gate()}
  }
  if(waiting&&['gap','rest','variation'].includes(key))schedule()
  if(bus)bus.controls()
 }
 async function load(v){
  if(!v||engine.interdit(v.text))throw Error('No permitted line')
  const item=preferred(v.who)
  if(!item)throw Error('Choose two French voices')
  if(mode==='device')return {v,item}
  const currentBus=bus
  const bytes=mode==='recorded'?Uint8Array.from(atob(v.audio),c=>c.charCodeAt(0)).buffer:
   await ask('speech',{voice:item.id,text:v.text,mode,generation},true)
  return {item,v,raw:await currentBus.ctx.decodeAudioData(bytes)}
 }
 function fail(id,err){
  if(id!==serial)return
  active=waiting=false;notice=err.message||'Audio unavailable'
  if(bridge)signal(0)
 }
 async function start(v,cached){
  if(!v){notice='Check excluded words';return}
  const id=++serial
  active=false;waiting=false;notice='';status='Preparing'
  try{
   const a=cached&&cached.item.id===preferred(v.who)?.id?cached:await load(v)
   if(!live||id!==serial||held)return
   if(engine.interdit(v.text))throw Error('Excluded line')
   cache=a;active=true;status='Speaking'
   const finish=()=>{if(serial!==id)return;active=false;signal(0);delayAt=performance.now();noise=Math.random()*2-1;waiting=true;status='Pause';queue()}
   const w=v.who
   if(mode==='device'){
    const u=utter=new SpeechSynthesisUtterance(v.text)
    u.voice=a.item.voice;u.lang=a.item.voice.lang;u.rate=params['rate'+w]
    u.pitch=2**(params['pitch'+w]/12)
    const mix=host.strip
    const scale=mix?dbGain(mix.trim)*dbGain(mix.level):1
    u.volume=Math.min(1,scale*params['level'+w]*gain/10000)
    u.onend=()=>{utter=null;finish()}
    u.onerror=()=>fail(id,Error('Device speech failed · Replay'))
    synth.speak(u);return
   }
   signal(1);bus.play(a.raw,w,finish)
   if(!listenNext())ahead=prepare().catch(()=>null)
  }catch(err){fail(id,err)}
 }
 function listenNext(){return !scripted()&&roomMic&&!engine.pending&&engine.tour>=engine.block&&(now.turn%4===0||now.act==='repos')}
 async function prepare(){
  const next=engine.copie(),v=nextLine(next)
  return {next,a:await load(v)}
 }
 async function queue(){
  const forecast=ahead;ahead=null
  const id=++serial;clearTimeout(timer);ready=null
  try{
   const listen=listenNext()
   if(listen){
    status='Listening'
    const {word}=await ask('hear',{tail:params.wet?params.tail:0})
    if(id!==serial||!live)return
    if(word)engine.entendre(word)
   }
   let take=listen?null:await forecast
   if(id!==serial||!live)return
   if(!take)take=await prepare()
   if(id!==serial||!live)return
   status='Pause';ready=take;schedule()
  }catch(err){fail(id,err)}
 }
 function schedule(){
  clearTimeout(timer)
  if(!waiting||!ready||!live||held)return
  const left=delayAt+pauseTime(params,scripted()&&ready.a.v.scene!==now.scene?'repos':now.act,noise)-performance.now()
  timer=setTimeout(()=>{
   if(!ready||!live||held)return
   before=engine.copie();engine=ready.next;bias();now=ready.a.v;cache=ready.a;ready=null;start(now,cache)
  },Math.max(0,left))
 }
 function jump(how){
  if(how==='hold'){
   held=!held
   gate()
   return held
  }
  soundOff();live=false
  if(how!=='replay'){
   if(how==='other'&&!scripted()&&before){engine=before.copie();engine.filtrer(ban+'\n'+params.ban);bias();if(now)engine.history.push(normal(now.text))}
   before=engine.copie();now=nextLine(engine);cache=null
  }
  held=false;host.updateHold?.();gate()
 }
 function draw(ms){
  const w=thumb?206:canvas.clientWidth,h=thumb?96:canvas.clientHeight
  if(!w||!h)return
  const dpr=thumb?1:Math.min(devicePixelRatio,2),c=canvas.getContext('2d')
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
  const energy=bus?bus.power():active?.38+.15*Math.sin(ms*.017):0
  host.power=energy;host.motionTime=ms*.001
  const g=[],cy=thumb?h*.5:h*.35,height=thumb?h*.44:h*.225
  for(let side=0;side<2;side++){
   const talking=now?.who==='AB'[side],col=side?palette.ink:palette.blue
   c.strokeStyle=col;c.lineWidth=1
   const power=thumb?.48:talking?energy:.01
   for(let j=0;j<29;j++){
    const pts=[],angle=j*Math.PI*2/29
    c.beginPath()
    for(let i=0;i<=52;i++){
     const a=i/52,x=(a-.5)*1.84,env=Math.sin(a*Math.PI)**.62
     const phase=(side?1:-1)*a*7+angle+(running||thumb?ms*.0006:0)
     const amp=(.57+.14*Math.cos(a*11+side*2)+power*.45)*env
     const y=amp*Math.sin(phase)+.17*env*Math.sin(phase*2+power*4),z=amp*Math.cos(phase)
     const X=w*(.5+((side?1:-1)*1.05+x)*.221),Y=cy+y*height
     if(!i)c.moveTo(X,Y);else c.lineTo(X,Y)
     if(host.geometry)pts.push([x+(side?1:-1)*1.05,y,z])
    }
    c.globalAlpha=.16+.5*(j%6===0?1:.24)+.12*power;c.stroke()
    if(host.geometry)g.push([pts,col,c.globalAlpha])
   }
  }
  if(host.geometry)host.geometry=g
  if(thumb)return
  c.globalAlpha=1;c.textBaseline='middle'
  c.font='11px ui-monospace,monospace';c.fillStyle=palette.mid
  const statusText=notice||inputMessage||(held?'Hold':!room?'Waiting for presence':!on?'Sound off':!running?'Paused':status)
  c.textAlign='left';c.fillText(label,14,13,w*.47)
  c.textAlign='right';c.fillText(statusText,w-14,13,w*.49)
  c.fillStyle=now?.who==='A'?palette.blue:palette.ink;c.textAlign='center'
  let size=Math.max(11,Math.min(20,w*.041,h*.103)),lines=[]
  for(;size>=9;size--){
   c.font='500 '+size+'px Arial,sans-serif';lines=['']
   for(const word of (now?.text||'…').split(' ')){
    const row=(lines.at(-1)+' '+word).trim()
    if((c.measureText(row)?.width??row.length*size*.53)>w-35)lines.push(word)
    else lines[lines.length-1]=row
   }
   if(lines.length*size*1.14<=h*.34)break
  }
  lines.forEach((v,i)=>c.fillText(v,w/2,h*.745+(i-(lines.length-1)/2)*size*1.14,w-26))
  if(h>139){c.font='10px ui-monospace,monospace';c.fillStyle=palette.mid;c.fillText((now?.who||'')+'  /  '+String(now?.turn||0).padStart(3,'0')+'   ·   '+(now?.act||'').toUpperCase(),w/2,h-12)}
  if(showMemory&&now)showMemory.textContent=scripted()?'Fixed dialogue':now.topic?now.act+' · '+dire(now.topic):now.act+' · '+now.motif
 }
 function tick(t){
  if(ended||!host.isConnected)return
  if(t-lastPaint>32){lastPaint=t;draw(t);host.onFrame?.()}
  requestAnimationFrame(tick)
 }
 fresh()
 if(!thumb){
  if(!bridge)systemVoices()
  if(bridge){room=false;poll();roomTimer=setInterval(poll,650)}

  requestAnimationFrame(tick)
 }
 host.instrument={
  syncDesk:gate,params,change,jump,bridge,systemVoices,browserSource,preferred,info,setScene,selectMode,inputs,lights,audition,voices:()=>voiceList,
  word(m){if(!scripted()&&engine.entendre(m,true)){ahead=null;if(waiting)queue();return true}return false},
  notes(el){showMemory=el},get held(){return held},
  state:()=>({zoom:1,pitch:0,yaw:0,scene,params:{...params}}),
  restore(s){Object.assign(params,settings(s?.params));scene=[0,1,2].includes(s?.scene)?s.scene:-1;fresh()},
  volume(v){gain=v;bus?.volume(v)},paint(p){palette=p},
  play(v){running=v;gate()},sound(v){on=v;gate()},
  preview(){draw(4250);return canvas.toDataURL()},rate(){},view(){},show(){},resetView(){},
  stop(){ended=true;live=false;clearInterval(roomTimer);soundOff()}
 }
}
export { mountPresque, settings, spec, pauseTime };
