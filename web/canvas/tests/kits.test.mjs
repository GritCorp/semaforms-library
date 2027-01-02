import test from 'node:test'
import assert from 'node:assert/strict'
import {factoryKit,encodeKit,decodeKit} from '../src/core/kits.js'
import {classicIds} from '../src/audio/classic-drums.js'
import {render,voice,modelIds,pack} from '../src/audio/pm-synthesis.js'
import {choke} from '../src/audio/percussion.js'

test('40 models, consistent A–I mapping, distinct editable factory voices',()=>{
 assert.equal(new Set(modelIds).size,40)
 const a=factoryKit('808'),b=factoryKit('909')
 assert.equal(a.length,16)
 assert.equal(b.length,16)
 assert.equal(classicIds.length,27)
 assert.deepEqual(a.slice(0,9).map(v=>v.id.slice(1)),b.slice(0,9).map(v=>v.id.slice(1)))
 assert.notDeepEqual(b[0],b[11])
 assert.equal(factoryKit('Matter 01')[0].id,'1A')
 const energy=x=>x.reduce((s,n)=>s+n*n,0)
 for(const id of classicIds){
  const v=voice(id),y=render(v)
  assert.ok(y.every(t=>Number.isFinite(t)&&Math.abs(t)<1),id)
  assert.ok(energy(y)>1&&Math.abs(y.at(-1))<.0001,id)
  assert.notDeepEqual(y,render({...v,matter:100}),id)
 }
 for(const prefix of ['8','9']){
  assert.ok(energy(render(voice(prefix+'OH')).slice(4800))>50*energy(render(voice(prefix+'CH')).slice(4800)))
 }
})

test('kick tail pitch and decay distinguish the two low resonators',()=>{
 const pitch=y=>{
  const z=[]
  for(let i=9600;i<33600;i++)if(y[i-1]<0&&y[i]>=0)z.push(i)
  return 48000*(z.length-1)/(z.at(-1)-z[0])
 }
 const a=render(voice('8BD')),b=render(voice('9BD'))
 assert.ok(Math.abs(pitch(a)-56)<.25)
 assert.ok(Math.abs(pitch(b)-51.5)<.3)
 const tail=x=>x.slice(19200).reduce((s,n)=>s+n*n,0)
 assert.ok(tail(a)>tail(b)*4)
})

test('hat choke follows scheduled time, gives closed priority and ignores muted voices',()=>{
 const hit=(id,when)=>({v:{id},when,audible:true,g:{gain:{setTargetAtTime(){}}},s:{stop(t){this.at=t}}})
 for(const [a,b] of [[hit('8OH',0),hit('8CH',0)],[hit('9CH',0),hit('9OH',0)],[hit('9CH',2),hit('8OH',1)]]){
  choke(a,b)
  assert.equal((a.v.id.endsWith('OH')?a:b).end,Math.max(a.when,b.when)+.013)
  assert.equal((a.v.id.endsWith('CH')?a:b).end,undefined)
 }
 const a=hit('8OH',0)
 choke(a,{...hit('8CH',.2),audible:false})
 choke(a,hit('8CP',.2))
 assert.equal(a.end,undefined)
 choke(a,hit('8CH',.2));choke(a,hit('8CH',.4))
 assert.equal(a.s.at,.2+.013)
})

test('portable kits preserve samples and every control, reject broken files',()=>{
 const vs=factoryKit('909'),sample={name:'field.wav',data:pack(new Float32Array(1500).fill(.25))}
 Object.assign(vs[0],{rev:40,blend:70,sample,pan:-12,tune:-4.3,mute:true,vol:41,attack:90,instability:32})
 Object.assign(vs[15],{sample,blend:100,solo:true,start:12,end:76})
 const data=JSON.parse(JSON.stringify(encodeKit('Field',vs,5)))
 assert.equal(data.samples.length,1)
 const restored=decodeKit(data)
 assert.deepEqual(restored,{name:'Field',count:5,voices:vs})
 assert.equal(restored.voices[0].sample,restored.voices[15].sample)
 assert.throws(()=>decodeKit({...data,version:2}))
 assert.throws(()=>decodeKit({...data,count:17}))
 assert.throws(()=>decodeKit({...data,samples:[]}))
 assert.throws(()=>decodeKit({...data,slots:[[{}]]}))
 data.slots[0][1].id='unknown'
 assert.throws(()=>decodeKit(data))
})

test('Release shapes all 40 voices at full gate while 110 ms preserves the reference',async()=>{
 const {createHash}=await import('node:crypto')
 const hash=createHash('sha256')
 const energy=y=>y.reduce((sum,n)=>sum+n*n,0)
 for(const id of modelIds){
  const v=voice(id),normal=render(v)
  hash.update(normal)
  const short=render({...v,release:5}),long=render({...v,release:1200})
  assert.ok(long.every(Number.isFinite),id)
  assert.ok(energy(short)<energy(normal),id+' short')
  assert.ok(energy(long)>energy(normal),id+' long')
 }
 assert.equal(hash.digest('hex'),'5b92734044edf60f03343d8bb1eff0b5f900ca116bf618f176aa4fddadaa2d1c')
})

test('808 rings near 56 Hz for seconds, ends cleanly, and keeps its range in portable kits',()=>{
 const kit=factoryKit('808'),v=kit[0]
 v.release=6000
 const copy=decodeKit(JSON.parse(JSON.stringify(encodeKit('Sub',kit,8))))
 assert.equal(copy.voices[0].release,6000)
 const y=render(copy.voices[0])
 assert.equal(y.length,48000*6)
 assert.equal(Math.abs(y.at(-1)),0)
 assert.ok(y.every(t=>Math.abs(t)<=.841))
 let z=[]
 for(let i=48000;i<48000*5;i++)if(y[i-1]<0&&y[i]>=0)z.push(i)
 assert.ok(Math.abs((z.length-1)*48000/(z.at(-1)-z[0])-56)<.01)
 const rms=(a,t)=>Math.sqrt(a.slice(t*48000,t*48000+4800).reduce((s,n)=>s+n*n,0)/4800)
 assert.ok(rms(y,4)>.5*rms(y,0))
 assert.ok(rms(y,5.9)<.025)
 assert.ok(rms(render({...v,release:1200}),1)>.25)
 assert.ok(rms(render({...v,release:30}),1)<.001)
})

test('extended 808 kicks choke only the same ring, including across kit snapshots',()=>{
 const hit=(i,when)=>({v:{id:'8BD'},i,when,bass:true,long:true,audible:true,g:{gain:{setTargetAtTime(){}}},s:{stop(t){this.at=t}}})
 const a=hit(0,0)
 choke(a,hit(1,.2))
 choke(a,{...hit(0,.3),audible:false})
 assert.equal(a.end,undefined)
 choke(a,hit(0,.4))
 assert.equal(a.s.at,.4+.013)
 const earlier=hit(1,.6)
 choke(hit(1,.7),earlier)
 assert.equal(earlier.end,.7+.013)
})

test('full-gate sample release keeps trim, stays finite and never loops the sample',()=>{
 const src=Float32Array.from({length:48000},(_,i)=>Math.sin(i*.05)*Math.exp(-i/9600))
 const v={...voice('8BD'),sample:{data:pack(src)},start:10,end:85,blend:100}
 const a=render({...v,release:20}),b=render({...v,release:6000})
 assert.equal(a.length,36000)
 assert.equal(b.length,a.length)
 assert.ok(b.every(n=>Number.isFinite(n)&&Math.abs(n)<1))
 assert.ok(b.slice(16000).some(n=>Math.abs(n)>.1))
 assert.ok(a.slice(16000).every(n=>Math.abs(n)<.001))
})
