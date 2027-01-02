import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { spawnSync } from 'node:child_process'

const chrome=['/usr/bin/google-chrome','/opt/google/chrome/chrome','/usr/lib/chromium/chromium'].find(existsSync)
test('Chrome renders the Presque link, routes reverb and opens the studio download face', {skip:!chrome},()=>{
 const dir=mkdtempSync(join(tmpdir(),'presque-test-'))
 try{
  const path=join(dir,'study.html')
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const check=`<script>
   addEventListener('load',()=>{
    try{
     const host=document.querySelector('#world sf-unit')
     if(host.instrument.info().mode!=='recorded')throw Error('wrong mode')
     const input=document.querySelector('#world input[aria-label="Reverb"]')
     if(input.disabled)throw Error('disabled')
     input.value='67'
     input.dispatchEvent(new Event('input',{bubbles:true}))
     if(host.instrument.state().params.wet!==67)throw Error('reverb')
     document.querySelector('#world [aria-label="Information for Presque"]').click()
     if(!document.querySelector('#world a[href$="Presque-Studio-Mac-03.zip"]'))throw Error('download')
     document.body.dataset.presqueResult='passed'
    }catch(error){document.body.dataset.presqueResult=error.message}
   })
  </script>`
  writeFileSync(path,html.replace('</html>',check+'</html>'))
  const result=spawnSync(chrome,['--headless','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--disable-background-networking','--user-data-dir='+join(dir,'profile'),'--dump-dom',pathToFileURL(path).href+'?element=VOX-01'],{encoding:'utf8',timeout:45000,maxBuffer:16000000})
  const observed=result.stdout?.match(/<body[^>]*data-presque-result="([^"]+)"/)?.[1]
  assert.equal(observed,'passed',observed||result.error?.message||result.stderr?.slice(-500))
 }finally{rmSync(dir,{recursive:true,force:true,maxRetries:3})}
})
