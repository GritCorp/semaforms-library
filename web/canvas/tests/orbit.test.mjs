import {test} from 'node:test'
import assert from 'node:assert/strict'
import {orbitDrag} from '../src/core/orbit.js'
import {orbit} from '../src/ui/scene.js'

const event=(clientX,timeStamp,clientY=30,pointerId=1)=>({clientX,clientY,timeStamp,pointerId,button:0})
function setup(options={}){
 const canvas={setPointerCapture(){}},view={yaw:0,pitch:0,zoom:1,panX:0,panY:0}
 let saves=0
 const drag=orbitDrag(canvas,view,{pan:true,finish:()=>saves++,...options})
 function flick(x,delay=0){
  canvas.onpointerdown(event(0,0))
  canvas.onpointermove(event(x/2,40))
  canvas.onpointermove(event(x,80))
  canvas.onpointerup(event(x,80+delay))
  canvas.onlostpointercapture(event(x,80+delay))
 }
 return {canvas,view,drag,flick,get saves(){return saves}}
}

test('stronger flicks move faster and last longer, independently of refresh rate',()=>{
 const slow=setup(),fast=setup(),sparse=setup(),reverse=setup()
 slow.flick(40);fast.flick(140);sparse.flick(140);reverse.flick(-140)
 const a=slow.view.yaw,b=fast.view.yaw
 slow.drag.step(180);fast.drag.step(180)
 assert.ok(fast.view.yaw-b<slow.view.yaw-a&&slow.view.yaw<a)
 slow.drag.step(2500);fast.drag.step(2500);reverse.drag.step(2500)
 assert.equal(slow.saves,1);assert.equal(fast.saves,0)
 assert.ok(Math.abs(reverse.view.yaw+fast.view.yaw)<1e-8)
 for(let t=80;t<=12080;t+=10)fast.drag.step(t)
 sparse.drag.step(12080)
 assert.ok(Math.abs(sparse.view.yaw-fast.view.yaw)<1e-8)
 assert.equal(fast.saves,1);assert.equal(sparse.saves,1)
})

test('slow placement, holding still, catching, panning, cancellation and pinch leave no spin',()=>{
 const fixed=o=>{const before={...o.view};o.drag.step(1000);assert.deepEqual(o.view,before)}
 const slow=setup();slow.flick(7);fixed(slow)
 const held=setup();held.flick(140,110);fixed(held)
 const caught=setup();caught.flick(140);caught.drag.step(200)
 caught.canvas.onpointerdown(event(80,230));fixed(caught)
 for(const cancel of ['onpointercancel','onlostpointercapture']){
  const o=setup();o.canvas.onpointerdown(event(0,0));o.canvas.onpointermove(event(70,50))
  o.canvas[cancel](event(70,55));fixed(o)
 }
 const p=setup(),c=p.canvas
 c.onpointerdown(event(0,0));c.onpointermove({...event(95,50),shiftKey:true})
 c.onpointerup(event(95,60));assert.equal(p.view.panX,95);fixed(p)
 c.onpointerdown(event(0,0));c.onpointerdown(event(100,5,30,2))
 c.onpointermove(event(150,45,30,2));c.onpointerup(event(150,55,30,2))
 c.onpointermove(event(65,70));c.onpointerup(event(65,79))
 assert.equal(p.view.zoom,1.5);fixed(p)
})

test('percussion taps strike once, drags orbit and reset cancels motion',()=>{
 let strikes=0
 const o=setup({pan:false,yaw:.6,pitch:.45,tap:()=>strikes++}),c=o.canvas
 c.onpointerdown(event(0,0));c.onpointermove(event(2,20));c.onpointerup(event(2,30))
 o.flick(80);o.drag.step(180)
 assert.equal(strikes,1);assert.ok(o.view.yaw>48)
 o.drag.stop();const yaw=o.view.yaw;o.drag.step(500);assert.equal(o.view.yaw,yaw)
})

test('a late flick after a long hold drives the Visuals view without changing Spin',()=>{
 const c={setPointerCapture(){}},v={pitch:0,yaw:0,scale:100,spin:14}
 let edits=0,commits=0
 const drag=orbit(c,v,()=>edits++,()=>commits++)
 c.onpointerdown(event(0,0));c.onpointermove(event(12,900));c.onpointermove(event(72,950))
 c.onpointerup(event(72,955))
 drag.step(1055);assert.ok(v.yaw>50)
 drag.step(20000);assert.equal(edits,1);assert.equal(commits,1);assert.equal(v.spin,14)
})
