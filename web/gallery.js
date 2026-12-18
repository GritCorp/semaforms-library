import {study} from './studies.js?v=5';
import {elements} from './elements.js';
import {collection as db,createSignature,drawRings} from './collection.js?v=5';
const $=id=>document.getElementById(id);
function el(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
function button(parent,text,action,pressed){
 const b=el(parent,'button',text);b.onclick=action;
 if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);
 return b
}
function download(name,data){
 const a=document.createElement('a');a.download=name;
 a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const labels={paper:'Background',ink:'Text & symbols',mid:'Secondary text',hair:'Dividers',soft:'Grid & gaps',blue:'Active controls',red:'Highlight',shade:'Dialog shade'};
const keys=Object.keys(labels);
function uiColour(value){
 const hex=value.toUpperCase();
 return /^#F{6}$/.test(hex)?'#F5F5F7':hex
}
function restoredColour(key,value){
 // Upgrade the original Paper ground without changing other off-white roles.
 return key==='paper'&&value.toUpperCase()==='#F6F6F2'?'#F5F5F7':uiColour(value)
}
const defaults={
 Paper:{paper:'#F5F5F7',ink:'#171816',mid:'#696B68',hair:'#C5C6C1',soft:'#E6E7E2',blue:'#193AFF',red:'#FE14AE',shade:'#000000'},
 Night:{paper:'#101110',ink:'#EEEFE9',mid:'#ABAEA7',hair:'#41433F',soft:'#252725',blue:'#D2FA22',red:'#FE14AE',shade:'#000000'}
};
const themeKey='semaforms.themes.v1',paletteKey='semaforms.palette.v1';
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,data){
 try{localStorage.setItem(key,JSON.stringify(data));return true}
 catch{$('message').textContent='Storage unavailable. Export JSON to keep your colours.';return false}
}
const valid=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
const complete=p=>keys.every(k=>valid(p?.[k]));
const restore=p=>Object.fromEntries(keys.map(k=>[k,restoredColour(k,p[k])]));
const same=(a,b)=>keys.every(k=>a[k].toUpperCase()===b[k].toUpperCase());
const presetsKey='semaforms.gallery.appearance.v1';
const savedLook=read(presetsKey);
const requested=new URLSearchParams(location.search).get('theme');
let mode=Object.hasOwn(defaults,requested)?requested:savedLook?.mode==='Night'?'Night':'Paper';
function palette(name,mode,values){
 const [paper,ink,mid,hair,soft,blue,red]=values.split(' ').map(v=>'#'+v);
 return {name,mode,colours:{paper,ink,mid,hair,soft,blue,red,shade:'#000000'}}
}
const looks=[
 {name:'Paper 01',mode:'Paper',colours:defaults.Paper},
 palette('Vermilion','Paper','F7F1E5 231F1A 746459 CCC3B3 EBE3D5 C32B09 164DD2'),
 palette('Sage','Paper','E3EFE3 112D27 47685A ADC4AF D1E4D5 006456 E3410E'),
 palette('Ice','Paper','E1EFFF 14234E 51688B A8BFDF CFDFF6 4236C4 CE1868'),
 palette('Rose','Paper','FCE4EC 381228 805365 D4ADBF F3D2DE B00058 004BA5'),
 {name:'Night 01',mode:'Night',colours:defaults.Night},
 palette('Ultramarine','Night','101A4E EBF3FC A1B2DB 394981 202E66 54E2FD FF764F'),
 palette('Ember','Night','241714 F9EAD7 CBB4A4 614338 392722 FF853F E4ED54'),
 palette('Orchid','Night','210F31 FAEFFA CFA7DC 553466 341B46 EC80FF 5BF1BA'),
 palette('Phosphor','Night','071D1C D9F7DE 94C1AF 31554B 163530 52F6AA FFC44B')
];
looks.forEach(p=>{
 const b=button($('swatches'),'',()=>{mode=p.mode;recall(p.colours)},false);
 b.title=p.name;b.setAttribute('aria-label',p.name);
 for(const key of ['paper','ink','blue','red'])el(b,'span').style.background=p.colours[key]
});
const drafts=structuredClone(defaults);
for(const m of Object.keys(defaults)){
 const saved=read(paletteKey)?.[m];if(complete(saved))drafts[m]=restore(saved)
}
if(savedLook?.mode===mode&&complete(savedLook.colours))drafts[mode]=restore(savedLook.colours);
let colours=drafts[mode],presets=[],tab='studies',wall='All',draws=[];
function custom(){
 const list=read(themeKey);
 return Array.isArray(list)?list.filter(x=>x&&Object.hasOwn(defaults,x.mode)&&typeof x.name==='string'&&complete(x.colours)).map(x=>({...x,colours:restore(x.colours)})):[]
}
function recolour(){
 for(const k of keys)document.body.style.setProperty('--'+k,colours[k]);
 $('preset').value=String(presets.findIndex(p=>same(colours,p.colours)));
 Array.from($('swatches').children).forEach((b,i)=>b.setAttribute('aria-pressed',same(looks[i].colours,colours)));
 write(presetsKey,{mode,colours});
 draws.forEach(d=>d(0))
}
function editor(){
 colours=drafts[mode];
 document.querySelectorAll('.links a').forEach(a=>{const url=new URL(a.href);url.searchParams.set('theme',mode);a.href=url.href});
 presets=looks.filter(p=>p.mode===mode);
 const raw=read('semaforms.paperSnapshot.v1'),snapshot=complete(raw)?restore(raw):null;
 if(mode==='Paper'&&complete(snapshot)&&!same(snapshot,defaults.Paper))presets.push({name:'My Paper',colours:snapshot});
 presets.push(...custom().filter(p=>p.mode===mode));
 $('preset').replaceChildren(new Option('Custom','-1'));$('preset').firstChild.disabled=true;
 presets.forEach((p,i)=>$('preset').add(new Option(p.name,i)));
 $('roles').replaceChildren();
 for(const k of keys){
  const box=el($('roles'),'div');const title=el(box,'label',labels[k]);
  const pick=el(title,'input');pick.type='color';pick.value=colours[k];
  const hex=el(box,'input');hex.value=colours[k];hex.maxLength=7;hex.setAttribute('aria-label',labels[k]+' hex');
  pick.oninput=()=>{pick.value=hex.value=colours[k]=uiColour(pick.value);recolour()};
  hex.oninput=()=>{const v=hex.value.replace(/^#?/,'#');if(valid(v)){pick.value=colours[k]=uiColour(v);if(colours[k]!==v.toUpperCase())hex.value=colours[k];recolour()}};
  hex.onchange=()=>hex.value=colours[k]
 }
 recolour()
}
function recall(p){drafts[mode]={...p};editor()}
$('preset').onchange=()=>recall(presets[$('preset').value].colours);
$('reset').onclick=()=>recall(defaults[mode]);
$('save').onclick=()=>{
 const name=$('name').value.trim(),list=custom();
 if(!name||presets.some(p=>p.name.toLowerCase()===name.toLowerCase())){
  $('message').textContent='Give the preset a new name.';$('name').focus();return
 }
 if(write(themeKey,[...list,{name,mode,colours}])){
  $('message').textContent=name+' saved in this browser. Choose it in the synth demo → Settings → '+mode+'.';
  $('name').value='';editor()
 }
};
$('apply').onclick=()=>{
 const stored=read(paletteKey);
 if(write(paletteKey,{...defaults,...stored,[mode]:colours}))$('message').textContent=mode+' applied. Open the synth demo to use these colours.'
};
$('json').onclick=()=>download('Semaforms-'+mode+'.json',JSON.stringify({mode,colours},null,2));
$('palette').onclick=()=>download('SemaformsPalette.h',[
 "/* SPDX-License-Identifier: BSD-2-Clause\nBSD 2-Clause License\n\nCopyright (c) 2026, Gritcorp\nAll rights reserved.\n\nRedistribution and use in source and binary forms, with or without\nmodification, are permitted provided that the following conditions are met:\n\n1. Redistributions of source code must retain the above copyright notice,\n   this list of conditions and the following disclaimer.\n\n2. Redistributions in binary form must reproduce the above copyright notice,\n   this list of conditions and the following disclaimer in the documentation\n   and/or other materials provided with the distribution.\n\nTHIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS \"AS IS\"\nAND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE\nIMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE\nARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE\nLIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL\nDAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR\nSERVICES, LOSS OF USE, DATA, OR PROFITS, OR BUSINESS INTERRUPTION) HOWEVER\nCAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,\nOR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE\nOF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.\n*/\n",'#pragma once','#include <juce_graphics/juce_graphics.h>','// C++17 source preview','namespace semaforms::palette {',
 ...keys.map(k=>'    inline const juce::Colour '+k+' { 0xff'+colours[k].slice(1)+'u };'),'}',''
].join('\n'));
function themes(show){
 $('editor').hidden=!show;$('theme').setAttribute('aria-expanded',show);
 if(show)window.scrollTo(0,0)
}
$('theme').onclick=()=>themes($('editor').hidden);
$('close').onclick=()=>themes(false);
// Compact studies isolate a gesture. The instrument link opens the complete control.
function preview(parent,item){
 const k=item.key;
 if(db.glyphs[k]){
  const glyph=button(parent,'',()=>glyph.setAttribute('aria-pressed',glyph.getAttribute('aria-pressed')!=='true'),false);
  glyph.className='glyph';glyph.innerHTML=db.glyphs[k];glyph.setAttribute('aria-label','Toggle '+item.name);
  el(parent,'div','Click to toggle','adjust');return
 }
 const canvas=el(parent,'canvas'),c=canvas.getContext('2d');
 canvas.width=560;canvas.height=300;c.scale(2,2);
 const ln=el(parent,'label','','line adjust');
 const label=el(ln,'span'),range=el(ln,'input'),out=el(ln,'output');
 range.type='range';range.min=0;range.max=100;range.value=63;
 let t=0,yPos=53;
 const sig=createSignature();
 function paint(dt){
  t+=dt;
  const n=+range.value,f=n/100,{ink,blue,mid,hair,soft,red,paper}=colours;
  out.value=n;
  c.clearRect(0,0,280,150);c.save();c.font='13px monospace';c.textAlign='center';c.textBaseline='middle';
  function rect(x,y,w,h,col=ink){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function dot(x,y,r,col=ink){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
  function line(points,col=ink,w=1.5){
   c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  function text(s,x,y,col=ink){c.fillStyle=col;c.fillText(s,x,y)}
  const many=(size,fn)=>Array.from({length:size},(_,i)=>fn(i));
  const wave=(fn,col,w)=>line(many(249,i=>[16+i,fn(i)]),col,w);
  const grid=()=>{many(17,i=>rect(16+i*15.5,15,1,120,soft));many(5,i=>rect(16,15+30*i,249,1,soft))};
  const choices=(arr)=>{
   const width=248/arr.length,sel=Math.round(f*(arr.length-1));
   arr.forEach((s,i)=>{rect(16+i*width,52,width-3,46,i===sel?blue:soft);text(s,14+(i+.5)*width,75,i===sel?paper:ink)});
   out.value=sel+1
  };
  switch(k){
   case 'signature':case 'interference':{
    label.textContent=k==='signature'?'Matter':'Interference';
    const p=k==='signature'?[15,39,44,n,0,23,11,67]:[0,0,0,0,n,0,0,0];
    sig.advance(p,dt);sig.draw(c,280,150,p,{large:false,ink,mid,blue,highlight:red,focus:k==='signature'?3:4});break
   }
   case 'layer-strip':
    label.textContent='Layer';out.value=1+Math.round(f*5);
    many(6,i=>{c.save();c.translate(2+i*46,48);sig.draw(c,46,46,[0,i*12,i*9,i*15,0,0,0,0],{large:false,ink,blue,mid,active:i+1===+out.value});c.restore();text(i+1,25+i*46,112,i+1===+out.value?blue:ink)});
    rect(6+(out.value-1)*46,126,37,3,blue);break;
   case 'persistence':case 'audition':
    label.textContent=k==='persistence'?'Persistence':'Frequency';grid();
    many(k==='persistence'?1+Math.round(15*f):1,i=>wave(x=>75+Math.sin(x*(k==='audition'?.02+f*.23:.055)+i*.14+t*2)*Math.cos(.013*x+i*.04)*54,i===0?blue:i<5?mid:hair,i===0?2:1));break;
   case 'spectral-ridge':
    label.textContent='Peak';many(18,i=>wave(x=>48+i*4.9-(30+9*Math.sin(i*.35))*Math.exp(-(((x-25-f*195+8*Math.sin(i*.42))/21)**2))-7*Math.sin(x*.13+i*.2)-4*Math.cos(x*.37+i*.7),i===17?blue:i<7?hair:ink,1));break;
   case 'level-rings':
    label.textContent='Master';drawRings(c,280,150,[.74,.45,.8,.67,.91,.35,f],[false,true,false,false,true,false],colours,6);break;
   case 'pulse-ring':case 'rhythm-settings':{
    const count=Math.round(29*f);label.textContent=k==='pulse-ring'?'Pulses':'Rotation';out.value=count;
    many(29,i=>{const a=i*Math.PI*2/29,r=59,j=k==='pulse-ring'?i:i+29-count;
     const on=j*(k==='pulse-ring'?count:14)%29<(k==='pulse-ring'?count:14);
     dot(140+r*Math.sin(a),75-r*Math.cos(a),on?5:2,i===0?red:on?blue:hair)});
    text((k==='pulse-ring'?count:14)+' / 29',140,75);break
   }
   case 'xy-cross':{
    label.textContent='X';grid();const x=16+248*f;rect(x,15,1,120,blue);rect(16,yPos,248,1,blue);dot(x,yPos,5,red);break
   }
   case 'envelope':{
    label.textContent='Attack';const pts=[[12,130],[22+100*f,20],[156,80],[214,80],[268,130]];
    line(pts,ink,2);pts.slice(1,-1).forEach(([x,y],i)=>rect(x-4,y-4,8,8,i?blue:red));break
   }
   case 'lower':
    label.textContent='Attack';line([[13,101],[20+40*f,44],[75,68],[95,68],[113,101]],blue,2);
    many(3,i=>{rect(126+13*i,47,1,55,mid);rect(122+13*i,60+13*i,9,4,ink)});
    many(4,i=>rect(173+i*24,64,19,19,i===2?blue:hair));break;
   case 'gain-strip':case 'sound-parameters':case 'generator-lanes':case 'tuning':{
    label.textContent=({'gain-strip':'Gain','sound-parameters':'Matter','generator-lanes':'Notes',tuning:'Fine',lower:'Trim'})[k];
    const count=k==='tuning'?3:k==='gain-strip'?7:k==='generator-lanes'?6:8;
    const w=246/count,index=k==='sound-parameters'?3:2;
    many(count,i=>{const x=17+i*w,h=(i===index?f:.5+.33*Math.sin(i*3.8))*105;
     rect(x,18,w-7,105,soft);rect(x,123-h,w-7,h,i===index?blue:hair);rect(x-2,122-h,w-3,2,i===index?red:ink);
     text(k==='tuning'?['Drift','Overtone','Fine'][i]:i===6&&count===7?'M':i+1,x+w/2-3,138)});break
   }
   case 'rhythm-bands':case 'rhythm-rows':
    label.textContent=k==='rhythm-bands'?'Density':'Route';
    many(3,i=>{text(k==='rhythm-bands'?'ABC'[i]:i+1,12,39+i*36);
     many(16,j=>rect(30+j*15,28+36*i,12,22,(j*(5+i*2))%16<(k==='rhythm-bands'?f*16:5)?(i===Math.round(f*2)?blue:ink):soft))});break;
   case 'lane-score':case 'heads':case 'lane-motion':case 'graphic-score':case 'generation':
    grid();label.textContent=({heads:'Position','lane-score':'Length','lane-motion':'Offset','graphic-score':'Pitch',generation:'Density'})[k];
    many(k==='generation'?Math.round(n/5):12,i=>{
     const x=18+(i*20+(k==='lane-motion'?f*235:0))%223,y=74+Math.round(3*Math.sin(i*.84))*12;
     if(k==='graphic-score')dot(x,y+40*(.5-f),i%3+3,i%4?ink:blue);
     else rect(x,y,Math.min(264-x,k==='lane-score'?4+f*35:i%3===0?29:12),7,i%4?ink:blue)
    });
    if(k==='heads')many(3,i=>rect(16+(i*69+247*f)%248,15,2,120,[red,blue,ink][i]));break;
   case 'generator-shapes':
    label.textContent='Dispersion';many(32,i=>dot(18+7.8*i,75+f*Math.sin(i*23.4)*58,i%3+2,i%5?ink:blue));break;
   case 'palettes':case 'theme-editor':case 'highlight':
    label.textContent='Colour role';out.value=1+Math.round(f*7);
    keys.forEach((key,i)=>{rect(16+31*i,24,31,87,hair);rect(17+31*i,25,29,85,colours[key]);if(i+1===+out.value)rect(16+31*i,114,31,3,blue)});
    text(labels[keys[out.value-1]],140,133);break;
   default:{
    const options={'lane-setup':['1/4','1/8','1/16','1/32'],'voice-kind':['Grain cloud','Spectral blur'],switches:['Off','Latch','Loop'],harmony:['Major','Minor','Chromatic'],'lane-commands':['Copy','Undo','Redo'],'generator-actions':['Keep','Make','Answer'],'mix-commands':['Hear','Undo','Restore'],'rhythm-commands':['Clear','Undo','Redo']};
    label.textContent='Selection';choices(options[k])
   }
  }
  c.restore()
 }
 canvas.style.touchAction='pan-y';canvas.style.cursor='ew-resize';
 function move(e){
  const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/280,r.height/150);range.value=((e.clientX-r.left-r.width/2)/scale+124)/2.48;
  yPos=Math.max(15,Math.min(135,(e.clientY-r.top-r.height/2)/scale+75));paint(0)
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e)};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(e)};
 range.oninput=()=>paint(0);paint(0);draws.push(paint);
 if(['persistence','interference','signature','audition'].includes(k)){motions.set(canvas,paint);observer.observe(canvas)}
}
const motions=new Map(),visible=new Set();
const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target)));
let last=0;
function animate(now){
 if(now-last>32){
  visible.forEach(canvas=>motions.get(canvas)?.(Math.min(.06,(now-last)/1000)));last=now
 }
 requestAnimationFrame(animate)
}
const release=name=>{location.href='https://github.com/GritCorp/semaforms-library/releases/download/v0.1.0/'+name+'.zip'};
const sourceDownload=id=>release('study-'+id);
function labLink(links,key){
 const item=db.items.find(r=>r.key===key),a=el(links,'a','Synth demo ↗');
 a.target='_blank';a.rel='noopener';a.href='https://origemdaluz.dns-systems.net/semaforms/lab.html?view='+item.view+'&theme='+mode+'&part='+item.part
}
function card(parent,item){
 const article=el(parent,'article');
 el(article,'small',item.key+'  /  R04.1');
 el(article,'h3',item.name);
 preview(article,item);
 el(article,'p',item.action);
 const links=el(article,'div','','line links');
 if(db.glyphs[item.key]){
  button(links,'↓ SVG zip',()=>release('svg-'+item.key));

 }
 button(links,'↓ JUCE zip',()=>sourceDownload(item.key)).title='JUCE preview · '+item.key;
 if(item.view==='themes')button(links,'Edit theme',()=>themes(true));
 if(item.view!=='standalone'){
  const a=el(links,'a','Synth demo ↗');a.target='_blank';a.rel='noopener';
  a.setAttribute('aria-label','Open '+item.name+' in the synth demo');
  const targets={mixer:'mixView',sequencer:'seqView',generator:'genView',rhythm:'rhythmView',highlight:'colourList'};
  a.href='https://origemdaluz.dns-systems.net/semaforms/lab.html?view='+item.view+'&theme='+mode+'&part='+(item.part||targets[item.key]||'signature')
 }else el(links,'small','Gallery only')
}
function select(next,family='All'){
 tab=next;wall=family;$('search').value='';render();window.scrollTo(0,0)
}
function render(){
 observer.disconnect();motions.clear();visible.clear();draws=[];
 const q=$('search').value.toLowerCase().trim(),native=tab==='native';
 for(const id of ['studies','native'])$(id).setAttribute('aria-pressed',id===tab);
 const grid=$('grid');grid.replaceChildren();$('walls').replaceChildren();
 const matches=family=>{
  const start=db.walls.indexOf(family)*15;
  const originals=db.studies.slice(start,start+15).map(([id,name])=>({id,name,terms:elements[id].label}));
  const additions=db.items.filter(r=>r.wall===family).map(item=>({id:item.key,name:item.name,terms:[item.ids,item.view,item.action].join(' '),item}));
  return [...originals,...additions].filter(r=>[family,r.id,r.name,r.terms].join(' ').toLowerCase().includes(q))
 };
 if(native){$('walls').hidden=true;$('search').hidden=true}else{$('walls').hidden=false;$('search').hidden=false}
 const total=db.walls.reduce((n,w)=>n+matches(w).length,0);
 if(!native)for(const family of ['All',...db.walls]){
  const count=family==='All'?total:matches(family).length;

  const b=button($('walls'),family,()=>{wall=family;render()},family===wall);
  el(b,'sup',count)
 }
 if(native){
  el(grid,'h2','JUCE source','heading');
  el(grid,'p','144 interactive visual components in one C++17 header. Add SemaformsElements.h to a JUCE project linked to juce_gui_basics. Choose the ID shown on any card. Some studies use example data. Supply host behaviour through onChange.');
  el(grid,'code','semaforms::Element pad { "CTL-01" };');
  el(grid,'p','Shared geometry tested in C++. JUCE integration and host builds are unverified.');
  button(grid,'↓ JUCE · all 144',()=>release('Semaforms-JUCE')).className='accent';
  button(grid,'↓ Glyph button',()=>release('Semaforms-GlyphButton'));
  button(grid,'↓ SemaformsPalette.h',()=>$('palette').click())
  const families=el(grid,'div','','line heading');
  for(const name of db.walls)button(families,'↓ '+name,()=>release('family-'+name));
  el(grid,'h2','Element IDs','heading');
  const index=el(grid,'div','','tiles');
  for(const {id,name} of db.walls.flatMap(matches)){
   const row=el(index,'div','','study');el(row,'span',id+'  ');row.append(name)
  }
  return
 }
 el(grid,'p','Drag a graphic or use its controls. Signals and meters use simulated data. Download one study per card or choose JUCE above for families and the full collection.');
 let found=0;
 for(const [i,family] of db.walls.entries()){
  const items=matches(family);if(!items.length||wall!=='All'&&wall!==family)continue;
  found++;
  const head=el(grid,'div','','line heading');el(head,'span','0'+(i+1));el(head,'h2',family);el(head,'div','','grow');
  const tiles=el(grid,'div','','tiles');
  for(const {id,item} of items){
   if(item)card(tiles,item);
   else study(tiles,id,{palette:()=>colours,draws,download:sourceDownload,labLink})
  }
 }
 if(!found){el(grid,'p','No matches in this selection.');button(grid,'Show all',()=>select(tab))}
}
$('studies').textContent='Studies '+(db.studies.length+db.items.length);
for(const id of ['studies','native'])$(id).onclick=()=>select(id);
$('search').oninput=render;
editor();render();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(animate)
