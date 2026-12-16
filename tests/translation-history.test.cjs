const assert=require("node:assert/strict");
const {search}=require("../translation-history.js");
const items=Array.from({length:65},(_,index)=>({
 source:index===64 ? "¿Cómo estás?" : "Example "+index,
 target:index===64 ? "How are you?" : "Ejemplo "+index,
 sourceLanguage:"es-EC",targetLanguage:"en-US",
 date:index===64 ? "2025-02-03T21:00:00.000Z" : "2026-11-05T21:00:00.000Z"
}));
assert.equal(search(items,"").length,65);
for(const query of ["como","HOW are","2025-02-03"])
 assert.deepEqual(search(items,query),[items[64]],query);
assert.equal(search(items,"Ecuador",code=>code==="es-EC"?"Ecuadorian Spanish":code).length,65);
assert.equal(search(items,"<script>").length,0);
console.log("History search covers the entire archive, both languages, language labels and saved dates.");
