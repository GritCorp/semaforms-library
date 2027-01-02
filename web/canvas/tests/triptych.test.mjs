import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {makeTriptychComposition} from '../src/core/triptych.js'
import {parseComposition} from '../src/core/composition.js'
import {createPatterns} from '../src/core/patterns.js'
import {restoreKits} from '../src/elements/percussion.js'
import {items} from '../src/elements/catalog.js'

const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x

test('Triptych expands to the approved, editable pure-synthesis composition',()=>{
 const original=makeTriptychComposition()
 assert.equal(createHash('sha256').update(JSON.stringify(canonical(original))).digest('hex'),'ad0963cd3a00d3eea32bff6b6c3bb21eaf9585aedf582e369a5e8cc78c1e31c6')
 const data=parseComposition(JSON.stringify(original),new Map(items.map(t=>[t[1],t])))
 assert.deepEqual(data.units.map(u=>[u.id,u.source]),[['SEQ-03',undefined],['PM-01',0],['SEQ-03',undefined],['PM-01',2],['SEQ-03',undefined],['PM-01',4]])
 for(let j=0;j<3;j++){
  const seq=data.units[j*2],kit=data.units[j*2+1].state.params
  assert.equal(kit.count,8)
  assert.equal(seq.state.params.bpm,185)
  assert.equal(seq.state.bank.chain.length,16)
  assert.equal(seq.state.bank.bars,1)
  assert.equal(kit.samples.length,0)
  assert(restoreKits(kit).filter(Boolean).flat().every(v=>v.matter===100&&v.sample===null&&v.blend===0))
 }
 data.units[0].state.bank.chain[0]=7
 data.units[1].state.params.slots[0][0].vol=1
 assert.deepEqual(makeTriptychComposition(),original)
})

test('all three Triptych sequencers retain their exact 16-bar trigger counts',()=>{
 const data=makeTriptychComposition(),duration=16*4*60/185,events=[],banks=[]
 let now=0
 for(let j=0;j<3;j++){
  const {params,bank}=data.units[j*2].state
  const b=createPatterns(params,{pulse:e=>events.push({...e,kit:j,time:now+e.delay})},()=>{},()=>now,()=>true)
  b.restore(bank);b.rewind();banks.push(b)
 }
 const dt=1/240
 for(now=0;now<duration+dt;now+=dt)for(const b of banks)b.advance(now)
 const group=Array.from({length:3},()=>Array(8).fill(0))
 for(const e of events)if(e.time<duration-1e-5)group[e.kit][e.i]++
 assert.deepEqual(group,[[66,35,246,90,31,32,16,20],[27,21,32,8,8,17,4,8],[19,16,10,64,6,6,13,3]])
})
