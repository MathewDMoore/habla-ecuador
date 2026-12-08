const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map();
const node=key=>{if(!nodes.has(key))nodes.set(key,{textContent:'',checked:false,disabled:false,events:{},addEventListener(type,fn){this.events[type]=fn;}});return nodes.get(key);};
const saved=new Map(),stored=new Map();let networkCalls=0;
const cache={match:async key=>stored.get(typeof key==='string'?key:key.url),put:async(key,response)=>stored.set(key,response)};
const context=vm.createContext({console,document:{querySelector:node},navigator:{onLine:true},localStorage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)},caches:{open:async()=>cache},fetch:async()=>{networkCalls++;throw new Error('Network forbidden');}});
vm.runInContext(fs.readFileSync('offline-device.js','utf8'),context);
const run=code=>vm.runInContext(code,context);
async function main(){
  assert.equal(await run('HablaOffline.checkPack()'),false);
  await run('HablaOffline.bind()');
  node('#offline-use').checked=true;node('#offline-use').events.change();
  assert.equal(run('HablaOffline.shouldUse()'),true);
  await assert.rejects(run('HablaOffline.translate("New text", "en-ec")'),e=>e.code==='offline_unsupported');
  assert.equal(networkCalls,0,'missing pack never silently sends text online');
  const urls=run('[...HablaOffline.RUNTIME,...Object.values(HablaOffline.MODELS).flatMap(m=>HablaOffline.FILES.map(f=>`https://huggingface.co/${m.id}/resolve/${m.revision}/${f}`))]');
  // The v2 runtime cannot be pinned to the 2025 upstream v3 model migrations.
  const compatiblePins={
    "en-ec":"7f9967ec100dbebf95ad46d3e6db787f2ca35922",
    "ec-en":"758083814bae1e4500a0d9661cd031820837e592"
  };
  for(const [way,revision] of Object.entries(compatiblePins))
    assert.equal(run('HablaOffline.MODELS['+JSON.stringify(way)+'].revision'),revision);

  for(const url of urls)stored.set(url,{ok:true});
  assert.equal(await run('HablaOffline.checkPack()'),true);
  stored.set(urls.at(-1),{ok:false});
  assert.equal(await run('HablaOffline.checkPack()'),false,'failed model response cannot mark pack ready');
  // App integration: entire passage/paragraphs preserved and zero online requests.
  const elements=new Map();const element=k=>{if(!elements.has(k))elements.set(k,{value:'',textContent:'',hidden:false,dataset:{},classList:{toggle(){}},setAttribute(){},removeAttribute(){}});return elements.get(k);};
  const app=vm.createContext({console,setTimeout,clearTimeout,AbortController,document:{querySelector:element,addEventListener(){},createElement:()=>({set innerHTML(v){this.value=v;}})},localStorage:{getItem:()=>null,setItem(){}},navigator:{onLine:false},HablaOffline:{shouldUse:()=>true,translate:async text=>text},fetch:async()=>{throw new Error('Must not fetch user text');}});
  for(const file of ['research-reference.js','spanish-context.js','app.js'])vm.runInContext(fs.readFileSync(file,'utf8'),app);
  app.source='Texto nuevo sobre la investigación y el agua. '.repeat(50).trim()+'\n\nÚltima oración completa.';
  assert.equal(await vm.runInContext('requestGeneralTranslation(source,"ec-en",{purpose:"everyday",target:"en-GB"})',app),app.source);
  app.HablaOffline.translate=async()=> 'Come, heart, listen.';
  assert.equal(await vm.runInContext('requestGeneralTranslation("Ven, corazón, escucha.","ec-en",{purpose:"everyday",target:"en-GB"})',app),'Come, sweetheart, listen.');
  app.HablaOffline.translate=async()=>{throw Object.assign(new Error('Local failure'),{code:'offline_engine'});};
  await assert.rejects(vm.runInContext('requestGeneralTranslation("texto nuevo","ec-en")',app),e=>e.code==='offline_engine');
  // WebKit can fail ordinary fetch() while in airplane mode even though the
  // service-worker's public dictionary files exist in Cache Storage.
  let dictionaryNetworkCalls=0;
  app.caches={match:async path=>path==='data/vocabulary.json'?{ok:true,source:'bundled-public-cache'}:undefined};
  app.fetch=async()=>{dictionaryNetworkCalls++;throw Error('Browser offline network fetch failed');};
  assert.equal((await vm.runInContext('fetchEvidenceFile("data/vocabulary.json")',app)).source,'bundled-public-cache');
  assert.equal(dictionaryNetworkCalls,0,'offline public dictionary is read cache-first without network');
  app.navigator.onLine=true;
  assert.equal((await vm.runInContext('fetchEvidenceFile("data/vocabulary.json")',app)).source,'bundled-public-cache');
  assert.equal(dictionaryNetworkCalls,1,'failed online read falls back to the already cached public evidence');
  await assert.rejects(vm.runInContext('fetchEvidenceFile("https://example.com/private?q=sensitive")',app),
    /Only bundled public dictionary files/,'never route private URLs to the cache fallback');
  app.navigator.onLine=false;
  // Activation preserves model/runtime and unrelated caches across app upgrades.
  const events={},deleted=[],puts=[];let onlineRequests=0;
  const sw=vm.createContext({URL,Response,self:{location:{origin:'https://example.test'},clients:{claim(){}},skipWaiting(){},addEventListener:(type,fn)=>events[type]=fn},caches:{keys:async()=>['habla-ecuador-v66','habla-ecuador-v70','habla-ecuador-offline-models-v1','habla-ecuador-offline-runtime-v1','other-app'],delete:async key=>deleted.push(key),open:async()=>({match:async()=>({ok:true,body:'cached'}),put:async(...args)=>puts.push(args)})},fetch:async()=>{onlineRequests++;throw new Error('offline');}});
  vm.runInContext(fs.readFileSync('sw.js','utf8'),sw);
  let task;events.activate({waitUntil:value=>task=value});await task;
  assert.deepEqual(deleted,['habla-ecuador-v66','habla-ecuador-v70']);
  let response;events.fetch({request:{method:'GET',url:urls[0]},respondWith:value=>response=value});assert.equal((await response).body,'cached');assert.equal(onlineRequests,0);
  response=null;events.fetch({request:{method:'GET',url:'https://api.mymemory.translated.net/get?q=private'},respondWith:value=>response=value});assert.equal(response,null,'third-party translation requests are not cached');
  // Worker cold-load configuration and strict cache-only optional-file handling.
  const loads=[],remoteStates=[];let disposals=0,validationProbe=false;
  const runtime={env:{backends:{onnx:{wasm:{}}}},pipeline:async(task,id,options)=>{
    loads.push({id,options});
    assert.equal(task,'translation');
    assert.equal(options.local_files_only,true);
    assert.equal(runtime.env.allowLocalModels,true,'v2 cache-only loads require local models enabled');
    assert.equal(runtime.env.allowRemoteModels,false);
    const engine=async(text,options)=>{remoteStates.push(runtime.env.allowRemoteModels);return [{translation_text:validationProbe?(text.includes("house")?"La casa es pequeña.":"The house is small."):text}];};
    engine.tokenizer=async()=>({input_ids:{dims:[1,12]}});engine.dispose=async()=>{disposals++;};return engine;
  }};
  const waiting=new Map();let id=0;
  const worker=vm.createContext({console,Response,Blob,URL,caches:{open:async()=>({match:async url=>url==='https://huggingface.co/cached'?{ok:true}:String(url).endsWith('transformers.min.js')?new Response('export const env = {};'):undefined,put:async()=>{}})},getRuntime:async()=>runtime,self:{fetch:async()=>{throw new Error('Unexpected network request');},postMessage:message=>waiting.get(message.id)?.(message)}});
  vm.runInContext(fs.readFileSync('offline-worker.js','utf8').replace('await import(moduleURL)','await getRuntime()'),worker);
  const send=(type,way,text)=>new Promise(resolve=>{const request=++id;waiting.set(request,resolve);worker.self.onmessage({data:{id:request,type,way,text}});});
  assert.equal((await send('translate','en-ec','brand-new English text')).result,'brand-new English text');
  assert.equal((await send('translate','ec-en','texto nuevo')).result,'texto nuevo');
  assert.equal(disposals,1,'switching direction disposes the old model');
  assert.deepEqual(remoteStates,[false,false]);
  assert.equal((await runtime.env.customCache.match('https://huggingface.co/cached')).ok,true);
  assert.equal((await worker.self.fetch('https://huggingface.co/missing')).status,404,'optional missing files cannot trigger HTTP');
  assert.equal((await worker.self.fetch('/models/local-path')).status,404,'local path probes cannot trigger HTTP');
  assert.equal((await worker.self.fetch('https://huggingface.co/cached')).ok,true);
  for(const [way,revision] of Object.entries(compatiblePins))
    assert.equal(vm.runInContext('MODELS['+JSON.stringify(way)+'].revision',worker),revision,
      'worker must load the same v2-era pinned models as installer');
  const modelPrefix=vm.runInContext('MODELS["ec-en"]',worker);
  const approvedUrl=`https://huggingface.co/${modelPrefix.id}/resolve/${modelPrefix.revision}/onnx/encoder_model_quantized.onnx`;
  assert.equal(vm.runInContext('permittedModelDownload('+JSON.stringify(approvedUrl)+')',worker),true,
    'only pinned, public model files are allowed while installing');
  for(const url of [
   'https://api.mymemory.translated.net/get?q=PRIVATE',
   'https://evil.example/collect?draft=PRIVATE',
   approvedUrl+'?q=PRIVATE',
   'https://huggingface.co/Xenova/opus-mt-es-en/resolve/eadfd7c658a9d8929ac3b8e996b68a68e2c7d480/config.json',
   'https://huggingface.co/Xenova/opus-mt-en-es/resolve/4b002a4c7edd54a7ced58877258b87f7efd3f892/config.json',
   'https://huggingface.co/Xenova/opus-mt-es-en/resolve/main/config.json',
   'https://huggingface.co/Xenova/opus-mt-es-en/resolve/'+modelPrefix.revision+'/../secret'
  ]){
   assert.equal(vm.runInContext('permittedModelDownload('+JSON.stringify(url)+')',worker),false,
    'model install never permits a non-pinned URL: '+url);
  }
  assert.equal(await runtime.env.customCache.match('/models/local-path'),undefined,'local-path miss must not mask the real remote-key cache hit');
  assert.equal(runtime.env.backends.onnx.wasm.numThreads,1);
  assert.ok((await send('translate','invalid','bad')).error);
  assert.equal((await send('translate','ec-en','another sentence')).result,'another sentence','a failed request does not poison the queue');
  assert.ok((await send('validate')).error,'cached identity output cannot validate a translation pack');
  validationProbe=true;
  assert.equal((await send('validate')).result.directions,2,'both real worker validation routes run cache-only');
  assert.ok(remoteStates.every(value=>value===false));
  // When an interrupted installation left an active model instance, a
  // resumed install MUST reload it. Otherwise the worker can return success
  // while required files for that direction are still absent.
  const reloads=[],reloadMessages=[],reloadPending=new Map();
  let reloadDisposals=0,reloadNetworkCalls=0,reloadId=0;
  const reloadRuntime={env:{backends:{onnx:{wasm:{}}}},pipeline:async(task,id,options)=>{
    reloads.push({id,local:options.local_files_only,remote:reloadRuntime.env.allowRemoteModels});
    const engine=async()=>[{translation_text:'Locally translated.'}];
    engine.tokenizer=async()=>({input_ids:{dims:[1,8]}});
    engine.dispose=async()=>{reloadDisposals++;};
    return engine;
  }};
  const reloadWorker=vm.createContext({console,Response,Blob,URL,
    caches:{open:async()=>({match:async url=>String(url).endsWith('transformers.min.js')?new Response('mock script'):undefined})},
    getRuntime:async()=>reloadRuntime,
    self:{fetch:async()=>{reloadNetworkCalls++;throw new Error('Unexpected network request');},
      postMessage:msg=>{reloadMessages.push(msg);reloadPending.get(msg.id)?.(msg);}}
  });
  vm.runInContext(fs.readFileSync('offline-worker.js','utf8').replace('await import(moduleURL)','await getRuntime()'),reloadWorker);
  const reloadSend=(type,way,text)=>new Promise(resolve=>{
    const request=++reloadId;reloadPending.set(request,resolve);
    reloadWorker.self.onmessage({data:{id:request,type,way,text}});
  });
  assert.equal((await reloadSend('translate','en-ec','Hello')).result,'Locally translated.');
  assert.equal((await reloadSend('install')).result,true);
  assert.deepEqual(reloads.map(x=>x.local),[true,false,false],
    'install reloads the already active direction instead of skipping its missing files');
  assert.equal(reloadDisposals,2,'resumed installation discards stale model objects');
  assert.equal(reloadRuntime.env.allowRemoteModels,false,'install closes remote model access');
  assert.equal((await reloadWorker.self.fetch('https://huggingface.co/not-cached')).status,404);
  assert.equal(reloadNetworkCalls,0,'no network fetch happens after install during local translation');

  // A full Cache Storage directory is not proof that model bytes work. A
  // failed real inference validation must offer a user-initiated repair that
  // replaces only offline assets, preserving private documents and app data.
  const repairCaches=new Map(),deletedCaches=[],repairFetches=[],repairWorkers=[];
  const openRepairCache=async name=>{
    if(!repairCaches.has(name))repairCaches.set(name,new Map());
    const items=repairCaches.get(name);
    return {
      match:async url=>items.get(typeof url==='string'?url:url.url),
      put:async(url,response)=>items.set(url,response),
      keys:async()=>[...items.keys()].map(url=>({url})),
      delete:async request=>items.delete(typeof request==='string'?request:request.url)
    };
  };
  const repairStorage=new Map([['habla-ecuador-offline-only-v2','yes'],['saved-paper','PRIVATE USER DRAFT']]);
  const repairNodes=new Map();
  const repairNode=key=>{
    if(!repairNodes.has(key))repairNodes.set(key,{checked:false,textContent:'',disabled:false,events:{},addEventListener(type,fn){this.events[type]=fn;}});
    return repairNodes.get(key);
  };
  let failValidation=true,failInput=false,failModelLoad=false,repairs=0;
  class FakeWorker {
    constructor(url){this.url=url;this.terminated=false;repairWorkers.push(this);}
    terminate(){this.terminated=true;}
    postMessage(data){
      const answer=result=>Promise.resolve().then(()=>this.onmessage?.({data:{id:data.id,...result}}));
      if(data.type==='validate')return answer(failValidation?{error:'Cached model is damaged'}:{result:{directions:2}});
      if(data.type==='install'){
        repairs++;
        // Real Transformers.js opens the model cache anew after a repair.
        if(!repairCaches.has('habla-ecuador-offline-models-v1'))
          repairCaches.set('habla-ecuador-offline-models-v1',new Map());
        for(const spec of Object.values(repairRun('HablaOffline.MODELS'))){
          for(const file of repairRun('HablaOffline.FILES')){
            const url=`https://huggingface.co/${spec.id}/resolve/${spec.revision}/${file}`;
            repairCaches.get('habla-ecuador-offline-models-v1').set(url,{ok:true});
          }
        }
        return answer({result:true});
      }
      if(data.type==='translate')return answer(failModelLoad
        ? {error:'Cached model missing after validation',errorCode:'offline_model_load'}
        : failInput ? {error:'This segment is too long for the offline model.',errorCode:null}
        : {result:'Local translation only.'});
      return answer({error:'Unknown operation'});
    }
  }
  const repairCtx=vm.createContext({
    console,Promise,setTimeout,clearTimeout,WebAssembly,Worker:FakeWorker,
    document:{currentScript:{src:'offline-device.js?v=275'},querySelector:repairNode},
    navigator:{onLine:true,storage:{persist:async()=>true}},
    localStorage:{getItem:key=>repairStorage.get(key),setItem:(key,value)=>repairStorage.set(key,value)},
    caches:{open:openRepairCache,delete:async name=>{deletedCaches.push(name);return repairCaches.delete(name);}},
    fetch:async url=>{repairFetches.push(url);return {ok:true};}
  });
  vm.runInContext(fs.readFileSync('offline-device.js','utf8'),repairCtx);
  const repairRun=code=>vm.runInContext(code,repairCtx);
  const restoreRuntime=await openRepairCache(repairRun('HablaOffline.RUNTIME_CACHE'));
  const restoreModels=await openRepairCache(repairRun('HablaOffline.MODEL_CACHE'));
  for(const url of repairRun('HablaOffline.RUNTIME'))await restoreRuntime.put(url,{ok:true});
  for(const spec of Object.values(repairRun('HablaOffline.MODELS'))){
    for(const file of repairRun('HablaOffline.FILES'))
      await restoreModels.put(`https://huggingface.co/${spec.id}/resolve/${spec.revision}/${file}`,{ok:true});
  }
  // An explicit model upgrade may prune only old public v3 blobs.
  // Private drafts, unrelated caches and intact compatible downloads survive.
  const oldV3Url='https://huggingface.co/Xenova/opus-mt-es-en/resolve/eadfd7c658a9d8929ac3b8e996b68a68e2c7d480/onnx/encoder_model_quantized.onnx';
  const publicModels=repairCaches.get('habla-ecuador-offline-models-v1');
  publicModels.set(oldV3Url,{ok:true});
  const currentSpec=repairRun('HablaOffline.MODELS["ec-en"]');
  const currentTokenizer=`https://huggingface.co/${currentSpec.id}/resolve/${currentSpec.revision}/tokenizer.json`;
  publicModels.delete(currentTokenizer);
  await repairRun('HablaOffline.bind()');
  assert.equal(repairNode('#offline-download').textContent,'Update offline pack');
  assert.match(repairNode('#offline-status').textContent,/older offline pack.*12 of 13/);
  assert.equal(publicModels.has(oldV3Url),true,'diagnostics leave the old files until the user starts an update');
  assert.equal(repairWorkers.length,0,'incomplete versions do not launch the worker');
  assert.equal(repairFetches.length,0,'diagnostics never start a download');
  publicModels.delete(oldV3Url);
  await repairRun('HablaOffline.bind()');
  assert.equal(repairNode('#offline-download').textContent,'Resume offline pack');
  assert.match(repairNode('#offline-status').textContent,/12 of 13.*Compatible files are kept/);
  assert.equal(repairRun('HablaOffline.shouldUse()'),true);
  publicModels.set(oldV3Url,{ok:true});
  publicModels.set(currentTokenizer,{ok:true});
  const anotherApp=await openRepairCache('other-app');
  await anotherApp.put('https://other.example/saved-file',{ok:true});
  repairCtx.navigator.onLine=false;
  assert.equal(await repairRun('HablaOffline.pruneObsoleteModelFiles()'),0);
  assert.equal(publicModels.has(oldV3Url),true,'never remove retained files while offline');
  repairCtx.navigator.onLine=true;
  assert.equal(await repairRun('HablaOffline.pruneObsoleteModelFiles()'),1);
  assert.equal(publicModels.has(oldV3Url),false,'remove only incompatible public v3 model files');
  const compatibleRevision=repairRun('HablaOffline.MODELS["ec-en"].revision');
  assert.equal(publicModels.has(`https://huggingface.co/Xenova/opus-mt-es-en/resolve/${compatibleRevision}/onnx/encoder_model_quantized.onnx`),true,
    'keep compatible model files and intact partial downloads');
  assert.equal((await anotherApp.match('https://other.example/saved-file')).ok,true);
  assert.equal(repairStorage.get('saved-paper'),'PRIVATE USER DRAFT','no user content changes');
  await repairRun('HablaOffline.bind()');
  assert.equal(repairRun('HablaOffline.ready'),false,'invalid cached model must never be shown as ready');
  assert.equal(repairRun('HablaOffline.repairNeeded'),true);
  assert.equal(repairNode('#offline-download').textContent,'Repair offline pack');
  assert.equal(repairRun('HablaOffline.shouldUse()'),true,'offline-only preference survives damage');
  assert.equal(repairWorkers.length,1,'a failed validation used a local worker');
  repairCtx.navigator.onLine=false;
  await repairNode('#offline-download').events.click();
  assert.equal(deletedCaches.length,0,'never destroy a damaged but recoverable pack while offline');
  assert.equal(repairFetches.length,0,'never reach online service in offline-only mode');
  assert.equal(repairRun('HablaOffline.repairNeeded'),true);
  // The cache need not be complete to contain corrupt model bytes.
  // A user-requested repair must still replace ONLY the two offline caches.
  const damagedFile=repairRun('HablaOffline.FILES.at(-1)');
  const damagedSpec=repairRun('HablaOffline.MODELS["ec-en"]');
  const damagedUrl=`https://huggingface.co/${damagedSpec.id}/resolve/${damagedSpec.revision}/${damagedFile}`;
  repairCaches.get('habla-ecuador-offline-models-v1').set(damagedUrl,{ok:false});
  assert.equal(await repairRun('HablaOffline.checkPack()'),false);
  repairCtx.navigator.onLine=true;
  failValidation=false;
  await repairNode('#offline-download').events.click();
  assert.deepEqual(deletedCaches,['habla-ecuador-offline-models-v1','habla-ecuador-offline-runtime-v1']);
  assert.equal(repairFetches.length,repairRun('HablaOffline.RUNTIME.length + Object.values(HablaOffline.MODELS).length * HablaOffline.FILES.length'),'all required public runtime and model assets are staged');
  assert.ok(repairFetches.every(url=>url.startsWith('https://cdn.jsdelivr.net/')||url.startsWith('https://huggingface.co/Xenova/opus-mt-')),'downloads are only pinned public model/engine assets');
  assert.equal(repairWorkers[0].terminated,true,'the previous worker must not retain the damaged model');
  assert.equal(repairWorkers.at(-1).url,'offline-worker.js?v=275');
  assert.equal(repairs,1,'model installation runs after the repair');
  assert.equal(repairRun('HablaOffline.ready'),true);
  assert.equal(repairRun('HablaOffline.repairNeeded'),false);
  assert.equal(repairNode('#offline-download').textContent,'Validate offline pack');
  assert.equal(repairStorage.get('saved-paper'),'PRIVATE USER DRAFT','repair cannot delete saved content');
  assert.equal(await repairRun('HablaOffline.translate("Sensitive content","ec-en")'),'Local translation only.');
  assert.equal(repairFetches.length,13,'user text does not trigger any fetch');

  // Interrupted public-file downloads resume from the first missing asset.
  // A transient network failure must never clear previously saved models or
  // the user's offline-only preference and private drafts.
  const spec=Object.values(repairRun('HablaOffline.MODELS'))[0];
  const partialFiles=repairRun('HablaOffline.FILES.slice(0,2)').map(file=>
    `https://huggingface.co/${spec.id}/resolve/${spec.revision}/${file}`);
  const modelItems=repairCaches.get('habla-ecuador-offline-models-v1');
  for(const url of partialFiles)modelItems.delete(url);
  const cacheDeletionsBefore=deletedCaches.length;
  let failSecond=true;
  const partialDownloads=[];
  repairCtx.fetch=async url=>{
    partialDownloads.push(url);
    if(failSecond&&url===partialFiles[1])throw new Error('Simulated network interruption');
    return {ok:true};
  };
  assert.equal(await repairNode('#offline-download').events.click(),false);
  assert.equal(repairRun('HablaOffline.ready'),false);
  assert.equal(modelItems.has(partialFiles[0]),true,'first downloaded file remains cached');
  assert.equal(modelItems.has(partialFiles[1]),false,'failed file is not marked cached');
  assert.equal(deletedCaches.length,cacheDeletionsBefore,'network interruption never deletes completed assets');
  assert.equal(repairStorage.get('saved-paper'),'PRIVATE USER DRAFT');
  assert.equal(repairRun('HablaOffline.shouldUse()'),true,'offline privacy selection persists');
  failSecond=false;
  assert.equal(await repairNode('#offline-download').events.click(),true);
  assert.deepEqual(partialDownloads,[partialFiles[0],partialFiles[1],partialFiles[1]],
    'the retry fetches only the missing file, not everything again');
  assert.equal(repairRun('HablaOffline.ready'),true);
  assert.equal(deletedCaches.length,cacheDeletionsBefore);


  // A stale service-worker shell must not be certified ready just because
  // its *older* cached asset list is complete. Do not delete any documents.
  let shellCache='habla-ecuador-v273';
  class FakeChannel {
    constructor(){
      this.port1={onmessage:null,close(){}};
      this.port2={deliver:data=>this.port1.onmessage?.({data}),close(){}};
    }
  }
  repairCtx.MessageChannel=FakeChannel;
  repairCtx.navigator.serviceWorker={
    ready:Promise.resolve(),
    controller:{postMessage:(data,ports)=>{
      assert.equal(data.type,'OFFLINE_SHELL_STATUS');
      ports[0].deliver({ready:true,cache:shellCache});
    }},
    addEventListener(){},removeEventListener(){}
  };
  const originalCacheCount=deletedCaches.length;
  assert.equal(await repairNode('#offline-download').events.click(),false,
    'old app shell cannot validate current model pack');
  assert.equal(repairRun('HablaOffline.ready'),false);
  assert.match(repairNode('#offline-status').textContent,/needs habla-ecuador-v275/);
  assert.equal(deletedCaches.length,originalCacheCount,'stale app shell does not delete model caches or drafts');
  shellCache='habla-ecuador-v275';
  assert.equal(await repairNode('#offline-download').events.click(),true);
  assert.equal(repairRun('HablaOffline.ready'),true,'matching app shell and both directions can validate');
  assert.equal(repairStorage.get('saved-paper'),'PRIVATE USER DRAFT');
  // A user-input length error is not broken model storage: do NOT delete,
  // restart or offer to repair a healthy pack.
  const priorWorker=repairWorkers.at(-1), priorDeletes=deletedCaches.length;
  failInput=true;
  await assert.rejects(repairRun('HablaOffline.translate("long passage","ec-en")'),e=>
    e.code==='offline_engine' && /too long/.test(e.message));
  assert.equal(repairRun('HablaOffline.ready'),true);
  assert.equal(repairRun('HablaOffline.repairNeeded'),false);
  assert.equal(priorWorker.terminated,false);
  assert.equal(deletedCaches.length,priorDeletes);
  failInput=false;
  // Model bytes may disappear after successful validation (storage eviction).
  // Failed model loading must offer explicit repair, with no online fallback
  // and no automatic cache deletion or private-draft loss.
  failModelLoad=true;
  await assert.rejects(repairRun('HablaOffline.translate("Private sentence","ec-en")'),e=>
    e.code==='offline_engine' && /Cached model missing/.test(e.message));
  assert.equal(repairRun('HablaOffline.ready'),false);
  assert.equal(repairRun('HablaOffline.repairNeeded'),true);
  assert.equal(repairNode('#offline-download').textContent,'Repair offline pack');
  assert.equal(priorWorker.terminated,true);
  assert.equal(deletedCaches.length,priorDeletes);
  assert.equal(repairStorage.get('saved-paper'),'PRIVATE USER DRAFT');
  assert.equal(repairRun('HablaOffline.shouldUse()'),true);
  assert.equal(repairFetches.length,13,'model failure cannot silently make a remote request');
  // Even if a user previously preferred online translation, a browser that
  // reports offline must use the offline path and fail locally if unavailable.
  repairNode('#offline-use').checked=false;
  repairNode('#offline-use').events.change();
  repairCtx.navigator.onLine=false;
  assert.equal(repairRun('HablaOffline.shouldUse()'),true);
  await assert.rejects(repairRun('HablaOffline.translate("My private phrase","ec-en")'),e=>e.code==='offline_engine'||e.code==='offline_pack');
  assert.equal(repairFetches.length,13);
  assert.equal(repairStorage.get('saved-paper'),'PRIVATE USER DRAFT');

  console.log('Offline checks passed: current shell validation, partial-cache repair, pinned-download guard, privacy, complete pack validation, both directions and upgrade retention.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
