// Dependency-free builder for the project's deliberately simple named ES modules.
// Each module is isolated in a closure, with named imports resolved in dependency order.
// No generic JS transpilation or minification: unsupported module syntax fails the build.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, relative, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const visited=new Map(), visiting=new Set(), chunks=[];
const importPattern=/^import \{ ([\w, ]+) \} from '([^']+)';$/gm;
const exportPattern=/^export \{ ([\w, ]+) \};$/gm;
function bundle(path){
  if(visited.has(path))return visited.get(path);
  if(visiting.has(path))throw Error('Circular dependency: '+path);
  visiting.add(path);
  const name='module_'+relative(root,path).replace(/[^a-zA-Z0-9]/g,'_');
  let source=readFileSync(path,'utf8');
  source=source.replace(importPattern,(_,names,spec)=>{
    if(!spec.startsWith('.'))throw Error('External dependency: '+spec);
    const dep=bundle(resolve(dirname(path),spec));
    return 'const { '+names+' } = '+dep+';';
  });
  const exports=[...source.matchAll(exportPattern)];
  if(exports.length>1)throw Error('Multiple export statements: '+path);
  source=source.replace(exportPattern,(_,names)=>'return { '+names+' };');
  if(/^\s*(import |export )/m.test(source))throw Error('Unsupported module syntax: '+path);
  if(/<\/script\b/i.test(source))throw Error('Unsafe inline script text: '+path);
  chunks.push('// '+relative(root,path)+'\nconst '+name+'=(()=>{\n'+source+'\n})();');
  visiting.delete(path);visited.set(path,name);return name;
}
bundle(join(root,'src/main.js'));
const shell=readFileSync(join(root,'shell.html'),'utf8');
if(shell.split('<!-- INLINE_APP -->').length!==2)throw Error('Missing or duplicated app marker');
const html=shell.replace('<!-- INLINE_APP -->',()=>'<script type="module">\n'+chunks.join('\n\n')+'\n</script>');
const output=join(root,'index.html');
writeFileSync(output,html);
console.log(relative(root,output)+': '+Buffer.byteLength(html)+' bytes, '+visited.size+' modules');
