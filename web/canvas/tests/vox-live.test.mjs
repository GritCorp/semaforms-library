import test from 'node:test'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'

test('Mac path with simulated audio devices · prefetch, hold, replay, tempo, interruption',async()=>{
 const started=[],submitted=[],lights=[]
 const param=()=>({value:0,setTargetAtTime(v){this.value=v}})
 const node=()=>({gain:param(),pan:param(),threshold:param(),ratio:param(),playbackRate:param(),delayTime:param(),connect(){},disconnect(){},getFloatTimeDomainData(){},start(){started.push(this)},stop(){this.stopped=true}})
 class Sim{
  sampleRate=24000;currentTime=0
  createGain=node;createWaveShaper=node;createDynamicsCompressor=node;createDelay=node;createAnalyser=node;createStereoPanner=node;createConvolver=node;createBufferSource=node
  createBuffer(n,size,sampleRate){let channels=Array.from({length:n},()=>new Float32Array(size));return {sampleRate,getChannelData:j=>channels[j]}}
  async decodeAudioData(){return this.createBuffer(1,2400,24000)}
 }
 const voices=['A','B'].map(id=>({id,name:id==='A'?'Estelle':'Stuart Bell'}))
 Object.assign(globalThis,{window:{AudioContext:Sim},document:{documentElement:{hasAttribute:()=>true}},location:{hostname:'127.0.0.1'},requestAnimationFrame:()=>{},
  fetch:async(path,o)=>{
   const data=JSON.parse(o.body)
   if(path==='/light')lights.push(data.value)
   if(path==='/speech')submitted.push(data)
   return {ok:true,json:async()=>({present:true,micro:false,name:'Pocket TTS',ban:'dieu*',voices}),arrayBuffer:async()=>new ArrayBuffer(16)}
  }})
 const {mountPresque}=await import('../src/elements/presque.js')
 const host={ensemble:{},delay:{},shadowRoot:{getElementById:()=>({})}}
 mountPresque(host,new URLSearchParams())
 const a=host.instrument
 try{
  await wait(5)
  a.change('gap',0);a.change('rest',0);a.sound(true);a.play(true)
  await wait(15)
  assert.equal(submitted.length,2);assert.equal(started.length,1)
  assert.notEqual(submitted[0].voice,submitted[1].voice)
  a.change('wet',55);a.change('pitch'+submitted[1].voice,12)
  started[0].onended();await wait(30)
  assert.equal(started.length,2);assert.equal(started[1].playbackRate.value,2)
  assert.equal(submitted.length,3)
  a.jump('hold');a.sound(true);a.play(true);await wait(10)
  assert(started[1].stopped);assert.equal(started.length,2)
  a.jump('hold');await wait(15)
  assert.equal(started.length,3)
  a.jump('replay');await wait(10);assert.equal(started.length,4)
  assert.equal(started[3].playbackRate.value,2)
  a.change('ban','la\nle\nl\nma\nmon')
  await wait(20)
  assert(started[3].stopped);assert.equal(started.length,4)
  assert(lights.includes(0)&&lights.includes(1))
 }finally{a.stop()}
})
