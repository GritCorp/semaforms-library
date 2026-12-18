import {elements,draw} from './elements.js';
const memory=new Map();
const pilots={'SIG-04':'persistence','SPC-01':'spectral-ridge','SEQ-02':'heads','CTL-01':'xy-cross','NOT-02':'graphic-score'};
const clamp=n=>Math.max(0,Math.min(1,n));
function node(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
function surface(c,p){
 const palette=[p.paper,p.ink,p.mid,p.hair,p.soft,p.blue,p.red,p.shade];
 function text(s,a,b,k){c.fillStyle=palette[k];c.fillText(s,a,b)}
 return {
  rect(a,b,w,h,k){c.fillStyle=palette[k];c.fillRect(a,b,w,h)},
  segment(a,b,d,e,k,w){c.strokeStyle=palette[k];c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()},
  disc(a,b,r,k){c.fillStyle=palette[k];c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fill()},
  text,num:text
 }
}
export function study(parent,id,{palette,draws,download,labLink}){
 const m=elements[id],steps=m.log?100:m.high-m.low;
 const state=memory.get(id)||{x:Math.round(steps*.37)/steps,y:.75};
 memory.set(id,state);
 const card=node(parent,'article','','original');
 node(card,'small',id+'  /  R04.1');
 node(card,'h3',m.name[0].toUpperCase()+m.name.slice(1));
 const canvas=node(card,'canvas');canvas.width=560;canvas.height=300;
 const c=canvas.getContext('2d');c.scale(2,2);c.font='11px monospace';c.textAlign='center';c.textBaseline='middle';c.lineCap='round';
 const controls=node(card,'div','','axes');
 function axis(name,max){
  const row=node(controls,'label','','line adjust');
  node(row,'span',name);
  const input=node(row,'input');input.type='range';input.min=0;input.max=max;input.step=1;
  input.setAttribute('aria-label',id+' '+name);
  const output=node(row,'output');
  return (value,label)=>{input.value=Math.round(value*max);input.setAttribute('aria-valuetext',label);output.value=label}
 }
 const first=axis(m.label,steps),second=m.other&&axis(m.other,100);
 function paint(){
  const {x,y}=state;
  const v=Math.round(m.log?m.low*(m.high/m.low)**x:m.low+(m.high-m.low)*x);
  c.clearRect(0,0,280,150);draw(surface(c,palette()),id,x,y,v);
  first(x,v+m.unit);if(second)second(y,Math.round(y*100)+'%')
 }
 function set(x,y,high=false){
  x=Math.round(clamp(x)*steps)/steps;y=Math.round(clamp(y)*100)/100;
  if(id==='CTL-05'&&x>y){if(high)y=x;else x=y}
  Object.assign(state,{x,y});paint()
 }
 const [a,b]=controls.querySelectorAll('input');
 a.oninput=()=>set(+a.value/steps,state.y);
 if(b)b.oninput=()=>set(state.x,+b.value/100,true);
 let start,high;
 function point(e){
  const r=canvas.getBoundingClientRect(),s=Math.min(r.width/280,r.height/150);
  return [(e.clientX-r.left-r.width/2)/s+140,(e.clientY-r.top-r.height/2)/s+75]
 }
 function move(e){
  if(!start)return;
  const [u,v]=point(e),x=(u-20)/240,y=(128-v)/106;
  if(id==='CTL-05')set(high?state.x:x,high?x:state.y,high);
  else if(id==='CTL-10'){
   const f=(Math.atan2(u-140,75-v)/(Math.PI*2)+1)%1;
   set(high?state.x:f,high?f:state.y)
  }else if(id==='MOD-01')set(y,(u-68)/144);
  else if(id==='MOD-03')set((Math.round(clamp((v-25)/100)*5)*6+Math.round(clamp((u-65)/155)*5))/35,state.y);
  else if(id==='CTL-13')set(Math.atan2(Math.max(0,120-v),140-u)/Math.PI,state.y);
  else if(id==='CTL-03')set(clamp(((Math.atan2(v-75,u-140)/Math.PI+1.25)%2)/1.5),state.y);
  else if(id==='CTL-04'||id==='CTL-07')set(id==='CTL-04'?y:1-y,state.y);
  else if(id==='NOT-01')set(((v>=75?6:0)+Math.round(clamp((u-40)/200)*5))/11,state.y);
  else if(id==='MTR-12')set((Math.floor(clamp((v-19)/112)*3.999)*8+Math.round(clamp((u-26)/210)*7)+1)/32,state.y);
  else if(steps===1)set(1-start.x,state.y);
  else set(x,b?y:state.y)
 }
 function cancel(){if(start){Object.assign(state,start);start=null;paint()}}
 canvas.style.touchAction=b||['CTL-03','CTL-04','CTL-07','CTL-13','MOD-03'].includes(id)?'none':'pan-y';
 canvas.onpointerdown=e=>{
  if(start||e.button!==0)return;
  const [u,v]=point(e);
  high=id==='CTL-10'?Math.hypot(u-140,v-75)<45:(u-20)/240>(state.x+state.y)/2;
  start={...state};(high&&b?b:a).focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);move(e)
 };
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(e)};
 canvas.onpointerup=()=>start=null;
 canvas.onpointercancel=canvas.onlostpointercapture=cancel;
 card.onkeydown=e=>{if(e.key==='Escape')cancel()};
 node(card,'p',m.action);
 const links=node(card,'div','','line links');
 node(links,'button','Reset').onclick=()=>set(.37,.75);
 const source=node(links,'button','↓ JUCE zip');source.title='JUCE preview · '+id;source.onclick=()=>download(id);
 if(pilots[id])labLink(links,pilots[id]);
 draws.push(paint);paint()
}
