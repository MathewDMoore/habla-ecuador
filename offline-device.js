/* The downloaded pack contains public model files, never document text. */
const HablaOffline = (() => {
  const RUNTIME_CACHE = "habla-ecuador-offline-runtime-v1";
  const MODEL_CACHE = "habla-ecuador-offline-models-v1";
  const BASE = "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/";
  const RUNTIME = [BASE + "transformers.min.js", BASE + "ort-wasm-simd.wasm", BASE + "ort-wasm.wasm"];
  // Transformers.js 2.17.2 needs its v2-era ONNX exports. The July 2025
  // upstream commits (4b002a4 / eadfd7c) were explicitly updated for v3.
  // Pin revisions from before that migration so the two directions use
  // compatible quantized encoder/merged-decoder files.
  const MODELS = {
    "en-ec": {id:"Xenova/opus-mt-en-es", revision:"7f9967ec100dbebf95ad46d3e6db787f2ca35922"},
    "ec-en": {id:"Xenova/opus-mt-es-en", revision:"758083814bae1e4500a0d9661cd031820837e592"}
  };
  const FILES = ["config.json", "tokenizer.json", "tokenizer_config.json", "onnx/encoder_model_quantized.onnx", "onnx/decoder_model_merged_quantized.onnx"];
  let onlineConfirmed = false;
  let ready = false, enabled = false, worker, serial = 0, installing = null, validating = null, startup = null;
  // A complete cache can still contain corrupted or incompatible model bytes.
  // Never mark it valid from file presence alone, and never delete other app data.
  let repairNeeded = false;
  // Match the cached app release instead of leaving the worker on an older build.
  const workerVersion = document.currentScript?.src?.match(/\?[^#]*/)?.[0] || "?v=286";
  const releaseBuild = /(?:\?|&)v=(\d+)/.exec(workerVersion)?.[1] || "286";
  const expectedShellCache = `habla-ecuador-v${releaseBuild}`;
  const pending = new Map();
  const fail = (code, message) => Object.assign(new Error(message), {code});
  function supportProblem() {
    if (!globalThis.caches || typeof Worker === "undefined" || typeof WebAssembly === "undefined") return "This device does not provide the storage or engine needed for this offline pack.";
    return "";
  }
  function deadline(promise, ms, message) {
    let timer;
    return Promise.race([promise, new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),ms);})]).finally(()=>clearTimeout(timer));
  }
  async function controllingWorker() {
    if (!navigator.serviceWorker) throw new Error(supportProblem());
    await deadline(navigator.serviceWorker.ready,15000,"Offline setup has not finished. Reload while connected, then retry.");
    if (navigator.serviceWorker.controller) return navigator.serviceWorker.controller;
    let changed;
    try {
      await deadline(new Promise(resolve=> {
        changed=()=> { if(navigator.serviceWorker.controller) resolve(); };
        navigator.serviceWorker.addEventListener("controllerchange",changed);
        changed();
      }),5000,"Reload this page, then download or validate the pack.");
    } finally {navigator.serviceWorker.removeEventListener("controllerchange",changed);}
    return navigator.serviceWorker.controller;
  }
  async function checkShell(controller) {
    const channel=new MessageChannel();
    try {
      return await deadline(new Promise((resolve,reject)=> {
        channel.port1.onmessage=({data})=>{
          if (data?.ready && data.cache===expectedShellCache) return resolve(true);
          const mismatch=data?.cache && data.cache!==expectedShellCache;
          reject(new Error(mismatch
            ? `The active offline app cache is from ${data.cache}, but this app needs ${expectedShellCache}. Close and reopen Habla while connected; your drafts are preserved.`
            : "App files or dictionary data are incomplete. Reload while connected and retry."));
        };
        controller.postMessage({type:"OFFLINE_SHELL_STATUS"},[channel.port2]);
      }),8000,"The app cache needs an update. Reload while connected and retry.");
    } finally {channel.port1.close();channel.port2.close();}
  }
  let reportedReadiness = false;
  function updateModeBadge() {
    const badge = document.querySelector("#translation-engine-badge");
    if (badge) badge.textContent = shouldUse() ? (ready ? "On device · validated" : supportProblem() ? "On-device unavailable" : validating ? "Validating offline pack" : "On-device pack needed") : navigator.onLine === false ? "Offline" : onlineConfirmed ? "Online service · confirmed" : "Connection detected · online preferred";
    if (reportedReadiness !== ready) {
      reportedReadiness = ready;
      document.dispatchEvent?.(new Event("habla-alternatives-changed"));
    }
  }
  const status = text => { const node = document.querySelector("#offline-status"); if (node) node.textContent = text; const button=document.querySelector("#offline-download"); if(repairNeeded && button && !button.disabled) button.textContent="Repair offline pack"; updateModeBadge(); };
  // The model pack contains public, version-pinned files only, not user text.
  const modelFiles=()=>Object.values(MODELS).flatMap(model =>
    FILES.map(file=>`https://huggingface.co/${model.id}/resolve/${model.revision}/${file}`));
  async function inspectPack(includeObsolete=false) {
    const modelUrls = modelFiles();
    const total = RUNTIME.length + modelUrls.length;
    if (!globalThis.caches) return {cached:0,total,obsolete:false};
    const runtime = await caches.open(RUNTIME_CACHE), models = await caches.open(MODEL_CACHE);
    const responses = await Promise.all([...RUNTIME.map(url => runtime.match(url)),
      ...modelUrls.map(url => models.match(url))]);
    const cached = responses.filter(response => response?.ok).length;
    const obsolete = includeObsolete && cached < total && typeof models.keys === "function"
      && (await models.keys()).some(isObsoleteModelFile);
    return {cached,total,obsolete};
  }
  async function checkPack() {
    const {cached,total} = await inspectPack();
    return cached === total;
  }
  // The previous release cached upstream v3 model exports under the same
  // cache name. A newer compatible pack can exceed iPhone storage if we keep
  // both copies. On an explicit Download/Repair tap ONLY, discard those exact
  // obsolete public model URLs, retaining compatible partial downloads, saved
  // texts, and every other cache. Never prune while offline.
  const OBSOLETE_REVISIONS = [
    "Xenova/opus-mt-en-es/resolve/4b002a4c7edd54a7ced58877258b87f7efd3f892/",
    "Xenova/opus-mt-es-en/resolve/eadfd7c658a9d8929ac3b8e996b68a68e2c7d480/"
  ];
  function isObsoleteModelFile(request) {
    const url=typeof request==="string"?request:request.url;
    return OBSOLETE_REVISIONS.some(revision=>url.startsWith("https://huggingface.co/"+revision));
  }
  async function pruneObsoleteModelFiles() {
    if (navigator.onLine === false) return 0;
    const modelCache=await caches.open(MODEL_CACHE);
    if (typeof modelCache.keys!=="function") return 0;
    let removed=0;
    for (const request of await modelCache.keys()) {
      if (isObsoleteModelFile(request) && await modelCache.delete(request)) removed++;
    }
    if (removed) status(`Removed ${removed} incompatible public model files to free space. Saved translations and remaining downloads were kept.`);
    return removed;
  }
  // pipeline() may not request every expected asset. Cache each public,
  // pinned model file explicitly, and resume any intact partial download.
  async function stageAssets(cacheName,urls,label){
    const cache=await caches.open(cacheName);
    for(let i=0;i<urls.length;i++){
      const url=urls[i];
      if((await cache.match(url))?.ok)continue;
      if(navigator.onLine===false)throw new Error("Reconnect to finish downloading public offline files. No text was uploaded.");
      status(`Downloading ${label} ${i+1}/${urls.length}… Only public model files; no text is uploaded.`);
      let response;
      try{response=await fetch(url,{cache:"no-store"});}
      catch(error){throw new Error(`Could not download ${label} file ${i+1}/${urls.length}. Completed files are retained. ${error?.message||""}`);}
      if(!response?.ok||response.type==="opaque")
        throw new Error(`Could not download ${label} file ${i+1}/${urls.length} (HTTP ${response?.status||"unavailable"}). Completed files are retained.`);
      try{await cache.put(url,response);}
      catch(error){
        const storage=error?.name==="QuotaExceededError"?" Insufficient browser storage.":"";
        throw new Error(`Could not store ${label} file ${i+1}/${urls.length}.${storage} ${error?.message||""}`);
      }
    }
  }
  function restartWorker(message="Offline engine restarted before repair.") {
    for (const request of pending.values()) {
      clearTimeout(request.timer);
      request.reject(fail("offline_engine",message));
    }
    pending.clear();
    if(worker) {worker.terminate();worker=null;}
  }
  function call(type, payload = {}) {
    if (!worker) {
      worker = new Worker("offline-worker.js" + workerVersion);
      worker.onmessage = ({data}) => {
        if (data.type === "progress") { status(data.message); return; }
        const request = pending.get(data.id);
        if (!request) return;
        pending.delete(data.id);
        clearTimeout(request.timer);
        if (data.error) {
          request.reject(fail("offline_engine", data.error));
          // A model may be evicted or break *after* earlier validation.
          // Recoverable input errors must NOT erase a healthy model cache.
          // A real model-load failure requires explicit user-initiated repair.
          if (["translate","alternatives"].includes(request.type) && data.errorCode==="offline_model_load") {
            ready=false;
            repairNeeded=true;
            restartWorker("The offline model could not load; your text is preserved.");
            status("Offline model failed to load. Tap Repair offline pack while connected.");
          }
        } else request.resolve(data.result);
      };
      worker.onerror = () => {
        ready = false;
        repairNeeded = true;
        restartWorker("The on-device engine could not start.");
        status("On-device engine stopped. Tap Repair offline pack while connected.");
      };
    }
    const id = ++serial;
    return new Promise((resolve, reject) => {
      const timer=setTimeout(()=> {
        ready=false;
        repairNeeded=true;
        restartWorker("The on-device engine timed out. Your text is kept; retry after repairing.");
        status("On-device engine timed out. Tap Repair offline pack while connected.");
      },type === "install" ? 900000 : type === "validate" ? 600000 : 180000);
      pending.set(id, {resolve, reject, timer, type});
      try {worker.postMessage({id, type, ...payload});}
      catch(error){clearTimeout(timer);pending.delete(id);reject(fail("offline_engine",error.message));}
    });
  }
  async function validate(controller) {
    if (validating) return validating;
    ready=false;
    validating=(async()=> {
      status("Validating downloaded files, app cache and both translation directions… No user text is used.");
      if (!await checkPack()) throw new Error("The pack is incomplete. Connect and tap Download offline pack.");
      if (navigator.serviceWorker) await checkShell(controller || await controllingWorker());
      // Broken model bytes can return HTTP 200 in Cache Storage. Treat only
      // actual, cache-only inference in both directions as proof of readiness.
      let result;
      try {
        result=await call("validate");
        if (result?.directions !== 2) throw new Error("Both translation directions could not be validated.");
      } catch(error) {
        repairNeeded=true;
        throw error;
      }
      ready=true;
      repairNeeded=false;
      status(navigator.serviceWorker ? "Offline pack validated in both directions. App and dictionary files are cached. Confirm offline reopening once in airplane mode." : "Offline pack validated in both directions. Translation works on this device while Habla is open. Reopening Habla may require a connection.");
    })().finally(()=> {validating=null;});
    updateModeBadge();
    return validating;
  }
  function install() {
    if (!installing) installing = installPack().finally(() => { installing = null; });
    return installing;
  }
  async function installPack() {
    const button = document.querySelector("#offline-download");
    button.disabled = true;
    try {
      const problem=supportProblem();
      if (problem) throw new Error(problem);
      // First-time iPhone installations can download before a controlling
      // service worker exists. Check app-shell readiness after saving files.
      const complete=await checkPack();
      // Explicit click only: if validation previously failed despite all
      // expected files being present, replace ONLY Habla's model/runtime
      // caches, never saved texts, drafts, other apps, or the app shell.
      const replacing=repairNeeded;
      if(replacing) {
        // Clear damaged public files only once. If the replacement download
        // is interrupted, its new intact files survive the next retry.
        if(navigator.onLine===false)throw new Error("Connect before repairing the offline pack. Your text stays on this device.");
        status("Repairing damaged offline model and engine caches. This downloads the pack again; no text is uploaded.");
        restartWorker();
        await caches.delete(MODEL_CACHE);
        await caches.delete(RUNTIME_CACHE);
        repairNeeded=false;
      }
      if (replacing || !complete) {
        if (navigator.onLine === false) throw new Error("Connect to download or repair the pack first.");
        await pruneObsoleteModelFiles();
        await stageAssets(RUNTIME_CACHE,RUNTIME,"offline engine");
        await stageAssets(MODEL_CACHE,modelFiles(),"Spanish/English model");
        await call("install");
        if(!await checkPack())throw new Error("Some offline model files were not retained. Retry the download; your source text is kept.");
      }
      const controller=navigator.serviceWorker ? await controllingWorker() : null;
      await validate(controller);
      document.querySelector("#offline-use").checked = enabled;
      try {await navigator.storage?.persist?.();} catch {}
      return true;
    } catch (error) {
      ready=false;
      const reason=error?.name==="QuotaExceededError" || /quotaexceeded|storage quota|not enough space/i.test(error?.message||"")
        ? "Browser storage is full or its quota was exceeded. Free some device storage, keep any saved drafts, then retry the offline download."
        : (error.message || "Download interrupted; retry to continue.");
      status("Offline pack not ready. " + reason);
      return false;
    } finally {
      button.disabled=false;
      button.textContent=supportProblem() ? "Check offline support"
        : repairNeeded ? "Repair offline pack"
        : ready ? "Validate offline pack" : "Download / validate offline pack";
    }
  }
  async function prepare() {
    if (startup) await startup;
    return ready || await install();
  }
  function shouldUse() {
    // Never attempt remote translation when the browser reports offline,
    // even if local files are missing. The caller receives offline_pack
    // rather than a deceptive remote-service request.
    return enabled || navigator.onLine === false;
  }
  async function translate(text, way, operation="translate") {
    try {
      if (startup) await startup;
      if (validating) await validating;
    } catch(error) {
      throw fail("offline_engine","The offline pack failed startup validation. " +
        (error?.message||"Use Repair offline pack while connected; your text is preserved."));
    }
    if (!ready && !supportProblem() && await checkPack()) {
      try { await validate(); }
      catch (error) { throw fail("offline_engine", "The downloaded pack could not start: " + error.message); }
    }
    if (supportProblem()) throw fail("offline_unsupported", supportProblem());
    if (!ready) throw fail("offline_pack", "The offline pack is incomplete or unavailable in this app. Your text is kept.");
    return call(operation, {text, way});
  }
  function bind() {
    if (startup) return startup;
    startup = initialize().finally(() => { startup = null; });
    return startup;
  }
  async function initialize() {
    const button = document.querySelector("#offline-download"), checkbox = document.querySelector("#offline-use");
    if (!button || !checkbox) return;
    button.addEventListener("click", install);
    try { enabled = localStorage.getItem("habla-ecuador-offline-only-v2") === "yes"; } catch {}
    checkbox.checked = enabled;
    updateModeBadge();
    globalThis.addEventListener?.("online",()=>{onlineConfirmed=false;updateModeBadge();});
    globalThis.addEventListener?.("offline",()=>{onlineConfirmed=false;updateModeBadge();});
    checkbox.addEventListener("change", () => {
      enabled = checkbox.checked;
      try { localStorage.setItem("habla-ecuador-offline-only-v2", enabled ? "yes" : "no"); } catch {}
      const problem = supportProblem();
      status(problem ? (enabled ? problem + " On-device only is active." : "Online translation selected. " + problem) : enabled ? (ready ? "On-device translation selected. New text stays on this device." : "Download the pack first. No text will be sent to the online service in this mode.") : "Online service selected. Downloaded models remain available offline.");
    });
    const problem=supportProblem();
    if (problem) {button.disabled=true;button.textContent="Offline pack unavailable here";status(problem);return;}
    let pack;
    try {pack=await inspectPack(true);}
    catch {
      status("Habla could not read offline storage. Reopen this copy of Habla and try again.");
      return;
    }
    if (pack.cached === pack.total) {
      button.textContent="Validate offline pack";
      // Reuse retained files automatically, including after a cold app launch.
      // A denied persistence request never discards the pack.
      try {await navigator.storage?.persist?.();} catch {}
      button.disabled=true;
      try {await validate();}
      catch(error){
        status(repairNeeded
          ? `Downloaded files are present, but validation failed. Tap Repair offline pack while connected to replace only the offline model and engine files. ${error.message}`
          : `App files or offline pack are not ready. ${error.message}`);
      }
      finally {
        button.disabled=false;
        button.textContent=repairNeeded ? "Repair offline pack" : ready ? "Validate offline pack" : "Download / validate offline pack";
      }
    } else if (pack.obsolete || pack.cached || enabled) {
      button.textContent=pack.obsolete ? "Update offline pack" : pack.cached ? "Resume offline pack" : "Download offline pack";
      const previous=pack.obsolete ? "Files from an older offline pack are still here. This version needs updated model files. " : "";
      const retained=pack.cached ? " Compatible files are kept when you continue." : "";
      const privacy=enabled ? " On-device only is enabled." : "";
      status(`${previous}${pack.cached} of ${pack.total} required offline files are available in this copy of Habla. Tap ${button.textContent} while connected.${retained}${privacy}`);
    }
  }
  return {reportOnlineSuccess(){onlineConfirmed=true;updateModeBadge();}, reportOnlineFailure(){onlineConfirmed=false;updateModeBadge();}, get busy(){return installing || Boolean(validating) || pending.size > 0;}, get ready(){return ready;}, get repairNeeded(){return repairNeeded;}, get onDeviceOnly(){return enabled;}, canPrepare:()=>!supportProblem(), prepare, bind, shouldUse, translate, alternatives:(text,way)=>translate(text,way,"alternatives"), checkPack, pruneObsoleteModelFiles, RUNTIME, RUNTIME_CACHE, MODEL_CACHE, MODELS, FILES};
})();

