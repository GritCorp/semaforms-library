
function initThemes({$, setPalette, getUnits, redrawShelf, invalidatePreviews}){
 let ready=false,pending=0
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
 Paper:{paper:'#FFECD5',ink:'#171816',mid:'#696B68',hair:'#C5C6C1',soft:'#E6E7E2',blue:'#FF2600',red:'#0061FF',shade:'#000000'},
 Night:{paper:'#232323',ink:'#AAAAAA',mid:'#ABAEA7',hair:'#41433F',soft:'#444444',blue:'#FF6251',red:'#E32400',shade:'#000000'}
};
const themeKey='semaforms.themes.v1',paletteKey='semaforms.palette.v1';
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,data){
 try{localStorage.setItem(key,JSON.stringify(data));return true}
 catch{$('theme-message').textContent='Storage unavailable. Export JSON to keep your colours.';return false}
}
const valid=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
const complete=p=>keys.every(k=>valid(p?.[k]));
const restore=p=>Object.fromEntries(keys.map(k=>[k,restoredColour(k,p[k])]));
const same=(a,b)=>keys.every(k=>a[k].toUpperCase()===b[k].toUpperCase());
const presetsKey='semaforms.gallery.appearance.v1';
const savedLook=read(presetsKey);
const requested=new URLSearchParams(location.search).get('theme');
let mode=Object.hasOwn(defaults,requested)?requested:savedLook?.mode==='Paper'?'Paper':'Night';
function palette(name,mode,values){
 const [paper,ink,mid,hair,soft,blue,red]=values.split(' ').map(v=>'#'+v);
 return {name,mode,colours:{paper,ink,mid,hair,soft,blue,red,shade:'#000000'}}
}
const olive=palette('Olive 808','Night','333706 9AA60E AAAAAA 929292 444444 C3D117 9AA60E')
const looks=[
 {name:'Paper 01',mode:'Paper',colours:defaults.Paper},
 palette('Vermilion','Paper','F7F1E5 231F1A 746459 CCC3B3 EBE3D5 C32B09 164DD2'),
 palette('Sage','Paper','E3EFE3 112D27 47685A ADC4AF D1E4D5 006456 E3410E'),
 palette('Ice','Paper','E1EFFF 14234E 51688B A8BFDF CFDFF6 4236C4 CE1868'),
 palette('Rose','Paper','FCE4EC 381228 805365 D4ADBF F3D2DE B00058 004BA5'),
 {name:'Night 01',mode:'Night',colours:defaults.Night},
 olive,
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
const priorDefaults={"Paper": {"paper": "#F5F5F7", "ink": "#171816", "mid": "#696B68", "hair": "#C5C6C1", "soft": "#E6E7E2", "blue": "#193AFF", "red": "#FE14AE", "shade": "#000000"}, "Night": {"paper": "#101110", "ink": "#EEEFE9", "mid": "#ABAEA7", "hair": "#41433F", "soft": "#252725", "blue": "#D2FA22", "red": "#FE14AE", "shade": "#000000"}};
function restoredDefault(m,p){const r=restore(p);return same(r,priorDefaults[m])?{...defaults[m]}:r}
const drafts=structuredClone(defaults);
for(const m of Object.keys(defaults)){
 const saved=read(paletteKey)?.[m];if(complete(saved))drafts[m]=restoredDefault(m,saved)
}
if(savedLook?.mode===mode&&complete(savedLook.colours))drafts[mode]=restoredDefault(mode,savedLook.colours);
let colours=drafts[mode],presets=[],tab='studies',wall='All',draws=[];
function custom(){
 const list=read(themeKey);
 return Array.isArray(list)?list.filter(x=>x&&Object.hasOwn(defaults,x.mode)&&typeof x.name==='string'&&complete(x.colours)).map(x=>({...x,colours:restore(x.colours)})):[]
}
function recolour(){
 for(const k of keys)document.body.style.setProperty('--'+k,colours[k]);
 $('theme-preset').value=String(presets.findIndex(p=>same(colours,p.colours)));
 Array.from($('swatches').children).forEach((b,i)=>b.setAttribute('aria-pressed',same(looks[i].colours,colours)));
 write(presetsKey,{mode,colours});
 setPalette(colours,mode==='Paper')
 document.body.classList.toggle('paper',mode==='Paper')
 invalidatePreviews()
 if(ready){getUnits().forEach(u=>u.api.paint(colours));cancelAnimationFrame(pending);pending=requestAnimationFrame(redrawShelf)}
}
function editor(){
 colours=drafts[mode];
 document.querySelectorAll('.links a').forEach(a=>{const url=new URL(a.href);url.searchParams.set('theme',mode);a.href=url.href});
 presets=looks.filter(p=>p.mode===mode);
 const raw=read('semaforms.paperSnapshot.v1'),snapshot=complete(raw)?restore(raw):null;
 if(mode==='Paper'&&complete(snapshot)&&!same(snapshot,defaults.Paper))presets.push({name:'My Paper',colours:snapshot});
 presets.push(...custom().filter(p=>p.mode===mode));
 $('theme-preset').replaceChildren(new Option('Custom','-1'));$('theme-preset').firstChild.disabled=true;
 presets.forEach((p,i)=>$('theme-preset').add(new Option(p.name,i)));
 $('theme-roles').replaceChildren();
 for(const k of keys){
  const box=el($('theme-roles'),'div');const title=el(box,'label',labels[k]);
  const pick=el(title,'input');pick.type='color';pick.value=colours[k];
  const hex=el(box,'input');hex.value=colours[k];hex.maxLength=7;hex.setAttribute('aria-label',labels[k]+' hex');
  pick.oninput=()=>{pick.value=hex.value=colours[k]=uiColour(pick.value);recolour()};
  hex.oninput=()=>{const v=hex.value.replace(/^#?/,'#');if(valid(v)){pick.value=colours[k]=uiColour(v);if(colours[k]!==v.toUpperCase())hex.value=colours[k];recolour()}};
  hex.onchange=()=>hex.value=colours[k]
 }
 recolour()
}
function recall(p){drafts[mode]={...p};editor()}
$('theme-preset').onchange=()=>{const p=presets[$('theme-preset').value];recall(p.colours)};

$('theme-reset').onclick=()=>{recall(defaults[mode])};
$('theme-save').onclick=()=>{
 const name=$('theme-name').value.trim(),list=custom();
 if(!name||presets.some(p=>p.name.toLowerCase()===name.toLowerCase())){
  $('theme-message').textContent='Give the preset a new name.';$('theme-name').focus();return
 }
 if(write(themeKey,[...list,{name,mode,colours}])){
  $('theme-message').textContent=name+' saved in this browser. Choose it under '+mode+'.';
  $('theme-name').value='';editor()
 }
};
$('theme-apply').onclick=()=>{
 const stored=read(paletteKey);
 if(write(paletteKey,{...defaults,...stored,[mode]:colours}))$('theme-message').textContent=mode+' applied. Open the synth demo to use these colours.'
};
$('theme-json').onclick=()=>download('Semaforms-'+mode+'.json',JSON.stringify({mode,colours},null,2));
$('theme-palette').onclick=()=>download('SemaformsPalette.h',[
 "/* SPDX-License-Identifier: BSD-2-Clause\nBSD 2-Clause License\n\nCopyright (c) 2026, Gritcorp\nAll rights reserved.\n\nRedistribution and use in source and binary forms, with or without\nmodification, are permitted provided that the following conditions are met:\n\n1. Redistributions of source code must retain the above copyright notice,\n   this list of conditions and the following disclaimer.\n\n2. Redistributions in binary form must reproduce the above copyright notice,\n   this list of conditions and the following disclaimer in the documentation\n   and/or other materials provided with the distribution.\n\nTHIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS \"AS IS\"\nAND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE\nIMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE\nARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE\nLIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL\nDAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR\nSERVICES, LOSS OF USE, DATA, OR PROFITS, OR BUSINESS INTERRUPTION) HOWEVER\nCAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,\nOR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE\nOF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.\n*/\n",'#pragma once','#include <juce_graphics/juce_graphics.h>','// C++17 source preview','namespace semaforms::palette {',
 ...keys.map(k=>'    inline const juce::Colour '+k+' { 0xff'+colours[k].slice(1)+'u };'),'}',''
].join('\n'));
 $('theme').onclick=()=>{$('editor').showModal();$('theme').setAttribute('aria-expanded','true')}
 $('theme-close').onclick=()=>$('editor').close()
 $('editor').onclose=()=>$('theme').setAttribute('aria-expanded','false')
 editor();ready=true
 return explicit=>{
  if(!explicit&&(requested==='Paper'||!same(colours,defaults.Night)))return
  mode='Night';recall(olive.colours)
 }
}

export { initThemes };
