import test from 'node:test'
import assert from 'node:assert/strict'
import { ringSettings, controlSignal, inputLevel } from '../src/core/performance.js'
const voice=()=>ringSettings({steps:4,hits:1,rotation:0})
const signal=(v,ms)=>controlSignal('SEQ-03',{bpm:60,voices:[v]},ms/1000)
test('independent outputs and legacy A routing',()=>{
 const voices=[voice(),voice(),voice()]
 voices[1].rotation=1
 voices[2].hits=0
 const host={ringLevels:voices.map((_,i)=>controlSignal('SEQ-03',{bpm:60,voices},.25,i))}
 assert.deepEqual(host.ringLevels,[0,1,0])
 const input={host}
 assert.equal(inputLevel({input}),0)
 assert.equal(inputLevel({input,inputRing:1}),1)
 assert.equal(inputLevel({input,inputRing:2}),0)
})
test('length belongs to the step, with retrigger and wrap',()=>{
 const v=voice()
 v.hits=2;v.lengths[0]=50;v.lengths[2]=300
 assert.deepEqual([0,125,499,500,999,1000,1125].map(t=>signal(v,t)),[1,0,0,1,1,1,0])
 v.rotation=1;v.lengths[3]=150
 assert.equal(signal(v,10),1)
})
test('ADSR releases from the current level including during attack',()=>{
 const v={...voice(),attack:100,decay:100,sustain:50,release:100}
 assert.deepEqual([0,50,100,150,200,250,300,350].map(t=>signal(v,t)),[0,.5,1,.75,.5,.5,.25,0])
 v.attack=250;v.lengths[0]=50
 assert.equal(signal(v,175),.25)
})

import { ringStep, setRingSpeed, resetRingPhase } from '../src/elements/signal-math.js'
import { advancePitch, ringPitch } from '../src/core/tuning.js'
test('changing B speed preserves phase and leaves A and C gates unchanged',()=>{
 const p={voices:[voice(),voice(),voice()],bpm:60}
 const positions=t=>p.voices.map((_,i)=>ringStep(p,t,i))
 setRingSpeed(p,.125,1,2)
 assert.deepEqual(positions(.125),[.5,.5,.5])
 assert.deepEqual(positions(.2),[.8,1.1,.8])
 assert.deepEqual(p.voices.map((_,i)=>controlSignal('SEQ-03',p,.2,i)),[1,0,1])
 setRingSpeed(p,.25,1,.5)
 assert.deepEqual(positions(.25),[1,1.5,1])
 resetRingPhase(p)
 assert.deepEqual(positions(0),[0,0,0])
 assert.deepEqual(positions(1),[4,2,4])
})
test('legacy sequencer settings initialize all voices, edited settings survive JSON',()=>{
 const legacy={speed:.15,ratio:'3:2',driftSpeed:.2,driftAmplitude:7}
 const voices=[0,1,2].map(()=>ringSettings({steps:16,hits:1,rotation:0},legacy))
 Object.assign(voices[1],{speed:2,ratio:'2:1',driftAmplitude:30,driftSpeed:1})
 const saved=JSON.parse(JSON.stringify(voices)).map(v=>ringSettings(v,legacy))
 assert.deepEqual(saved,voices)
 assert.deepEqual(saved.map(v=>v.speed),[.15,2,.15])
 assert.deepEqual(saved.map(v=>v.ratio),['3:2','2:1','3:2'])
 assert.deepEqual(saved.map(v=>v.driftSpeed),[.2,1,.2])
 assert.deepEqual(saved.map(v=>v.driftAmplitude),[7,30,7])
})
test('ring drift and transpose combine with destination pitch and clear on disconnect',()=>{
 const b={...voice(),ratio:'2:1',driftAmplitude:100,driftSpeed:1},clock={}
 const ratios=[1,ringPitch(b,clock,0),1]
 const dest={pitchRatio:1.5,inputPitch:()=>ratios[1]}
 advancePitch(dest,0)
 assert.equal(dest.driftedRatio,3)
 ratios[1]=ringPitch(b,clock,.25)
 advancePitch(dest,.25)
 assert.equal(dest.driftedRatio,3*2**(100/1200))
 assert.equal(ratios[0],1)
 assert.equal(ratios[2],1)
 dest.inputPitch=undefined
 advancePitch(dest,.5)
 assert.equal(dest.driftedRatio,1.5)
})
