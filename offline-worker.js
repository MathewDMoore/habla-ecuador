/* Quantized Marian/OPUS models. Only pack installation allows model downloads. */
// Both revisions predate upstream Transformers.js v3 ONNX model migrations;
// the local inference runtime remains pinned to @xenova/transformers 2.17.2.
const MODELS = {
  "en-ec": {id:"Xenova/opus-mt-en-es", revision:"7f9967ec100dbebf95ad46d3e6db787f2ca35922"},
  "ec-en": {id:"Xenova/opus-mt-es-en", revision:"758083814bae1e4500a0d9661cd031820837e592"}
};
const BASE = "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/";
let runtime, active, activeWay, queue = Promise.resolve(), downloadsAllowed = false;
const networkFetch = self.fetch.bind(self);
// Installation may fetch only publicly pinned model assets. It must not
// accidentally permit arbitrary requests while a model is being installed.
// Actual translations (including optional files and WASM) are cache-only.
function permittedModelDownload(request) {
  try {
    const name=typeof request==="string" ? request : request?.url||request?.href||String(request);
    const url=new URL(name);
    if(url.origin!=="https://huggingface.co" || url.search || url.hash)return false;
    return Object.values(MODELS).some(model=>{
      const prefix=`/${model.id}/resolve/${model.revision}/`;
      const file=url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : "";
      return file.length>0 && file.split("/").every(part=>/^[A-Za-z0-9_.-]+$/.test(part) && part!=="." && part!=="..");
    });
  } catch {return false;}
}
self.fetch = async (request, options) => {
  if (downloadsAllowed && permittedModelDownload(request)) return networkFetch(request, options);
  for (const name of ["habla-ecuador-offline-models-v1", "habla-ecuador-offline-runtime-v1"]) {
    const hit = await (await caches.open(name)).match(request);
    if (hit) return hit;
  }
  return new Response(null, {status:404});
};
async function load(way, installing = false) {
  downloadsAllowed = installing;
  if (!MODELS[way]) throw new Error("Unsupported translation direction.");
  if (!runtime) {
    const cached = await (await caches.open("habla-ecuador-offline-runtime-v1")).match(BASE + "transformers.min.js");
    if (!cached?.ok) throw new Error("Download the offline engine before translating.");
    const moduleURL = URL.createObjectURL(new Blob([await cached.arrayBuffer()], {type:"text/javascript"}));
    try { runtime = await import(moduleURL); }
    finally { URL.revokeObjectURL(moduleURL); }
    runtime.env.allowLocalModels = false;
    runtime.env.useBrowserCache = false;
    runtime.env.useCustomCache = true;
    runtime.env.customCache = await caches.open("habla-ecuador-offline-models-v1");
    runtime.env.backends.onnx.wasm.numThreads = 1;
    runtime.env.backends.onnx.wasm.proxy = false;
    runtime.env.backends.onnx.wasm.wasmPaths = BASE;
  }
  // v2 requires allowLocalModels with local_files_only, even for browser cache.
  runtime.env.allowLocalModels = !installing;
  runtime.env.allowRemoteModels = installing;
  if (activeWay === way) return active;
  if (active) { await active.dispose(); active = null; activeWay = null; }
  const model = MODELS[way];
  active = await runtime.pipeline("translation", model.id, {
    quantized:true, revision:model.revision, local_files_only:!installing,
    progress_callback: installing ? progress => {
      if (progress.status === "progress") self.postMessage({type:"progress", message:`Downloading ${way === "ec-en" ? "Spanish → English" : "English → Spanish"}: ${progress.file.split("/").pop()} ${Math.round(progress.progress || 0)}%. Keep this page open.`});
    } : undefined
  });
  activeWay = way;
  return active;
}
async function handle(message) {
  if (message.type === "install") {
    try {
      // A prior partially completed installation may have a live pipeline for
      // one direction even while model files are missing. Do not short-circuit
      // the resumed download through activeWay === way.
      if(active) {await active.dispose();active=null;activeWay=null;}
      for (const way of Object.keys(MODELS)) await load(way, true);
      return true;
    } finally {
      downloadsAllowed = false;
      if (runtime) { runtime.env.allowRemoteModels = false; runtime.env.allowLocalModels = true; }
    }
  }
  if (message.type === "validate") {
    // These generic probes are generated here, never taken from user documents.
    // load(..., false) and the fetch guard prohibit network requests.
    for (const [way,text] of [["en-ec","The house is small."],["ec-en","La casa es pequeña."]]) {
      const engine=await load(way,false);
      const output=await engine(text,{max_new_tokens:64,num_beams:1});
      const result=output[0]?.translation_text;
      if(typeof result !== "string" || !result.trim() || result.trim().toLowerCase() === text.toLowerCase()) throw new Error("The cached model did not produce a translation in both directions. Retry the download.");
      const expected=way === "en-ec" ? "casa" : "house";
      if(!result.toLowerCase().includes(expected)) throw new Error("The cached model failed its translation smoke check. Retry the download.");
    }
    return {directions:2};
  }
  if (message.type !== "translate" && message.type !== "alternatives") throw new Error("Unknown offline request.");
  let engine;
  try { engine = await load(message.way); }
  catch(error) {
    // Distinguish a broken/evicted model from invalid user input.
    const fault=new Error("The cached offline model could not load. " + (error?.message||""));
    fault.code="offline_model_load";
    throw fault;
  }
  const tokens = await engine.tokenizer(message.text);
  if (tokens.input_ids.dims.at(-1) > 500) throw new Error("This segment is too long for the offline model. Shorten the section and retry.");
  if (message.type === "alternatives") {
    if (tokens.input_ids.dims.at(-1) > 120) throw new Error("Alternative generation is limited to short passages.");
    // Separate, bounded inference: the primary translation is not replaced.
    const outputs = await engine(message.text,{max_new_tokens:192,num_beams:4,num_return_sequences:4,early_stopping:true});
    const choices=[];
    for(const item of outputs){
      const value=item?.translation_text?.trim();
      if(!value || choices.includes(value))continue;
      const candidateTokens=await engine.tokenizer(value);
      if(candidateTokens.input_ids.dims.at(-1)<190)choices.push(value);
    }
    return choices;
  }
  const output = await engine(message.text, {max_new_tokens:512, num_beams:1});
  const result = output[0]?.translation_text;
  if (typeof result !== "string" || !result.trim()) throw new Error("The on-device model returned no translation.");
  const translatedTokens = await engine.tokenizer(result);
  if (translatedTokens.input_ids.dims.at(-1) >= 510) throw new Error("The offline model reached its output limit. Shorten the section and retry.");
  return result;
}
self.onmessage = ({data}) => {
  queue = queue.then(async () => {
    try { self.postMessage({id:data.id, result:await handle(data)}); }
    catch (error) { self.postMessage({
      id:data.id,
      error:error.message || "On-device translation failed.",
      errorCode:error.code || null
    }); }
  });
};
