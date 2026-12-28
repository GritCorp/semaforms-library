import { sharedAudio } from '../audio/master.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
function initRecorder({$,stage,pal,getScene,setPlayback}){
 const button=$('recBtn'),dialog=$('recBox'),surface=$('recView'),mini=$('recMini'),monitor=$('recMonitor'),player=$('recPlayer')
 const brush=surface.getContext('2d',{alpha:false}),thumb=mini.getContext('2d',{alpha:false})
 const msg=t=>$('recMsg').textContent=t
 let take=null,active=null,anim=0,lastPaint=-1e4,frame=null,starting=false
 const stamp=seconds=>[Math.floor(seconds/60),Math.floor(seconds%60)].map(n=>String(n).padStart(2,'0')).join(':')
 const types=['video/mp4;codecs=avc1.42E028,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/webm']
 const supported=()=>window.MediaRecorder&&surface.captureStream&&window.MediaStream&&brush&&thumb
 function available(){return supported()?types.filter(t=>MediaRecorder.isTypeSupported(t)):[]}
 const include=$('recUI'),pointers=new Map()
 function pointer(e){
  if(!active||!include.checked)return
  const touch=e.pointerType==='touch',end=/up|cancel/.test(e.type)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,touch,down:!!e.buttons,until:touch&&end?performance.now()+180:Infinity})
 }
 for(const evt of ['pointermove','pointerdown','pointerup','pointercancel'])window.addEventListener(evt,pointer,true)
 window.addEventListener('pointerout',e=>{if(!e.relatedTarget&&e.pointerType==='mouse')pointers.delete(e.pointerId)},true)
 // Repaint only Canvas controls. No screen access, browser chrome or native file dialogs.
 function drawUI(){
  const {paper,x,y,z,units,focus}=getScene()
  const c=brush,p=pal(),W=surface.width,H=surface.height,s=Math.min(W/innerWidth,H/innerHeight)
  const rect=n=>n.getBoundingClientRect()
  function image(n){const r=rect(n);if(n.width&&n.height&&r.width&&r.height)c.drawImage(n,r.x,r.y,r.width,r.height)}
  function node(n,k=1){
   if(!n||n.hidden||n.inert)return
   const {x,y,width:w,height:h}=rect(n),tag=n.localName
   if(!w||!h||x>innerWidth||y>innerHeight||x+w<0||y+h<0)return
   const t=getComputedStyle(n)
   if(t.visibility==='hidden')return
   c.save()
   try{
    c.globalAlpha*=Number(t.opacity)
    if(tag==='sf-unit'){image(n.shadowRoot.getElementById('canvas'));return}
    if(tag==='canvas'){image(n);return}
    if(tag==='img'){if(n.naturalWidth)image(n);return}
    if(tag==='svg'){
     c.translate(x,y);c.scale(w/24,h/24);c.strokeStyle=t.color;c.lineCap=c.lineJoin='round';c.lineWidth=+n.getAttribute('stroke-width')
     for(const a of n.querySelectorAll('path'))c.stroke(new Path2D(a.getAttribute('d')))
     return
    }
    if(tag==='i'){c.fillStyle=p.blue;c.fillRect(x+.35*w,y,.3*w,h);c.fillRect(x,y+.35*h,w,.3*h);return}
    c.beginPath()
    if(c.roundRect)c.roundRect(x,y,w,h,parseFloat(t.borderTopLeftRadius)*k||0)
    else c.rect(x,y,w,h)
    c.fillStyle=t.backgroundColor;c.fill()
    if(t.borderTopWidth!=='0px'&&t.borderLeftWidth!=='0px'){
     c.strokeStyle=t.borderTopColor;c.lineWidth=k;c.stroke()
    }else{
     c.fillStyle=t.borderTopColor;if(parseFloat(t.borderTopWidth))c.fillRect(x,y,w,k)
     c.fillStyle=t.borderBottomColor;if(parseFloat(t.borderBottomWidth))c.fillRect(x,y+h-k,w,k)
    }
    if(t.overflow==='hidden'||tag==='article'||tag==='select')c.clip()
    c.font=t.fontWeight+' '+parseFloat(t.fontSize)*k+'px '+t.fontFamily
    c.fillStyle=t.color;c.textBaseline='middle'
    if('letterSpacing' in c)c.letterSpacing=(parseFloat(t.letterSpacing)*k||0)+'px'
    if(tag==='select'){
     c.fillText(n.selectedOptions[0]?.text||'',x+6*k,y+h/2,Math.max(1,w-22*k));c.fillText('⌄',x+w-14*k,y+h/2);return
    }
    if(tag==='input'){
     if(n.type==='range'){
      const d=4.5*k,pos=d+(w-2*d)*(+n.value-n.min)/(n.max-n.min||1)
      c.fillStyle=p.hair;c.fillRect(x,y+h/2-k,w,2*k);c.fillStyle=p.blue;c.fillRect(x,y+h/2-k,pos,2*k)
      c.fillStyle=p.ink;c.beginPath();c.arc(x+pos,y+h/2,d,0,Math.PI*2);c.fill()
     }else if(n.type==='color'){c.fillStyle=n.value;c.fillRect(x,y,w,h)}
     else c.fillText(n.value||n.placeholder,x+4,y+h/2,w-8)
     return
    }
    if(n===button){c.fillStyle=p.blue;c.fillRect(x+6,y+h/2-4,8,8);if(w>40)c.fillText(active?button.textContent:'Rec',x+18,y+h/2,w-21);return}
    for(const a of n.childNodes){
     if(a.nodeType===1){node(a,k);continue}
     if(a.nodeType!==3||!a.textContent.trim())continue
     const range=document.createRange();range.selectNodeContents(a)
     const r=range.getBoundingClientRect()
     let str=a.textContent.trim()
     if(!r.width)continue
     let max=x+w-r.left
     if(tag==='label'&&n.querySelector('output'))max=Math.min(max,rect(n.querySelector('output')).left-r.left-3*k)
     if(max<1)continue
     if(c.measureText(str).width>max+2*k){
      while(str.length&&c.measureText(str+'…').width>max)str=str.slice(0,-1)
      str+='…'
     }
     c.fillText(str,r.left,r.top+r.height/2,max)
    }
   }finally{c.restore()}
  }
  c.save()
  try{
   c.translate((W-s*innerWidth)/2,(H-s*innerHeight)/2);c.scale(s,s)
   c.beginPath();c.rect(0,0,innerWidth,innerHeight);c.clip()
   const r=rect(stage),step=parseFloat(stage.style.backgroundSize)||24
   c.save();c.beginPath();c.rect(r.x,r.y,r.width,r.height);c.clip()
   c.fillStyle=paper?'#ffffff29':'#0000002e';c.fillRect(r.x,r.y,r.width,r.height)
   c.fillStyle=p.soft
   for(let i=x%step+step/2;i<innerWidth;i+=step)for(let j=y%step+step/2;j<r.height;j+=step)c.fillRect(i-1,r.y+j-1,2,2)
   for(const u of [...units].sort((a,b)=>Number(a===focus)-Number(b===focus)))node(u.box,z)
   node($('empty'));c.restore()
   for(const sel of ['header','#rack','footer','#dock','#menu','.ghost','#editor[open]','#guide[open]'])node(document.querySelector(sel))
   for(const [id,m] of pointers){
    if(m.until<performance.now()){pointers.delete(id);continue}
    c.save();c.translate(m.x,m.y)
    if(m.touch||m.down){c.fillStyle=p.blue;c.globalAlpha=.35;c.beginPath();c.arc(0,0,15,0,7);c.fill();c.globalAlpha=1;c.strokeStyle=p.blue;c.lineWidth=2;c.stroke()}
    if(!m.touch){
     const arrow=new Path2D('M0 0 L1 21 L6 16 L11 26 L15 24 L10 14 L18 14 Z')
     c.lineJoin='round';c.lineWidth=2;c.strokeStyle='#111';c.stroke(arrow);c.fillStyle='#fff';c.fill(arrow)
    }
    c.restore()
   }
  }finally{c.restore()}
 }
 function shapes(){
  const {units,focus}=getScene()
  const view=stage.getBoundingClientRect()
  return units.map(u=>{
   const source=u.host.shadowRoot.getElementById('canvas'),rect=source.getBoundingClientRect()
   return {source,x:rect.left-view.left,y:rect.top-view.top,w:rect.width,h:rect.height,front:u===focus}
  }).filter(r=>r.w&&r.h&&r.source.width&&r.source.height).sort((a,b)=>a.front-b.front)
 }
 function compose(){
  const shape=$('recShape').value,q=+$('recQuality').value
  const ui=include.checked
  $('recState').textContent=ui?'On':'Off'
  $('recDesc').textContent=ui?'Includes the Canvas toolbars, controls, mouse pointer and touch markers. Playback starts with sound.':'Drawings and instrument audio only. Playback starts with sound.'
  const aspect=ui&&shape==='view'?innerWidth/innerHeight:shape==='view'?clamp(stage.clientWidth/Math.max(1,stage.clientHeight),.4,2.5):shape==='1:1'?1:shape==='9:16'?9/16:16/9
  const short=Math.min(q,1920/Math.max(aspect,1/aspect)),even=v=>2*Math.round(v/2)
  surface.width=even(short*Math.max(1,aspect));surface.height=even(short*Math.max(1,1/aspect))
  mini.width=even(320*Math.min(1,aspect));mini.height=even(320*Math.min(1,1/aspect))
  const boxes=shapes()
  let cx=stage.clientWidth/2,cy=stage.clientHeight/2,scale=surface.width/Math.max(1,stage.clientWidth)
  if(boxes.length&&shape!=='view'){
   const l=Math.min(...boxes.map(b=>b.x)),r=Math.max(...boxes.map(b=>b.x+b.w)),top=Math.min(...boxes.map(b=>b.y)),bottom=Math.max(...boxes.map(b=>b.y+b.h))
   cx=(l+r)/2;cy=(top+bottom)/2;scale=.90*Math.min(surface.width/(r-l),surface.height/(bottom-top))
  }
  frame={cx,cy,scale}
  $('recSize').textContent=surface.width+' × '+surface.height+' · 30 fps target · '+(ui?'Full interface':shape==='view'?'Visible stage':'Fit once, then follow pan and zoom')
  paint()
 }
 function paint(){
  const W=surface.width,H=surface.height,{cx,cy,scale}=frame
  brush.fillStyle=pal().paper;brush.fillRect(0,0,W,H)
  if(include.checked)drawUI();else for(const b of shapes()){
   const dx=(b.x-cx)*scale+W/2,dy=(b.y-cy)*scale+H/2
   if(dx<W&&dy<H&&dx+b.w*scale>0&&dy+b.h*scale>0)brush.drawImage(b.source,dx,dy,b.w*scale,b.h*scale)
  }
  if(active&&!monitor.hidden&&!monitor.classList.contains('fold'))thumb.drawImage(surface,0,0,mini.width,mini.height)
 }
 function tick(t){
  if(!active&&(!dialog.open||$('recSetup').hidden))return
  if(t-lastPaint>=32){
   lastPaint=t
   try{paint()}catch{if(active){stop('Capture interrupted.');return}}
   if(active){
    const time=stamp((performance.now()-active.start)/1000)
    if(button.textContent!==time)button.textContent=time
   }
  }
  anim=requestAnimationFrame(tick)
 }
 function preview(){
  player.pause();$('recHeading').textContent='Record performance'
  $('recSetup').hidden=false;$('recResult').hidden=true;$('recLast').hidden=!take
  if(!dialog.open)dialog.showModal()
  cancelAnimationFrame(anim)
  const ok=available().length>0
  $('recStart').disabled=!ok
  if(!ok){msg('Recording is unavailable in this browser. Try a current Safari or Chrome browser.');return}
  msg(take?'Save the last take before making another.':'')
  compose();anim=requestAnimationFrame(tick)
 }
 function review(){
  if(!take)return
  cancelAnimationFrame(anim);$('recSetup').hidden=true;$('recResult').hidden=false
  $('recHeading').textContent='Performance'
  if(player.src!==take.url)player.src=take.url
  $('recSave').href=take.url;$('recSave').download=take.file.name
  $('recInfo').textContent=take.info
  $('recShare').hidden=!(navigator.share&&navigator.canShare?.({files:[take.file]}))
  msg(take.note)
  if(!dialog.open)dialog.showModal()
 }
 function dispose(a){
  if(a.sink)try{a.ctx.captureBus.disconnect(a.sink)}catch{}
  for(const t of [...(a.video?.getTracks()||[]),...(a.sink?.stream.getTracks()||[])])t.stop()
 }
 function idle(){
  cancelAnimationFrame(anim);monitor.hidden=true;document.body.classList.remove('recording')
  button.classList.remove('live');button.textContent='Rec';button.title='Record performance';button.setAttribute('aria-label',button.title);button.disabled=false
 }
 function finish(a){
  if(active!==a)return
  active=null;dispose(a);idle()
  const seconds=((a.end||performance.now())-a.start)/1000
  if(!a.parts.length){preview();msg('No video was produced. Try a longer take or a lower resolution.');return}
  const mime=(a.parts[0].type||a.rec.mimeType||a.mime).split(';')[0],ext=mime.includes('mp4')?'mp4':'webm'
  const name='SEMAFORMS-'+new Date().toISOString().slice(0,19).replace(/[T:]/g,'-')+'.'+ext
  const file=new File(a.parts,name,{type:mime})
  if(take)URL.revokeObjectURL(take.url)
  take={url:URL.createObjectURL(file),file,info:stamp(seconds)+' · '+surface.width+' × '+surface.height+' · '+ext.toUpperCase()+' · '+(file.size/1048576).toFixed(1)+' MB',note:a.note||''}
  if(getScene().sound)setPlayback({sound:false})
  review()
 }
 function stop(note=''){
  const a=active;if(!a||a.end)return
  a.end=performance.now();a.note=note;button.disabled=true;cancelAnimationFrame(anim)
  if(a.rec.state!=='inactive')a.rec.stop()
 }
 async function start(){
  if(starting||active)return
  starting=true;$('recStart').disabled=true;msg('')
  const a={parts:[],bytes:0}
  try{
   try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
   const ctx=a.ctx=sharedAudio()
   await ctx.resume()
   if(!dialog.open||document.hidden)return
   if(ctx.state!=='running')throw Error('audio')
   compose()
   a.sink=ctx.createMediaStreamDestination();ctx.captureBus.connect(a.sink)
   a.video=surface.captureStream(30)
   const stream=new MediaStream([...a.video.getVideoTracks(),...a.sink.stream.getAudioTracks()])
   if(stream.getTracks().length!==2)throw Error('tracks')
   for(const mimeType of available()){
    try{
     const rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:surface.width*surface.height>1200000?8000000:4800000,audioBitsPerSecond:192000})
     rec.ondataavailable=e=>{if(e.data.size){a.parts.push(e.data);a.bytes+=e.data.size;if(a.bytes>=240*1024*1024&&active===a)stop('Take stopped at the local memory limit. Save it before continuing.')}}
     rec.onerror=()=>{if(active===a)stop('The encoder stopped early. Check the preview before saving.')}
     rec.onstop=()=>finish(a)
     rec.start(1000);a.rec=rec;a.mime=mimeType;break
    }catch{}
   }
   if(!a.rec)throw Error('encoder')
   a.start=performance.now();active=a;pointers.clear();dialog.close()
   setPlayback({running:true,sound:true})
   button.classList.add('live');button.textContent='00:00';button.title='Stop recording';button.setAttribute('aria-label',button.title)
   document.body.classList.add('recording');monitor.hidden=include.checked;monitor.style.cssText='';monitor.style.setProperty('--recTop',(stage.getBoundingClientRect().top+8)+'px')
   cancelAnimationFrame(anim);paint();anim=requestAnimationFrame(tick)
  }catch(e){
   if(active)stop('Recording was interrupted.')
   else{dispose(a);idle();msg('Could not start recording. Try 720p in Safari or Chrome, with sound enabled.')}
  }finally{starting=false;$('recStart').disabled=false}
 }
 button.onclick=()=>active?stop():preview()
 $('recClose').onclick=()=>dialog.close()
 dialog.onclose=()=>{player.pause();if(!active)cancelAnimationFrame(anim)}
 $('recShape').onchange=$('recQuality').onchange=compose
 let priorShape
 include.onchange=()=>{
  if(include.checked){priorShape=$('recShape').value;$('recShape').value='view'}
  else $('recShape').value=priorShape||'16:9'
  compose()
 }
 $('recStart').onclick=start;$('recNew').onclick=preview;$('recLast').onclick=review
 $('recShare').onclick=async()=>{try{await navigator.share({files:[take.file]})}catch(e){if(e.name!=='AbortError')msg('Use Save video to keep a local copy.')}}
 $('recFold').onclick=()=>{$('recFold').textContent=monitor.classList.toggle('fold')?'＋':'−'}
 monitor.onpointerdown=e=>{
  if(e.target.closest('button'))return
  const r=monitor.getBoundingClientRect()
  monitor.setPointerCapture(e.pointerId)
  monitor.onpointermove=m=>{monitor.style.left=clamp(r.left+m.clientX-e.clientX,0,innerWidth-r.width)+'px';monitor.style.top=clamp(r.top+m.clientY-e.clientY,0,innerHeight-r.height)+'px';monitor.style.right='auto'}
  monitor.onlostpointercapture=()=>monitor.onpointermove=null
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop('Recording stopped when the tab was hidden.')})
 addEventListener('beforeunload',e=>{if(active){e.preventDefault();e.returnValue=''}})
}

export { initRecorder };
