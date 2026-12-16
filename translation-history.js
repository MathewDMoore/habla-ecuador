/* Device-local archive for completed everyday text translations. */
(function(root){
"use strict";
const KEY="habla-ecuador-translation-history-v1";
const DATABASE="habla-ecuador-translation-history";
const PAGE_SIZE=30,MAX_SOURCE=8000,MAX_TARGET=24000;
const $=s=>typeof document!=="undefined"?document.querySelector(s):null;
const clean=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase().trim();
const validLocale=s=>/^(?:en|es)-[A-Z]{2}$/.test(s);
function sanitize(item){
 if(!item||typeof item!=="object")return null;
 const {source,target,sourceLanguage,targetLanguage,date}=item;
 if(typeof source!=="string"||typeof target!=="string"||!source.trim()||!target.trim()
   ||source.length>MAX_SOURCE||target.length>MAX_TARGET
   ||!validLocale(sourceLanguage)||!validLocale(targetLanguage))return null;
 return {id:JSON.stringify([sourceLanguage,targetLanguage,source]),source,target,sourceLanguage,targetLanguage,
   date:typeof date==="string"&&!Number.isNaN(Date.parse(date))?new Date(date).toISOString():""};
}
function readLegacy(){
 try{
  const json=JSON.parse(localStorage.getItem(KEY)||"null");
  if(json?.version===1&&Array.isArray(json.items))
   return {enabled:json.enabled!==false,items:json.items.map(sanitize).filter(Boolean)};
 }catch{}
 return {enabled:true,items:[]};
}
function search(items,query,label=x=>x){
 const value=clean(query);
 if(!value)return items;
 return items.filter(item=>clean([item.source,item.target,item.date,
   item.sourceLanguage,item.targetLanguage,label(item.sourceLanguage),label(item.targetLanguage)].join(" ")).includes(value));
}
function transact(db,mode,run){
 return new Promise((resolve,reject)=>{
  const transaction=db.transaction(["entries","settings"],mode);
  transaction.onabort=()=>reject(transaction.error||new Error("History transaction aborted"));
  transaction.oncomplete=()=>resolve(result());
  const result=run(transaction.objectStore("entries"),transaction.objectStore("settings"))||(()=>undefined);
 });
}
async function openArchive(){
 const db=await new Promise((resolve,reject)=>{
  const request=indexedDB.open(DATABASE,1);
  request.onupgradeneeded=()=>{
   request.result.createObjectStore("entries",{keyPath:"id"});
   request.result.createObjectStore("settings");
  };
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(new Error("History database upgrade blocked"));
  request.onsuccess=()=>resolve(request.result);
 });
 db.onversionchange=()=>db.close();
 const legacy=readLegacy();
 await transact(db,"readwrite",(entries,settings)=>{
  const enabled=settings.get("autoSave");
  enabled.onsuccess=()=>{
   if(enabled.result!==undefined)return;
   // Legacy items are newest first. Write older duplicates first.
   for(const item of legacy.items.reverse())entries.put(item);
   settings.put(legacy.enabled,"autoSave");
  };
 });
 // Delete the legacy copy only after the migration transaction commits.
 try{localStorage.removeItem(KEY);}catch{}
 return db;
}
function create(tag,cls,text){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text!==undefined)el.textContent=text;
 return el;
}
function button(text,action){
 const el=create("button","history-action",text);el.type="button";
 if(action)el.dataset.historyAction=action;
 return el;
}
let state=readLegacy(),total=state.items.length,panel=null,list=null,searchBox=null,count=null,status=null,enabledControl=null,
  getCurrent=null,restore=null,languageLabel=x=>x,more=null,visible=PAGE_SIZE,archive=null,channel=null,bound=false;
function signal(message){
 if(status)status.textContent=message;
}
async function refresh(){
 const db=await archive;
 const includeRows=panel.open;
 const result=await transact(db,"readonly",(entries,settings)=>{
  const stored=includeRows?entries.getAll():entries.count(),enabled=settings.get("autoSave");
  return ()=>({enabled:enabled.result!==false,stored:stored.result});
 });
 state.enabled=result.enabled;
 total=includeRows?result.stored.length:result.stored;
 if(includeRows)state.items=result.stored.sort((a,b)=>b.date.localeCompare(a.date));
 redraw();
}
function storageError(){
 redraw();
 signal("History storage is unavailable on this device. / El almacenamiento del historial no está disponible en este dispositivo.");
}
async function commit(run){
 try{
  await transact(await archive,"readwrite",run);
  channel?.postMessage("changed");
  await refresh();
  return true;
 }catch{storageError();return false;}
}
async function addCurrent(entry,explicit=false){
 if(!entry||entry.purpose!=="everyday"||entry.music||entry.document||entry.incomplete){
  if(explicit)signal("Only completed everyday text translations can be saved here. / Solo se pueden guardar traducciones completas de texto cotidiano.");
  return;
 }
 const value=sanitize(entry);
 if(!value){
  if(explicit)signal("This passage exceeds the history entry size limit. / Este texto supera el límite de tamaño del historial.");
  return;
 }
 if(await commit((entries,settings)=>{
  const preference=settings.get("autoSave");
  preference.onsuccess=()=>{
   if(!explicit && preference.result===false)return;
   const previous=entries.get(value.id);
   previous.onsuccess=()=>{
    value.date=previous.result?.date ?? new Date().toISOString();
    entries.put(value);
   };
  };
 }) && explicit)signal("Saved on this device. / Guardado en este dispositivo.");
}
function queue(get){
 if(!archive)return;
 try{void addCurrent(get());}catch{}
}
let dateFormatter;
function dateLabel(date){
 if(!date)return "Date unknown / Fecha desconocida";
 try{
  dateFormatter??=new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"short"});
  return dateFormatter.format(new Date(date));
 }
 catch{return date;}
}
async function copyItem(item){
 const text=item.source+"\n\n"+item.target;
 try{
  await navigator.clipboard.writeText(text);
  signal("Source and translation copied. / Original y traducción copiados.");
 }catch{
  signal("Copy unavailable. Open this entry to select the text. / No se pudo copiar. Abre la entrada para seleccionar el texto.");
 }
}
function redraw(){
 if(!panel)return;
 enabledControl.checked=state.enabled;
 count.textContent=String(total);
 if(!panel.open)return;
 list.replaceChildren();
 const filtered=search(state.items,searchBox.value,languageLabel);
 more.hidden=filtered.length<=visible;
 if(!filtered.length){
  list.append(create("p","history-empty",state.items.length
   ?"No matching translations. / No hay traducciones que coincidan."
   :"No saved translations yet. / Todavía no hay traducciones guardadas."));
  return;
 }
 for(const item of filtered.slice(0,visible)){
  const article=create("article","history-entry");
  const top=create("div","history-entry-top");
  top.append(create("span","history-route",languageLabel(item.sourceLanguage)+" → "+languageLabel(item.targetLanguage)));
  top.append(create("time","history-date",dateLabel(item.date)));
  const original=create("p","history-original",item.source);
  const translation=create("p","history-translation",item.target);
  const actions=create("div","history-entry-actions");
  for(const [name,action] of [
    ["Open / Abrir","open"],["Copy both / Copiar ambos","copy"],["Delete / Borrar","delete"]]){
    const control=button(name,action);control.dataset.historyId=item.id;actions.append(control);
  }
  article.append(top,original,translation,actions);list.append(article);
 }
}
function bind(options={}){
 if(bound||!$("#shared-translation-workspace"))return;
 bound=true;
 state=readLegacy();
 total=state.items.length;
 archive=openArchive();
 getCurrent=options.getCurrent||(()=>null);
 restore=options.restore||(()=>{});
 languageLabel=options.languageLabel||languageLabel;
 panel=create("details","compact-info recent-history");
 panel.id="translation-history";
 const heading=create("summary","history-summary");
 heading.append(create("span",null,"🕘 History / Historial "));
 count=create("span","history-count","0");heading.append(count);
 const body=create("div","history-body");
 const caption=create("p","history-privacy",
  "Search all translations saved in this browser, including retained entries from earlier versions. History stays on this device. / Busca todas las traducciones guardadas en este navegador. El historial se conserva en este dispositivo.");
 const controls=create("div","history-controls");
 const switchLabel=create("label","history-toggle");
 enabledControl=document.createElement("input");enabledControl.type="checkbox";
 enabledControl.id="history-auto-save";enabledControl.checked=state.enabled;
 switchLabel.append(enabledControl,document.createTextNode(" Auto-save / Guardar automáticamente"));
 const save=button("Save current / Guardar actual","save");
 save.id="history-save-current";
 const clear=button("Clear all / Borrar todo","clear");clear.id="history-clear";
 const confirm=button("Confirm delete / Confirmar borrado","confirm");
 confirm.id="history-confirm-clear";confirm.hidden=true;
 const cancel=button("Cancel / Cancelar","cancel");cancel.id="history-cancel-clear";cancel.hidden=true;
 controls.append(switchLabel,save,clear,confirm,cancel);
 const searchLabel=create("label","history-search-label","Search / Buscar");
 searchBox=document.createElement("input");searchBox.id="history-search";
 searchBox.type="search";searchBox.autocomplete="off";
 searchBox.placeholder="Words or date (YYYY-MM-DD) / Palabras o fecha (AAAA-MM-DD)";
 searchBox.setAttribute("aria-label","Search saved translations / Buscar traducciones guardadas");
 searchLabel.append(searchBox);
 status=create("p","history-status");status.id="history-status";status.setAttribute("role","status");
 list=create("div","history-list");list.id="history-results";
 more=button("Show more / Mostrar más");more.id="history-show-more";
 body.append(caption,controls,searchLabel,status,list,more);
 panel.append(heading,body);
 $("#shared-translation-workspace").after(panel);
 searchBox.addEventListener("input",()=>{visible=PAGE_SIZE;redraw();});
 more.addEventListener("click",()=>{visible+=PAGE_SIZE;redraw();});
 enabledControl.addEventListener("change",async()=>{
  const enabled=enabledControl.checked;
  if(await commit((_,settings)=>{settings.put(enabled,"autoSave");}))
   signal(enabled ? "Automatic local saving enabled. / Guardado automático activado."
    : "Automatic saving disabled. Existing entries remain. / Guardado automático desactivado; se conservan las entradas.");
 });
 body.addEventListener("click",async event=>{
  const target=event.target.closest("[data-history-action]");
  if(!target)return;
  const action=target.dataset.historyAction;
  if(action==="save"){const entry=getCurrent();addCurrent(entry,true);return;}
  if(action==="clear"){
   confirm.hidden=false;cancel.hidden=false;clear.hidden=true;
   signal("This permanently deletes all saved translations on this device. / Esto borra todas las traducciones guardadas en este dispositivo.");return;
  }
  if(action==="cancel"){confirm.hidden=true;cancel.hidden=true;clear.hidden=false;signal("");return;}
  if(action==="confirm"){
   if(await commit(entries=>{entries.clear();}))signal("History cleared. / Historial borrado.");
   confirm.hidden=true;cancel.hidden=true;clear.hidden=false;return;
  }
  const item=state.items.find(row=>row.id===target.dataset.historyId);
  if(!item)return;
  if(action==="delete"){
   if(await commit(entries=>{entries.delete(item.id);}))signal("Entry deleted. / Entrada borrada.");
  }else if(action==="copy")void copyItem(item);
  else if(action==="open"){
   restore(item);
   panel.open=false;
   signal("Saved translation restored without a network request. / Traducción recuperada sin conexión.");
  }
 });
 if(typeof BroadcastChannel==="function"){
  channel=new BroadcastChannel(DATABASE);
  channel.onmessage=()=>{void refresh().catch(storageError);};
 }
 panel.addEventListener("toggle",()=>{if(panel.open)void refresh().catch(storageError);});
 redraw();
 void refresh().catch(storageError);
}
const api={search,bind,queue,get count(){return total;}};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.HablaTranslationHistory=api;
})(typeof window==="object"?window:globalThis);
