// Optional real-model check. Requires Playwright/Chromium and downloads the public pack.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,webkit}=require(process.env.HABLA_PLAYWRIGHT_MODULE||'playwright');
async function main(){
 const root=path.resolve(__dirname,'..');
 const server=http.createServer((req,res)=>{
  const requestURL=new URL(req.url,'http://localhost');
  const pathname=decodeURIComponent(requestURL.pathname);
  if(pathname==='/__pack' && process.env.HABLA_CURL_NETWORK==='yes'){
   const target=new URL(requestURL.searchParams.get('url'));
   if(!['cdn.jsdelivr.net','huggingface.co'].includes(target.hostname)){res.writeHead(403).end();return;}
   const {execFile}=require('node:child_process');
   execFile('curl',['--fail','--location','--silent','--show-error','--max-time','180',target.href],{encoding:'buffer',maxBuffer:160*1024*1024},(error,body)=>{res.writeHead(error?502:200,{'Content-Type':target.pathname.endsWith('.js')?'application/javascript':target.pathname.endsWith('.wasm')?'application/wasm':'application/octet-stream','Access-Control-Allow-Origin':'*'});res.end(error?'Public pack download failed':body);});return;
  }
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  const types={'.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
  fs.readFile(file,(error,body)=>{res.writeHead(error?404:200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(error?'missing':body);});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browserKind=process.env.HABLA_OFFLINE_BROWSER==='webkit'?'webkit':'chromium';
 const browser=await (browserKind==='webkit'?webkit:chromium).launch(
   browserKind==='chromium'?{headless:true,args:['--no-sandbox']}:{headless:true});
 const context=await browser.newContext({ignoreHTTPSErrors:true});
 let onlineTranslationCalls=0;
 context.on('request',r=>{if(r.url().includes('api.mymemory.translated.net'))onlineTranslationCalls++;});
 const page=await context.newPage();page.on('pageerror',error=>console.error('Page:',error.message));
 try{
  const base=`http://127.0.0.1:${server.address().port}`;
  await page.goto(base+'/index.html?start=translate');
  await page.waitForFunction(()=>navigator.serviceWorker.controller,{},{timeout:30000});
  if(process.env.HABLA_CURL_NETWORK==='yes'){
   console.log('Downloading public pack through the CI network bridge; validation still runs in the browser with network disabled.');
   await page.evaluate(async()=>{
    const files=[...HablaOffline.RUNTIME.map(url=>({url,cache:HablaOffline.RUNTIME_CACHE})),...Object.values(HablaOffline.MODELS).flatMap(model=>HablaOffline.FILES.map(file=>({url:`https://huggingface.co/${model.id}/resolve/${model.revision}/${file}`,cache:HablaOffline.MODEL_CACHE})))];
    for(const {url,cache} of files){const response=await fetch('/__pack?url='+encodeURIComponent(url));if(!response.ok)throw Error('Public pack download failed: '+url);await(await caches.open(cache)).put(url,response);}
   });
  }
  await page.locator('.offline-tools').evaluate(node=>node.open=true);
  // This is an engine smoke test, not a navigation test. The offline
  // controls live inside a hidden translator screen until the user opens it;
  // activate the same click handler without Playwright's visibility gating.
  await page.locator('#offline-download').evaluate(button=>button.click());
  const report=setInterval(async()=>{try{console.log(await page.locator('#offline-status').textContent());}catch{}},15000);
  try{await page.waitForFunction(()=>document.querySelector('#offline-status').textContent.includes('validated in both directions')||document.querySelector('#offline-status').textContent.startsWith('Offline pack not ready.'),{},{timeout:600000});}finally{clearInterval(report);}
  const status=await page.locator('#offline-status').textContent();console.log(status);assert.match(status,/validated in both directions/);
  await context.setOffline(true);
  const translateCached=async()=>{
    const checks=await page.evaluate(async()=>{
      const safely=async work=>{
        try{return {ok:true,value:await work()};}
        catch(error){return {ok:false,error:String(error?.message||error)};}
      };
      return {
        es:await safely(()=>HablaOffline.translate('The water is cold.','en-ec')),
        en:await safely(()=>HablaOffline.translate('El agua está fría.','ec-en')),
        esAlternatives:await safely(()=>HablaOffline.alternatives('How are things going?','en-ec')),
        enAlternatives:await safely(()=>HablaOffline.alternatives('¿Cómo van las cosas?','ec-en')),
        data:await safely(()=>fetchEvidenceFile('data/vocabulary.json').then(r=>r.ok)),
        directDataFetch:await safely(()=>fetch('data/vocabulary.json').then(r=>r.ok)),
        dataCache:await safely(()=>caches.match('data/vocabulary.json').then(r=>Boolean(r?.ok))),
        shell:document.querySelector('[data-app-version]').textContent
      };
    });
    console.log(JSON.stringify({browser:browserKind,offlineAssetProbes:checks}));
    for(const key of ['es','en','esAlternatives','enAlternatives','dataCache'])
      if(!checks[key].ok)throw Error('Offline '+key+' check failed: '+checks[key].error);
    if(!checks.dataCache.value)throw Error('The offline dictionary was not present in Cache Storage.');
    if(!checks.data.ok) {
      if(browserKind!=='webkit'||!/Load failed/.test(checks.data.error||''))
        throw Error('Offline service-worker fetch failed: '+checks.data.error);
      console.log('Linux WebKit offline-emulation blocked fetch(), but the dictionary is present in Cache Storage. Safari/iPhone service-worker retrieval remains unverified.');
    }
    return {
      es:checks.es.value,en:checks.en.value,
      esAlternatives:checks.esAlternatives.value,enAlternatives:checks.enAlternatives.value,
      dataCache:checks.dataCache.value,
      dataFetchThroughServiceWorker:checks.data.ok && checks.data.value,
      shell:checks.shell
    };
  };
  const results=await translateCached();
  const assertRealResults=value=>{
    assert.match(value.es.toLowerCase(),/agua/);
    assert.match(value.en.toLowerCase(),/water/);
    for(const choices of [value.esAlternatives,value.enAlternatives]){
      assert.ok(Array.isArray(choices) && choices.length>=1 && choices.length<=4);
      assert.ok(choices.every(text=>typeof text==='string' && text.trim()));
      assert.equal(new Set(choices).size,choices.length);
    }
    assert.equal(value.dataCache,true,'the dictionary must be available from offline Cache Storage');
    if(browserKind==='chromium')assert.equal(value.dataFetchThroughServiceWorker,true,
      'Chromium must retrieve the cached dictionary via its offline service worker');
    assert.match(value.shell,new RegExp('build '+JSON.parse(fs.readFileSync(path.join(root,'app-version.json'),'utf8')).build+'\\b'));
  };
  assertRealResults(results);
  let offlineReopen=false;
  try {
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.querySelector('#offline-status').textContent.includes('validated in both directions'),{},{timeout:180000});
    assertRealResults(await translateCached());
    offlineReopen=true;
  } catch(error) {
    // Headless Linux WebKit may fail offline navigation at the browser level
    // even when cached inference succeeded before reloading. Never claim
    // cold-reopening worked in that case; still require offline inference.
    if(browserKind!=='webkit'||!/WebKit encountered an internal error/.test(error?.message||''))throw error;
    console.log('Linux WebKit cannot complete an offline page reload in this runner. Cached inference PASSED while offline; Safari/iPhone cold reopen is unverified.');
  }
  assert.equal(onlineTranslationCalls,0);
  console.log(JSON.stringify({browser:browserKind,offlineInference:true,offlineReopen,actualModels:true,...results,onlineTranslationCalls}));
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error);process.exitCode=1});
