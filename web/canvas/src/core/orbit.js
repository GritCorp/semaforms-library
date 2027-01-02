// One gesture per view. Feed the camera from the existing render clock, so
// spinning never starts another animation loop or advances the audio transport.
function orbitDrag(canvas,view,{yaw=-.38,pitch=.35,pan=false,zoom='zoom',min=.55,max=2.3,
 start,finish,tap,sync,inertia=true}={}){
 const points=new Map(),history=[]
 let spin=null,moved=false,blocked=false
 const point=e=>({x:e.clientX??e.x,y:e.clientY??e.y,t:e.timeStamp})
 const span=()=>{const [a,b]=points.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 function rotate(dx,dy){
  view.yaw=((view.yaw+dx+180)%360+360)%360-180
  view.pitch=Math.min(85,Math.max(pan?-80:-85,view.pitch+dy))
 }
 function stop(){spin=null;history.length=0}
 function remember(p){
  history.push(p)
  while(history.length>2&&(history[1].t<p.t-85||history[1].t-history[0].t>85))history.shift()
 }
 function launch(t){
  if(!inertia||blocked||history.length<2)return
  const a=history[0],b=history.at(-1),dx=b.x-a.x,dy=b.y-a.y
  if(t-b.t>=85||Math.hypot(dx,dy)<5)return
  const dt=Math.max(16,t-a.t),vx=1000*dx*yaw/dt,vy=1000*dy*pitch/dt
  const speed=Math.hypot(vx,vy)
  // Ignore fine adjustments. Roll off extreme velocities without a hard cut.
  if(!(speed>42))return
  const v=900*Math.tanh((speed-42)/900)
  spin={t,vx:vx*v/speed,vy:vy*v/speed,duration:v/82,elapsed:0}
 }
 function step(now){
  if(!spin)return
  const {t,vx,vy,duration,elapsed}=spin
  const s=Math.min(duration,(now-t)/1000)
  if(s<=elapsed)return
  // Integral of linear deceleration, independent of display refresh rate.
  const distance=(s-elapsed)*(1-(s+elapsed)/(2*duration))
  const oldPitch=view.pitch
  rotate(vx*distance,vy*distance)
  spin.elapsed=s
  if(s===duration||(!vx&&view.pitch===oldPitch)){stop();sync?.();finish?.()}
 }
 canvas.onpointerdown=e=>{
  if(e.button&&!(pan&&e.button===2))return
  stop()
  if(!points.size){start?.();moved=false;blocked=false}
  else moved=blocked=true
  canvas.setPointerCapture(e.pointerId)
  const p=point(e)
  points.set(e.pointerId,p)
  remember(p)
 }
 canvas.onpointermove=e=>{
  const last=points.get(e.pointerId)
  if(!last)return
  const p=point(e),dx=p.x-last.x,dy=p.y-last.y
  if(!moved&&tap&&Math.hypot(dx,dy)<5)return
  moved=true
  const d=points.size===2?span():0
  points.set(e.pointerId,p)
  if(d){
   view[zoom]=Math.max(min,Math.min(max,view[zoom]*span()/d))
   if(pan){view.panX+=dx/2;view.panY+=dy/2}
  }else if(points.size===1){
   if(pan&&(e.shiftKey||e.buttons===2)){
    blocked=true;view.panX+=dx;view.panY+=dy
   }else{
    rotate(dx*yaw,dy*pitch)
    if(!blocked)remember(p)
   }
  }
  sync?.()
 }
 function end(e,release){
  if(!points.delete(e.pointerId)||points.size)return
  if(release&&moved)launch(e.timeStamp)
  if(release&&!moved)tap?.(e)
  history.length=0
  if(!spin)finish?.()
 }
 canvas.onpointerup=e=>end(e,true)
 canvas.onpointercancel=canvas.onlostpointercapture=e=>end(e,false)
 return {step,stop}
}
export { orbitDrag };
