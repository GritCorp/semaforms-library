import {test} from 'node:test'
import assert from 'node:assert/strict'
import {masterGains,masterSettings,createMaster} from '../src/audio/master.js'
import {serializeComposition,parseComposition} from '../src/core/composition.js'

test('old and new compositions recall master settings safely',()=>{
 const old={version:1,units:[],x:0,y:0,z:1}
 assert.deepEqual(masterSettings(old.master),{volume:80,drive:0})
 const master={volume:38,drive:65}
 assert.deepEqual(parseComposition(serializeComposition({...old,master}),new Map()).master,master)
 assert.deepEqual(masterSettings({volume:-50,drive:105}),{volume:0,drive:100})
 assert.deepEqual(masterSettings({volume:null,drive:Infinity}),masterSettings())
})
test('master has unity dry path at zero Drive, original output gain and compensated saturation',()=>{
 const g=masterGains(masterSettings())
 assert.equal(g.dry,1);assert.equal(g.wet,0);assert.equal(g.volume,.7);assert.equal(g.trim,1)
 const full=masterGains({volume:100,drive:100})
 assert.ok(Math.abs(20*Math.log10(full.volume*full.trim/(.7/.8**2))-18)<1e-8)
 assert.equal(full.boost,320)
 const half=masterGains({volume:80,drive:50})
 assert.ok(half.boost>30&&half.dry<.15)
 for(let drive=0;drive<=100;drive++){
  const {dry,wet,boost,volume}=masterGains({volume:0,drive})
  assert.equal(volume,0)
  assert.ok(Math.abs(.18*dry+wet*Math.tanh(.18*boost)-.18)<1e-8)
 }
})
test('speaker and capture share the same post-volume compressor',()=>{
 const nodes=[]
 const node=()=>{const n={outputs:[],connect(target){this.outputs.push(target)}};nodes.push(n);return n}
 const ctx={destination:{},currentTime:3,createGain:()=>Object.assign(node(),{gain:{setTargetAtTime(...args){this.change=args}}}),
  createWaveShaper:node,createDynamicsCompressor:()=>Object.assign(node(),{threshold:{},ratio:{}})}
 const graph=createMaster(ctx,masterSettings())
 const [dry,drive]=graph.input.outputs,volume=dry.outputs[0]
 assert.equal(drive.outputs[0].outputs[0].outputs[0],volume)
 const trim=volume.outputs[0],lim=trim.outputs[0]
 assert.equal(lim,ctx.peakLimiter)
 assert.equal(lim.outputs[0],ctx.captureBus)
 assert.ok(ctx.captureBus.curve.every(v=>Number.isFinite(v)&&Math.abs(v)<.95))
 assert.equal(ctx.captureBus.outputs[0],ctx.destination)
 graph.apply({volume:0,drive:100})
 assert.deepEqual(volume.gain.change,[0,3,.012])
 assert.equal(dry.gain.change[0],0)
})

test('stereo meter isolates each channel, averages levels and holds then releases peaks',async()=>{
 const {stereoMeter}=await import('../src/audio/master.js')
 const channels=[.5,.125]
 let next=0,connected=false
 const ctx={sampleRate:48000,createChannelSplitter:n=>{assert.equal(n,2);return {connect(a,i){a.channel=i}}},
  createAnalyser:()=>({getFloatTimeDomainData(a){a.fill(channels[this.channel])}})}
 const read=stereoMeter(ctx,{connect(){connected=true}})
 assert(connected)
 for(;next<330;next+=33)read(next)
 const [left,right]=read(next)
 assert.ok(Math.abs(left.level-.5)<.004&&Math.abs(right.level-.125)<.001)
 assert.equal(left.peak,.5);assert.equal(right.peak,.125)
 channels.fill(0)
 read(next+400);assert.equal(left.peak,.5)
 read(next+1000);assert.ok(left.peak<.2&&left.level<.004)
})
