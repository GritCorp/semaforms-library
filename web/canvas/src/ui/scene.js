import { inputLevel } from '../core/performance.js';
// The same world coordinates feed the instrument, its orbit preview and the stage.
const rad=Math.PI/180
function orbit(canvas,view,start,end){
 const points=new Map()
 const span=()=>{const [a,b]=points.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 canvas.onpointerdown=e=>{
  if(e.button)return
  if(!points.size)start()
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,e)
 }
 canvas.onpointermove=e=>{
  const last=points.get(e.pointerId);if(!last)return
  const d=points.size===2?span():0
  points.set(e.pointerId,e)
  if(d)view.scale=Math.min(200,Math.max(35,view.scale*span()/d))
  else{
   view.yaw=((view.yaw+(e.x-last.x)*.65+540)%360)-180
   view.pitch=Math.max(-85,Math.min(85,view.pitch+(e.y-last.y)*.5))
  }
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
  if(points.delete(e.pointerId)&&!points.size)end()
 }
 let timer
 canvas.onwheel=e=>{
  e.preventDefault();e.stopPropagation()
  if(!timer)start()
  view.scale=Math.min(200,Math.max(35,view.scale*Math.exp(-e.deltaY*.002)))
  clearTimeout(timer);timer=setTimeout(()=>{timer=0;end()},150)
 }
}
function drawScene(canvas,units,cam,theme,wide=false){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h||!units.length)return
 const dpr=Math.min(devicePixelRatio,wide?1.6:2),c=canvas.getContext('2d')
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
 const pos=units.map(u=>[(u.x+u.w/2)/65,(u.y+u.h/2)/65])
 const xs=pos.map(v=>v[0]),zs=pos.map(v=>v[1])
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2
 const az=cam.yaw*rad,el=cam.pitch*rad,C=Math.cos(az),S=Math.sin(az),P=Math.sin(el),Q=Math.cos(el)
 const span=Math.max(6,2*Math.max(...xs.map(x=>Math.abs(x-cx)))+5.7,2*Math.max(...zs.map(z=>Math.abs(z-cz)))+5.7)
 const scale=Math.min(w/span,h/(4.8+(span-6)*.52))*(wide?cam.scale/100:1)
 const eye=span*1.65
 function project(x,y,z){
  const axis=x*S+z*C,depth=axis*Q+y*P,k=scale*eye/Math.max(1,eye-depth)
  return [w/2+(x*C-z*S)*k,h/2-(y*Q-axis*P)*k,k]
 }
 c.fillStyle=theme.mid;c.globalAlpha=.4
 const n=wide?26:9
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
  const [x,y]=project(i*span/n*.7,-1.62,j*span/n*.7)
  c.fillRect(x,y,1,1)
 }
 c.lineJoin='round'
 const order=units.map((u,i)=>({u,x:xs[i]-cx,z:zs[i]-cz})).sort((a,b)=>(a.x-b.x)*S+(a.z-b.z)*C)
 for(const {u,x,z} of order){
  const v=u.visual,t=u.host.motionTime||0,signal=u.input?inputLevel(u):u.host.power||0
  const a=(v.spin*t+(wide?v.yaw:0))*rad,b=(wide?v.pitch:0)*rad
  const co=Math.cos(a),si=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
  const size=v.scale/100,amp=1+signal*v.react*.008
  const dots=v.form!=='Wire',wire=v.form!=='Particles'
  function place(p){
   let X=p[0],Y=p[1]*v.height*.01*amp,Z=p[2]
   if(v.effect==='Fold'){
    const ang=Math.sin(t*1.6+Math.floor((X+2)*2)*.94)*1.12
    const yy=Y*Math.cos(ang)-Z*Math.sin(ang)
    Z=Z*Math.cos(ang)+Y*Math.sin(ang);Y=yy
   }else if(v.effect==='Fault'){
    const band=Math.floor((X+.47*Z)*3.3+t*.3)
    Y+=Math.sin(band*21.7+t*1.8)*.46;X+=.14*Math.sin(band*4+t)
   }
   const zz=Z*co+X*si
   return project(x+(X*co-Z*si)*size,(Y*cb-zz*sb)*size,z+(zz*cb+Y*sb)*size)
  }
  let budget=wide?Math.max(3500,95000/units.length):14000
  const slit=v.effect==='Slit light'
  for(const [points,color,alpha,r] of u.host.geometry||[]){
   if(!points.length)continue
   const lit=slit ? .08+.92*Math.exp(-12*(points[0][1]-.82*Math.sin(t))**2):1
   const ink=color===theme.hair||color===theme.soft?theme.mid:color
   c.fillStyle=c.strokeStyle=ink
   let prev=place(points[0])
   if(r){
    c.globalAlpha=lit*alpha
    const s=Math.max(.95,Math.min(7,r*prev[2]/54))
    c.beginPath();c.arc(prev[0],prev[1],s,0,Math.PI*2);c.fill()
    if(!dots)continue
   }
   if(wire&&!r){c.beginPath();c.moveTo(prev[0],prev[1])}
   for(let j=r?0:1;j<points.length;j++){
    const p=place(points[j])
    if(wire&&!r)c.lineTo(p[0],p[1])
    if(dots&&budget>0){
     const count=Math.min(52,Math.ceil((r?12:Math.hypot(p[0]-prev[0],p[1]-prev[1]))*v.density*.011))
     const radius=(r?2.1:.88)*Math.max(.7,p[2]/55)
     c.globalAlpha=Math.min(1,alpha*1.35)*lit
     for(let k=0;k<count;k++){
      const f=k/count,d=j*377+k*97,dr=radius*(.6+((d*237)%83)/32)
      const X=prev[0]+(p[0]-prev[0])*f+dr*Math.sin(d+t*.7)
      const Y=prev[1]+(p[1]-prev[1])*f+dr*Math.cos(d*7+t*.8)
      c.fillRect(X,Y,v.grain/96,v.grain/96)
     }
     budget-=count
    }
    prev=p
   }
   if(wire&&!r){c.globalAlpha=lit*alpha*(dots ? .48 : 1);c.lineWidth=wide?1.18:.88;c.stroke()}
  }
 }
 c.globalAlpha=1
}
function stageView(getUnits,pal,listen,play){
 const dialog=document.getElementById('performance'),canvas=dialog.querySelector('canvas')
 const camera={yaw:0,pitch:14,scale:94}
 orbit(canvas,camera,()=>{},()=>{})
 let last=0
 const frame=now=>{
  if(!dialog.open)return
  if(now-last>30){drawScene(canvas,getUnits(),camera,pal(),true);last=now}
  requestAnimationFrame(frame)
 }
 const mirror=(b,original)=>{
  const sync=()=>{b.innerHTML=original.innerHTML;b.title=original.title;b.setAttribute('aria-label',original.title)}
  new MutationObserver(sync).observe(original,{childList:true})
  b.onclick=()=>original.click();sync()
 }
 mirror(dialog.querySelector('.stageSound'),listen);mirror(dialog.querySelector('.stagePlay'),play)
 dialog.querySelector('.exit').onclick=()=>dialog.close()
 dialog.querySelector('.reset').onclick=()=>Object.assign(camera,{yaw:0,pitch:14,scale:94})
 return ()=>{
  for(const u of getUnits())u.capture(true)
  dialog.showModal();requestAnimationFrame(frame)
  dialog.onclose=()=>{for(const u of getUnits())u.capture(u.face===2)}
 }
}
export { orbit, drawScene, stageView };
