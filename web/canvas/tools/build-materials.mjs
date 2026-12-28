/* Reproducible offline fit: accepts locally acquired CC0 source recordings. */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const {analyseAudio}=createRequire(import.meta.url)('./fit-spectral.cjs');
const dir=process.argv[2];if(!dir)throw Error('Usage: node tools/build-materials.mjs <source directory>');
const entries=[
 {id:'mechanism',title:'Mechanism · tape drive',file:'vhs.ogg',author:'lucaslima',source:'https://freesound.org/people/lucaslima/sounds/339521/',mirror:'skills/sound-effects/sfx/glitch/fs-339521-vhs-rewind-forward-and-eject.ogg',duration:3.8,offset:.12},
 {id:'air',title:'Air · room pressure',file:'air.ogg',author:'leonelmail',source:'https://freesound.org/people/leonelmail/sounds/329533/',mirror:'skills/sound-effects/sfx/ambience/fs-329533-room-tone-in-an-apartment-livi.ogg',duration:3.2,offset:3.5},
 {id:'friction',title:'Friction · moving air',file:'swipe.ogg',author:'Sadiquecat',source:'https://freesound.org/people/Sadiquecat/sounds/816262/',mirror:'skills/sound-effects/sfx/transition/fs-816262-broomstick-whoosh-3-quiet-okm1.ogg',duration:.36,offset:0},
 {id:'cello',title:'Cello · bowed vibrato',file:'cello.wav',author:'Versilian Studios (Sam Gossner)',source:'https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib',sourceFile:'Strings/Cello Section/susvib/susvib_G1_v3_1.wav',mirror:'https://github.com/lidge-ai/music2-gen/blob/aba897a63e87398edec59a54ad88c713ff611111/instruments/strings/samples/susvib_G1_v3_1.wav',sourceMidi:43,sourceNote:'G2',duration:2.55,offset:.06},
 {id:'trombone',title:'Trombone · tenor sustain',file:'trombone.wav',author:'Versilian Studios (Sam Gossner)',source:'https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e/Brass/Tenor%20Trombone/sus',sourceFile:'Brass/Tenor Trombone/sus/tenortbn_sus_A#1_v3_1.wav',mirror:'https://github.com/lidge-ai/music2-gen/blob/aba897a63e87398edec59a54ad88c713ff611111/instruments/brass/samples/tenortbn_sus_As1_v3_1.wav',sourceMidi:46,sourceNote:'B♭2',duration:2.15,offset:.06}
];
const materials={};
for(const entry of entries){
 const path=dir+'/'+entry.file;
 const hash=createHash('sha256').update(execFileSync('cat',[path])).digest('hex');
 const bytes=execFileSync('ffmpeg',['-v','error','-ss',String(entry.offset),'-i',path,'-t',String(entry.duration),'-ac','1','-ar','44100','-f','f32le','pipe:1'],{maxBuffer:10e6});
 const left=Float32Array.from({length:bytes.length/4},(_,i)=>bytes.readFloatLE(i*4));
 let sq=0,peak=0;for(const x of left){sq+=x*x;peak=Math.max(peak,Math.abs(x))}
 const g=Math.min(.87/peak,.115/Math.sqrt(sq/left.length));for(let i=0;i<left.length;i++)left[i]*=g;
 const model=analyseAudio({left,sampleRate:44100,name:entry.title});
 // The SFZ mapping identifies the isolated note. The strongest component of
 // brass may be a high harmonic: estimate the measured fundamental from
 // integer-harmonic observations close to the mapped note instead of treating
 // that strong overtone as a separate fundamental. Preserve all partials.
 if(entry.sourceMidi!==undefined){
  const nominalHz=440*2**((entry.sourceMidi-69)/12);
  const candidates=model.voices.map(v=>v.measuredHz/Math.max(1,Math.round(v.measuredHz/nominalHz))).filter(f=>Math.abs(1200*Math.log2(f/nominalHz))<35).sort((a,b)=>a-b);
  if(!candidates.length)throw Error('No measured partial consistent with '+entry.sourceNote);
  const measuredHz=candidates[Math.floor(candidates.length/2)];
  model.rootMidi=entry.sourceMidi;
  model.voices=[{name:entry.sourceNote,nominalHz,measuredHz}];
 }

 materials[entry.id]={...entry,license:'CC0-1.0',sha256:hash,normalizationGain:g,model};
 console.log(entry.id,model.source.duration,model.tracks.length,JSON.stringify(model).length);
}
writeFileSync(new URL('../src/audio/spectral-materials.js',import.meta.url),'/* Compact fits of CC0 field/foley and isolated instrument recordings; no PCM. See SPECTRAL-MATTER.md. */\nconst spectralMaterials='+JSON.stringify(materials)+';\nexport { spectralMaterials };\n');
