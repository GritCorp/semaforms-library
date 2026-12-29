import test from 'node:test'
import assert from 'node:assert/strict'
import {delaySettings,delayTime,attachDelay,delayModes,delayPresets} from '../src/audio/delay.js'
import {record} from '../src/core/composition.js'
test('delay starts bypassed, supports every mode and validates composition data',()=>{
 assert.equal(delaySettings().enabled,false)
 assert.deepEqual(Object.values(delayPresets).map(p=>delaySettings(p).mode),delayModes)
 const p=delaySettings({mode:'Bad',time:0,feedback:110,mix:Infinity,division:'unknown',rate:-1})
 assert.deepEqual([p.mode,p.time,p.feedback,p.mix,p.division,p.rate],['Stereo',10,92,23,'1/8',.1])
})
test('sync follows effective ring BPM, local tempo, triplets, dotted notes and the delay limit',()=>{
 const p=delaySettings({sync:true,bpm:100})
 assert.equal(delayTime(p,20),1500)
 assert.equal(delayTime(p),300)
 assert.equal(delayTime({...p,division:'1/8 T'},120),60000/3/120)
 assert.equal(delayTime({...p,division:'1/4 D'},120),750)
 assert.equal(delayTime({...p,division:'1 bar'},4),8000)
 assert.equal(delayTime({...p,sync:false},20),375)
})
test('delay parameters and active tab persist independently of Density',()=>{
 const u={fxTab:'delay',delay:delaySettings({mode:'Tape',enabled:true}),ensemble:{enabled:false},api:{state:()=>({})}}
 const copy=record(u)
 assert.equal(copy.fxTab,'delay')
 assert.deepEqual(delaySettings(JSON.parse(JSON.stringify(copy.delay))),u.delay)
 copy.delay.enabled=false
 assert.ok(u.delay.enabled)
 assert.equal(u.ensemble.enabled,false)
})
test('bypass and zero mix skip delay allocation',()=>{
 const host={delay:delaySettings()}
 const fx=attachDelay({},null,null,host)
 fx.update();host.delay.enabled=true;host.delay.mix=0;fx.update();fx.stop()
})
