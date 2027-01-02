import {createHash} from 'node:crypto'
import {bank} from '../src/audio/pm-bank.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createPatterns} from '../src/core/patterns.js'
import {newKit,copyKit,saveKits,restoreKits} from '../src/elements/percussion.js'
import {ids,voice,render,pack} from '../src/audio/pm-synthesis.js'

function instrument(){
 let now=0
 const p={bpm:120,voice:'0',voices:[{steps:16,hits:4,rotation:0}]}
 const pulses=[],kits=[[newKit()],[newKit()]]
 kits[1][0][0].id='6C'
 const host={
  pulse:e=>pulses.push({...e,t:now+e.delay}),
  copyKit:(i,j)=>kits.forEach(k=>k[j]=copyKit(k[i])),
  clearKit:i=>kits.forEach(k=>k[i]=null)
 }
 const b=createPatterns(p,host,()=>{},()=>now,()=>true)
 return {p,b,pulses,kits,at:t=>{now=t;b.advance(t)}}
}

test('16 rings, 16 independent patterns and two kits retain distinct edits',()=>{
 const {p,b,kits}=instrument()
 b.data.quant=0;b.resize(16);b.resize(17)
 assert.equal(p.voices.length,16)
 for(let i=1;i<16;i++)b.launch(i)
 assert.equal(b.filled().length,16)
 p.voices[15].accents[8]=.4
 kits[0][15][0].texture=83
 assert.equal(kits[1][15][0].id,'6C')
 b.launch(0)
 assert.equal(p.voices[15].accents[8],1)
 assert.equal(kits[0][0][0].texture,50)
 const state=JSON.parse(JSON.stringify(b.save()))
 b.restore(state);b.launch(15)
 assert.equal(p.voices[15].accents[8],.4)
 assert.equal(kits[0][15][0].texture,83)
 b.clear()
 assert.equal(kits[1][15],null);assert.equal(b.data.current,0)
})

test('queued launch can be cancelled and the next kit starts exactly on the downbeat',()=>{
 const {b,at,pulses}=instrument()
 at(.002);assert.equal(pulses.length,1)
 b.launch(1);assert.equal(b.plan.at,16)
 b.launch(1);assert.equal(b.plan,null)
 b.data.mode='Chain';b.data.chain=[0,1,1];b.resetPlan()
 at(1.96);assert.equal(b.data.current,0)
 assert.equal(pulses.at(-1).slot,1)
 assert.equal(pulses.at(-1).t,2)
 at(2.01);assert.equal(b.data.current,1)
 assert.equal(pulses.filter(e=>e.t===2).length,1)
 at(4.01);assert.equal(b.cursor,2);assert.equal(b.data.current,1)
 at(6.01);assert.equal(b.data.current,0)
})

test('random respects the pool, external follows trigger time and rewind resets the chain',()=>{
 const {b,at}=instrument()
 b.data.quant=0;b.launch(1);b.launch(2);b.launch(0)
 b.data.pool=[0,2];b.data.mode='Random';b.resetPlan()
 at(2);assert.equal(b.data.current,2)
 b.data.mode='External';b.resetPlan();at(5)
 assert.equal(b.data.current,2)
 b.external(.04);at(5.02);assert.equal(b.data.current,2)
 at(5.04);assert.equal(b.data.current,0)
 b.data.chain=[1,0,2];b.data.action='Chain';b.rewind()
 assert.equal(b.data.current,1)
})

test('sample is stored once across patterns, restored with independent trims and validated',()=>{
 const kit=newKit(),v=kit[0]
 v.sample={name:'test',data:pack(Float32Array.from({length:2400},(_,i)=>Math.sin(i*.25)))}
 v.blend=100
 const other=copyKit(kit);other[0].start=35
 const state=saveKits([kit,null,other])
 assert.equal(state.samples.length,1)
 const restored=restoreKits(JSON.parse(JSON.stringify(state)))
 assert.equal(restored[0][0].sample,restored[2][0].sample)
 assert.equal(restored[2][0].start,35)
 assert.ok(render(restored[0][0]).some(x=>Math.abs(x)>.01))
 state.samples[0].data='short'
 assert.throws(()=>restoreKits(state),/Invalid percussion sample/)
})

test('13 PM-01 models preserve factory PCM and render distinct synthesis and instability settings',()=>{
 assert.equal(ids.length,13)
 const hash=createHash('sha256')
 for(const id of ids)for(const take of bank[id][2])hash.update(take)
 assert.equal(hash.digest('hex'),'ddc7b14babff61bd6b282687b99c91631b3a85c233b4b3c2aa0c54ff02cfbc32')
 for(const id of ids){
  const v=voice(id),base=render(v)
  const altered=render({...v,instability:100,matter:100},3)
  for(const a of [base,altered]){
   assert.ok(a.every(Number.isFinite),id)
   assert.ok(a.some(x=>Math.abs(x)>.02),id)
  }
  assert.ok(base.some((x,i)=>Math.abs(x-altered[i])>.05),id)
 }
})

test('PM-01 membranes occupy three dimensions at every kit size and only the struck voice ripples',async()=>{
 const {membraneField}=await import('../src/elements/membranes.js')
 const kit=newKit(),flashes=new WeakMap(),pal={ink:'ink',mid:'mid',blue:'accent'}
 for(let n=1;n<=16;n++){
  const voices=kit.slice(0,n),field=membraneField(voices,0,500,flashes,pal)
  assert.equal(field.centres.length,n)
  assert.equal(new Set(field.centres.map(c=>c.centre.join(','))).size,n)
  const points=field.lines.flatMap(l=>l[0])
  for(const axis of [0,1,2]){
   const coords=points.map(p=>p[axis])
   assert.ok(coords.every(Number.isFinite))
   assert.ok(Math.max(...coords)-Math.min(...coords)>.1)
  }
 }
 const field=()=>membraneField(kit.slice(0,3),0,500,flashes,pal)
 const rest=field()
 flashes.set(kit[1],{time:480,amp:1})
 const active=field()
 assert.equal(active.centres[0].hit,0)
 assert.ok(active.centres[1].hit>0)
 assert.equal(active.centres[2].hit,0)
 assert.notDeepEqual(active.lines,rest.lines)
 kit[1].mute=true
 assert.equal(field().power,0)
})
