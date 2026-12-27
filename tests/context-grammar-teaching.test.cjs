const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {catalog}=require('../quick-lessons.js');
const lessonIds=['time-context','who-prepositions','ir-irse','future-when'];
for (const locale of ['es-EC','en-US','en-GB']){
 const entries=catalog[locale];
 assert.equal(new Set(entries.map(x=>x.id)).size,entries.length);
 for(const id of lessonIds){
  const item=entries.find(x=>x.id===id);
  assert.ok(item,locale+' '+id);
  assert.equal(item.examples.length,item.situations.length);
  assert.equal(item.checks.length,item.situations.length);
  assert.equal(item.explanation.split('|').length%2,1);
  for(const [i,c] of item.checks.entries()){
   assert.ok(c.options.includes(c.answer),id+' '+i);
   assert.equal(new Set(c.options).size,c.options.length);
   assert.deepEqual(item.examples[i],[item.situations[i].phrase,item.situations[i].meaning]);
  }
  assert.ok(item.sources.every(s=>s.url.startsWith('https://')));
 }
}
for(const id of lessonIds){
 const es=catalog['es-EC'].find(x=>x.id===id),en=catalog['en-US'].find(x=>x.id===id);
 assert.deepEqual(en.examples,es.examples.map(([a,b])=>[b,a]));
}
// Exercise the actual app phrase lookup, with unrelated evidence and cultural
// layers stubbed. This is not an end-to-end renderer or provider test.
const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
const extract=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)));
const context=vm.createContext({matchEvidenceExample:()=>null,culturalExpressions:[],direction:'en-ec'});
vm.runInContext(extract('const phrases = [','const APP_VERSION')+extract('const normalize = value =>',';\n')+';'+extract('function containsWholePhrase(','function matchEvidenceExample(')+extract('function matchPhrase(','function escapeRegExp(')+';this.lookup=matchPhrase;',context);
const samples=[
  [
    "I have time tomorrow.",
    "Tengo tiempo mañana."
  ],
  [
    "What time does the class start?",
    "¿A qué hora empieza la clase?"
  ],
  [
    "It's time to get up.",
    "Es hora de levantarse."
  ],
  [
    "How many times did you call?",
    "¿Cuántas veces llamaste?"
  ],
  [
    "Whose keys are these?",
    "¿De quién son estas llaves?"
  ],
  [
    "Who are you having lunch with?",
    "¿Con quién vas a almorzar?"
  ],
  [
    "Who is this message for?",
    "¿Para quién es este mensaje?"
  ],
  [
    "I'm going to the library.",
    "Voy a la biblioteca."
  ],
  [
    "I'm leaving the library now.",
    "Ya me voy de la biblioteca."
  ],
  [
    "We're leaving for Quito.",
    "Nos vamos a Quito."
  ],
  [
    "They left yesterday.",
    "Se fueron ayer."
  ]
];
for(const [en,es] of samples){
 const p=context.lookup(en,'en-ec');
 assert.equal(p.natural,es); assert.equal(context.lookup(es,'ec-en').en,en);
 assert.equal(p.exactMatch,true);assert.equal(p.sharedSpanish,true);
 assert.ok(p.sourceUrls.every(x=>x.startsWith('https://')));
 assert.ok(p.alternatives.es[0].text!==es);
 assert.ok(p.alternatives.en[0].text!==en);
 assert.notEqual(context.lookup(en+' Then we talked.','en-ec')?.en,en);
}
assert.notEqual(context.lookup('Who did you do it for?','en-ec')?.en,'Who is this message for?');
assert.equal(context.lookup('Gracias.','ec-en').en,'Thank you.');
console.log('4 bilingual grammar topics; 45 locale-specific lesson checks; 11 exact phrase pairs and scoped alternatives passed.');
