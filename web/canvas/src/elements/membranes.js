import { orbitDrag } from '../core/orbit.js';
import { nameOf } from '../audio/pm-synthesis.js';
import { letters, pad } from '../core/patterns.js';

const rad=Math.PI/180,tau=Math.PI*2
const bound=(n,a,b)=>Math.max(a,Math.min(b,n))
const home=()=>({yaw:0,pitch:14,zoom:1})
// Every section is a set of world-space contours, shared by the front, Visuals and Stage.
function membraneField(voices,selected,time,flashes,pal){
 const count=voices.length,solo=voices.some(v=>v.solo)
 const stacks=Math.ceil(count/5),rows=Math.ceil(count/stacks)
 const width=stacks===1?3.7:4.7/stacks
 const radius=width*.465,spacing=Math.min(1.38,2.52/Math.max(1,rows-1))
 const lines=[],centres=[]
 let power=0
 function line(points,ink,alpha,r=0){lines.push([points,ink,alpha,r])}
 const segments=count<=5?64:32,levels=count<=5?8:5
 for(let col=0,i=0;col<stacks;col++){
  const n=Math.ceil((count-i)/(stacks-col)),x=(col-(stacks-1)/2)*width
  const top=(n-1)*spacing/2,post=top+Math.min(.4,radius*.48)
  line([[x,-post,0],[x,post,0]],pal.mid,.48)
  for(const s of [-1,1]){
   line([[x-.07,s*post,0],[x+.07,s*post,0]],pal.ink,.75)
   line([[x,s*post-.07,0],[x,s*post+.07,0]],pal.ink,.75)
  }
  for(let row=0;row<n;row++,i++){
   const v=voices[i],y=top-spacing*row,chosen=i===selected,quiet=v.mute||solo&&!v.solo
   const age=time-(flashes.get(v)?.time??-1e4)
   const hit=age<0||quiet?0:Math.exp(-age/(85+v.body+v.release*.14))*v.vol*.01*(flashes.get(v)?.amp??0)
   power=Math.max(power,hit)
   const color=chosen||hit>.48?pal.blue:pal.ink
   const strength=quiet?.23:chosen?1:.8
   const R=radius*(.83+.14*v.vol/100+.045*hit)
   const grain=v.texture*.01,bend=v.matter*.01,drift=v.instability*.01
   // The model sets the underlying vibration mode. Sample mix shifts it towards a smooth skin.
   const family=v.id.length===3?(/BD|[LMH][TC]/.test(v.id)?'1':/SD|CP/.test(v.id)?'3':/CH|RS|CL|CB/.test(v.id)?'4':'6'):v.id[0],mix=1-v.blend*.01
   const mode=({1:2,3:3,4:6,5:4,6:8}[family]||3)+Math.round((grain-.5)*4+bend*3)
   const ridge=({1:0,3:.37,4:.13,5:.22,6:.32}[family]||0)*mix
   const phase=age>=0?age*.021:0
   const excursion=Math.min(spacing*.4,R*.43)
   function point(r,a){
    // A clamped outer rim, a moving radial node and angular modes of the skin.
    const edge=1-r*r,petal=Math.sin(mode*a+i*1.7)
    const body=family==='1'?.31:family==='4'?.43*Math.exp(-r*r*14):.1
    const shape=body*mix+(ridge+.14*grain)*petal*Math.sin(Math.PI*r)+.32*bend*Math.cos(3*a)*r
    const ring=Math.cos(phase-6*r)*.75+.3*petal*Math.sin(phase*1.31-r*3)
    const h=edge*excursion*(shape+hit*ring+drift*r*.18*Math.sin(a*11+phase*.6))
    return [x+R*r*Math.cos(a),y+h,R*r*Math.sin(a)]
   }
   centres.push({i,centre:[x,y,0],R,hit,color,quiet,col})
   for(let j=1;j<=levels;j++){
    const r=j/levels,points=[]
    for(let k=0;k<=segments;k++)points.push(point(r,tau*k/segments))
    line(points,color,strength*(j===levels?1:.31+.24*r+.28*hit))
   }
   const lower=[]
   for(let k=0;k<=segments;k++){
    const a=tau*k/segments
    lower.push([x+R*Math.cos(a),y-.065,R*Math.sin(a)])
   }
   line(lower,color,strength*.54)
   for(let k=0;k<12;k++){
    const a=tau*k/12,spoke=[]
    for(let j=0;j<=levels;j++)spoke.push(point(j/levels,a))
    line(spoke,color,strength*(k%3?.18:.44))
    if(k%3===0)line([spoke[levels]],color,strength,1.9)
   }
   line([point(0,0)],color,strength,3.3+hit*2.7)
   if(hit>.035){
    const r=.07+.93*(1-Math.exp(-age/135))
    const crest=[]
    for(let k=0;k<=segments;k++)crest.push(point(r,tau*k/segments))
    line(crest,pal.blue,Math.min(1,hit*1.9))
   }
  }
 }
 return {lines,centres,power,stacks,rows,radius}
}

function membraneView(host,canvas,thumb,strike){
 const g=canvas.getContext('2d'),cam=home()
 let targets=[],timer
 function view(yaw,pitch,zoom){
  cam.yaw=Number.isFinite(yaw)?yaw%360:0
  cam.pitch=bound(Number.isFinite(pitch)?pitch:14,-85,85)
  cam.zoom=bound(Number.isFinite(zoom)?zoom:1,.45,3)
 }
 function draw(field,pal,voices,selected,slot){
  const w=thumb?126:host.clientWidth||330,h=thumb?70:host.clientHeight||190
  const d=thumb?1:Math.min(devicePixelRatio||1,2)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h)
  const Y=cam.yaw*rad,P=cam.pitch*rad,C=Math.cos(Y),S=Math.sin(Y),c=Math.cos(P),s=Math.sin(P)
  const legend=!thumb&&h>125,top=legend?19:0
  // Fit the resting frame, independent of strikes and fader changes.
  const extent=Math.abs(field.centres[0].centre[1])
  const reach=field.radius+Math.abs(field.centres[0].centre[0]*S)
  const halfH=Math.max(.56,(extent+.08)*c+reach*Math.abs(s),(extent+.41)*c)
  const halfW=field.stacks===1?field.radius:2.4
  const scale=Math.min((w-(thumb?0:62))/(halfW*2.15),(h-top)/(halfH*2.3))*cam.zoom
  function project([x,y,z]){
   const axis=x*S+z*C,depth=axis*c+y*s,k=scale*14/(14-depth)
   return [w*.5+(x*C-z*S)*k,top+(h-top)*.5+(axis*s-y*c)*k,k]
  }
  g.lineJoin='round'
  for(const [points,color,alpha,r] of field.lines){
   g.strokeStyle=g.fillStyle=color;g.globalAlpha=alpha
   const [x,y,k]=project(points[0])
   g.beginPath()
   if(r){
    g.arc(x,y,Math.max(thumb?.8:1.35,r*k/58),0,tau);g.fill()
   }else{
    g.moveTo(x,y)
    for(let j=1;j<points.length;j++){const [x,y]=project(points[j]);g.lineTo(x,y)}
    g.lineWidth=alpha>.7?1.35:.85;g.stroke()
   }
  }
  g.globalAlpha=1
  if(thumb)return
  const v=voices[selected]
  if(legend){
   g.fillStyle=pal.mid;g.font='10px monospace';g.textAlign='left'
   g.fillText('P'+pad(slot)+'  /  '+String(voices.length).padStart(2,'0')+' VOICES',13,14)
   g.textAlign='right';g.fillStyle=pal.blue
   const label=v.blend===100?'SAMPLE':nameOf(v).toUpperCase()
   g.fillText(host.kitMuted?'KIT MUTED':letters[selected]+'  '+label+(v.mute?'  /  MUTE':''),w-13,14)
  }
  targets=[]
  for(const {i,centre,R,color,quiet,hit} of field.centres){
   const [x,y,k]=project(centre),r=R*k,primary=i===selected
   const lx=field.stacks===1?20:bound(x-r-5,10,w-10)
   const ly=bound(y,top+7,h-8),right=w-20
   targets.push({x,y,lx,ly,r,i})
   g.strokeStyle=g.fillStyle=color;g.lineWidth=1
   if(field.stacks===1){
    g.globalAlpha=.5;g.beginPath();g.moveTo(lx+14,ly);g.lineTo(Math.max(lx+14,x-r-5),ly)
    g.moveTo(Math.min(right-21,x+r+5),ly);g.lineTo(right-21,ly);g.stroke()
    for(let j=0;j<7;j++){
     g.globalAlpha=quiet||voices[i].vol*7<=j*100?.17:.85
     const size=5+hit*(j+3)
     g.fillRect(right-15+j*3,ly-size/2,1.5,size)
    }
   }
   g.globalAlpha=1
   if(primary){g.fillStyle=pal.blue;g.fillRect(lx-8,ly-8,16,16);g.fillStyle=pal.paper}
   else g.fillStyle=quiet?pal.mid:color
   g.textAlign='center';g.font='bold 11px monospace';g.fillText(letters[i],lx,ly+4)
   if(quiet){g.fillStyle=color;g.fillRect(lx-6,ly,12,1)}
  }
  g.globalAlpha=1
 }
 function pick(e){
  const rect=canvas.getBoundingClientRect()
  const x=(e.clientX-rect.left)*host.clientWidth/rect.width,y=(e.clientY-rect.top)*host.clientHeight/rect.height
  let best=Infinity,index=-1
  for(const t of targets){
   const badge=Math.hypot(x-t.lx,y-t.ly)
   const score=badge<=12?badge-16:Math.hypot(Math.max(0,Math.abs(x-t.x)-t.r),y-t.y)
   if(score<best){best=score;index=t.i}
  }
  if(index>=0)strike(index)
 }
 const orbit=orbitDrag(canvas,cam,{yaw:.6,pitch:.45,min:.45,max:3,tap:pick,finish:()=>host.saveCamera?.()})
 canvas.onwheel=e=>{
  e.preventDefault();e.stopPropagation()
  if(!timer)host.editCamera?.()
  view(cam.yaw,cam.pitch,cam.zoom*Math.exp(-e.deltaY*.002))
  clearTimeout(timer);timer=setTimeout(()=>{timer=0;host.saveCamera?.()},150)
 }
 return {draw,step:orbit.step,view(...args){orbit.stop();view(...args)},resetView(){orbit.stop();Object.assign(cam,home())},camera:()=>({...cam}),stop(){clearTimeout(timer)}}
}
export { membraneField, membraneView };
