import { kits, preset } from '../audio/classic-drums.js';
import { voice } from '../audio/pm-synthesis.js';
import { newKit, saveKits, restoreKits } from '../elements/percussion.js';

const factoryNames=['Matter 01','808','909']
function factoryKit(name){
 if(!factoryNames.includes(name))throw Error('Unknown kit')
 return name==='Matter 01'?newKit():kits[name].map((id,i)=>Object.assign(voice(id),preset(name,i)))
}
function encodeKit(name,voices,count){
 return {format:'semaforms.pm-kit',version:1,name:name.trim(),count,...saveKits([voices])}
}
function decodeKit(file){
 if(file?.format!=='semaforms.pm-kit'||file.version!==1||typeof file.name!=='string'||
    !file.name.trim()||file.name.length>40||!Number.isInteger(file.count)||file.count<1||file.count>16||
    !Array.isArray(file.slots)||file.slots.length!==1||!Array.isArray(file.slots[0])||
    !Array.isArray(file.samples)||file.samples.length>16)throw Error('Choose a PM-01 kit file.')
 const schema=voice('1A')
 for(const v of file.slots[0]){
  if(!v||Object.keys(schema).some(k=>typeof schema[k]==='number'?!Number.isFinite(v[k]):
    typeof schema[k]==='boolean'?typeof v[k]!=='boolean':!(k in v)))throw Error('Incomplete voice.')
 }
 return {name:file.name.trim(),voices:restoreKits(file)[0],count:file.count}
}
// Open per operation so another tab can upgrade the library. Resolve only on commit.
function library(method,key){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('semaforms.pm.kits',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('kits',{keyPath:'name'})
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result
   try{
    const tx=db.transaction('kits',method.startsWith('get')?'readonly':'readwrite')
    const store=tx.objectStore('kits'),op=key==null?store[method]():store[method](key)
    tx.oncomplete=()=>resolve(op.result)
    tx.onabort=()=>reject(tx.error)
   }catch(e){reject(e)}finally{db.close()}
  }
 })
}
export { factoryNames, factoryKit, encodeKit, decodeKit, library };
