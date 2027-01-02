import { factoryKit } from './kits.js';
import { makeTriptychComposition } from './triptych.js';

// Sergio's 74 BPM edit of the first Triptych pair. Keep the eight authored
// patterns and untouched kit slots. Every load gets independent voices.
function makeOlive(){
 const patch=makeTriptychComposition()
 const [seq,pm]=patch.units
 patch.units=[seq,pm]
 Object.assign(seq,{x:221.16905439170696,y:-181.46933463499715})
 Object.assign(seq.state,{yaw:-152.22133595852927,pitch:-34.58694547331847})
 seq.state.params.bpm=74
 seq.state.bank.mode='Manual'
 Object.assign(pm,{x:218.5708475523882,y:243.67084891940323,ratio:'7:10',driftSpeed:.24,driftAmplitude:17.9,
  delay:{time:705,feedback:62,width:90,warmth:70,lowCut:160,mix:56},
  ensemble:{voices:10,detune:48,delay:84,grain:230,dynamics:17,movement:61,speed:.48,mix:100},fxTab:'density'})
 Object.assign(pm.state,{yaw:146.4031250000001,pitch:26.67871093750003,zoom:.9268162065593831})
 const p=pm.state.params
 p.selected=1
 p.kitNames=Array(16).fill('')
 for(const [i,name] of [[0,'808'],[1,'909'],[3,'Matter 01']]){
  p.kitNames[i]=name
  p.slots[i]=factoryKit(name)
 }
 Object.assign(p.slots[0][0],{decay:655,release:6000,gate:96})
 Object.assign(p.slots[0][1],{tune:-12.9,impact:83,sat:53,instability:75,vol:99})
 return patch
}
export { makeOlive };
