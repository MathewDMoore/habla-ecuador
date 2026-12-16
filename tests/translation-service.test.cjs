const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map();
function element(selector){if(!elements.has(selector))elements.set(selector,{value:'',textContent:'',hidden:false,dataset:{},children:[],replaceChildren(){this.children=[];},append(child){this.children.push(child);},classList:{toggle(){},add(){},remove(){}},setAttribute(){},removeAttribute(){}});return elements.get(selector);}
let handler,requests=[];
const context=vm.createContext({console,setTimeout,clearTimeout,AbortController,
 document:{querySelector:element,addEventListener(){},createElement:()=>({textContent:'',get innerHTML(){return this.textContent.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');},set innerHTML(v){this.value=v;}})},
 localStorage:{getItem:()=>null,setItem(){}},navigator:{onLine:true},
 fetch:async(url,options)=>{const text=new URL(url).searchParams.get('q');requests.push(text);assert.ok(Buffer.byteLength(text)<=500);return handler(text,options);}
});
for(const file of ['research-reference.js','regional-vocabulary.js','spanish-context.js','language-community-terms.js','app.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context);
const run=code=>vm.runInContext(code,context);
const ok=text=>({ok:true,status:200,json:async()=>({responseStatus:200,responseData:{translatedText:text}})});
const fresh=()=>{requests=[];run('translationChunkCache.clear()');};
async function main(){
 const dialogue=[
  "Hoy me tocó camellar bastante. ¿Y a ti cómo te fue?",
  "Mateo — Estuve trabajando desde temprano. Terminamos tarde porque había mucha gente.",
  "Amigo — ¿Y ahora qué tienes ganas de hacer?",
  "Mateo — Quiero caminar un rato y después descansar. ¿Me acompañas?"
 ].join("\n");
 const expectedParts=[
  ["Hoy me tocó trabajar bastante.", "I had to work quite a lot today."],
  ["¿Y a ti cómo te fue?", "How did your day go?"],
  ["Estuve trabajando desde temprano. Terminamos tarde porque había mucha gente.", "I was working from early this morning. We finished late because there were a lot of people."],
  ["¿Y ahora qué tienes ganas de hacer?", "And what do you feel like doing now?"],
  ["Quiero caminar un rato y después descansar.", "I want to walk for a while and then rest."]
 ];
 const expectedDialogue=[
  expectedParts[0][1]+" "+expectedParts[1][1],
  "Mateo — "+expectedParts[2][1],
  "Amigo — "+expectedParts[3][1],
  "Mateo — "+expectedParts[4][1]+" Will you join me?"
 ].join("\n");
 const translations=new Map(expectedParts);
 context.dialogue=dialogue;
 handler=async text=>{assert.ok(translations.has(text),text);return ok(translations.get(text));};
 run('sourceLanguage="es-EC";targetLanguage="en-US";direction="ec-en";');
 for(const onDevice of [false,true]){
  fresh();
  const deviceRequests=[];
  context.HablaOffline={shouldUse:()=>onDevice,translate:async text=>{
   deviceRequests.push(text);
   assert.ok(translations.has(text),text);
   return translations.get(text);
  }};
  element('#translator-input').value=dialogue;
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,expectedDialogue);
  assert.equal(element('#translator-input').value,dialogue);
  assert.deepEqual(onDevice?deviceRequests:requests,expectedParts.map(([spanish])=>spanish));
  assert.deepEqual(onDevice?requests:deviceRequests,[]);
 }
 context.HablaOffline=undefined;
 fresh();
 run('sourceLanguage="es-EC";targetLanguage="en-US";direction="ec-en";');
 const reproduction = 'Hoy me tocó camellar bastante. ¿Y a ti cómo te fue?';
 const reproductionSegments = ['Hoy me tocó trabajar bastante.', '¿Y a ti cómo te fue?'];
 handler=async text=>ok(new Map([
  [reproductionSegments[0], 'I had to work quite a lot today.'],
  [reproductionSegments[1], 'How did your day go?']
 ]).get(text));
 element('#translator-input').value=reproduction;
 await run('renderTranslation()');
 assert.equal(element('#natural-result').textContent,'I had to work quite a lot today. How did your day go?');
 assert.equal(element('#translator-input').value,reproduction);
 assert.deepEqual(requests,reproductionSegments);
 fresh();
 const steady='Little by little, you go far.';
 const spanishProverb='Poco a poco, se llega lejos.';
 for(const [source,target,firstAlternative] of [
  ['en-US','es-EC','Paso a paso se llega lejos.'],
  ['en-GB','es-BO','Poco a poco se anda lejos.']
 ]){
  run(`sourceLanguage=${JSON.stringify(source)};targetLanguage=${JSON.stringify(target)};direction="en-ec";`);
  element('#translator-input').value=steady;
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,spanishProverb);
  assert.equal(element('#translator-input').value,steady);
  assert.match(element('#translation-result .result-label').textContent,/reviewed proverb/);
  const choices=run('translationWordingAlternatives()');
  assert.equal(choices[0].text,firstAlternative);
  assert.equal(choices.length,3);
  assert.ok(choices.every(choice=>choice.equivalent && choice.references.length));
  assert.match(choices.find(choice=>choice.text.startsWith('Con paciencia')).label,/Editorial paraphrase/);
 }
 for(const target of ['en-US','en-GB']){
  run(`sourceLanguage="es-BO";targetLanguage=${JSON.stringify(target)};direction="ec-en";`);
  element('#translator-input').value='POCO A POCO SE LLEGA LEJOS!';
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,'Slow and steady wins the race.');
  assert.ok(run('translationWordingAlternatives().some(choice=>choice.comparisonOnly && choice.lang==="es-BO")'));
 }
 assert.equal(await run('requestGeneralTranslation("Little by little, you go far.","en-ec",{source:"en-US",target:"es-BO",onDevice:true})'),spanishProverb);
 assert.equal(requests.length,0,'reviewed proverbs work with neither engine');
 for(const text of ['"Poco a poco se llega lejos."','¿Poco a poco se llega lejos?','Poco a poco se llega lejos en carretera.']){
  assert.equal(run(`HablaSpanishContext.reviewedProverb(${JSON.stringify(text)},{source:"es-EC",target:"en-US"})`),null);
 }
 assert.equal(run('HablaSpanishContext.reviewedProverb("Poco a poco se llega lejos",{source:"es-EC",target:"en-US",purpose:"academic"})'),null);
 assert.equal(run('HablaSpanishContext.reviewedProverb("Poco a poco se llega lejos",{source:"es-MX",target:"en-US"})'),null);

 const patienceEN='With patience, you get far.';
 const patienceES='Con paciencia, llegas lejos.';
 for(const spanish of ['es-BO','es-EC'])for(const english of ['en-US','en-GB']){
  for(const [source,target,way,input,expected] of [
   [english,spanish,'en-ec',patienceEN,patienceES],
   [spanish,english,'ec-en',patienceES,patienceEN]
  ]){
   run(`sourceLanguage=${JSON.stringify(source)};targetLanguage=${JSON.stringify(target)};direction=${JSON.stringify(way)};`);
   element('#translator-input').value=input;
   await run('renderTranslation()');
   assert.equal(element('#natural-result').textContent,expected,'the working primary translation is preserved');
   const choices=run('translationWordingAlternatives()');
   assert.equal(choices.length,5);
   assert.match(choices[0].label,/General wording · editorial/);
   assert.equal(choices[0].references,undefined,'editorial wording has no borrowed provenance');
   const santaCruz=choices.find(choice=>choice.text==='Poco a poco se anda lejos.');
   assert.match(santaCruz.label,/documented in Santa Cruz, Bolivia/);
   assert.equal(santaCruz.lang,'es-BO');
   assert.equal(santaCruz.comparisonOnly,way==='ec-en');
   assert.equal(await run(`requestGeneralTranslation(${JSON.stringify(input)},direction,{source:sourceLanguage,target:targetLanguage,onDevice:true})`),expected);
  }
 }
 assert.equal(requests.length,0,'the patience pair and its alternatives never need a provider');
 assert.equal(run('HablaSpanishContext.reviewedProverb("With patience, you get far.",{source:"en-US",target:"es-MX"})'),null);
 assert.equal(run('HablaSpanishContext.reviewedProverb("Con paciencia, llegás lejos.",{source:"es-AR",target:"en-GB"})'),null);
 assert.equal(run('HablaSpanishContext.reviewedProverb("Con paciencia, llegas lejos en bicicleta.",{source:"es-BO",target:"en-US"})'),null);

 run('sourceLanguage="en-US";targetLanguage="es-EC";direction="en-ec";translationPurpose="everyday"');
 for (const input of ['Brr!', 'Brrr']) {
  element('#translator-input').value=input;
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,'¡Qué frío!');
  assert.equal(element('#translation-spelling-help').hidden,true);
  assert.deepEqual(Array.from(run('translationWordingAlternatives().map(choice=>choice.text)')),['¡Achachay!']);
 }
 element('#translator-input').value='Burr';
 await run('renderTranslation()');
 assert.equal(element('#natural-result').textContent,'abrojo');
 assert.equal(element('#translation-spelling-help').hidden,false);
 assert.deepEqual(Array.from(run('translationWordingAlternatives().map(choice=>choice.text)')),['rebaba']);
 assert.match(element('#usage-note').textContent,/If you meant feeling cold/);
 assert.equal(element('#translator-input').value,'Burr','spelling is preserved for the learner to clarify');
 assert.equal(requests.length,0,'reviewed senses bypass unchanged provider responses');
 assert.equal(run('HablaSpanishContext.dictionaryMeanings("Brr!",{source:"en-US",target:"es-BO",purpose:"everyday"}).some(item=>item.text==="¡Achachay!")'),false);
 for (const input of ['Aaron Burr','The burr stuck to my coat.']) {
  assert.equal(run('HablaSpanishContext.dictionaryMeanings('+JSON.stringify(input)+',{source:"en-US",target:"es-EC",purpose:"everyday"}).length'),0,'a name or full sentence needs its own context');
 }
 assert.equal(run('HablaSpanishContext.dictionaryMeanings("Brr!",{source:"en-US",target:"es-EC",purpose:"academic"}).length'),0);

 for (const locale of ['es-BO','es-MX','es-EC']) {
  run('sourceLanguage='+JSON.stringify(locale)+';targetLanguage="en-US";direction="ec-en";translationPurpose="everyday"');
  element('#translator-input').value='Acostarse';
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,'to go to bed');
  assert.deepEqual(Array.from(run('translationWordingAlternatives().map(choice=>choice.text)')),['to lie down']);
 }
 run('sourceLanguage="en-US";targetLanguage="es-EC";direction="en-ec"');
 for(const [input,primary,alternatives] of [
  ['Lying','mintiendo',['acostado','acostada','acostándose']],
  ['Lying down','acostado',['acostada','acostándose']]
 ]){
  element('#translator-input').value=input;
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,primary);
  assert.deepEqual(Array.from(run('translationWordingAlternatives().map(choice=>choice.text)')),alternatives);
 }
 assert.equal(requests.length,0,'dictionary meanings work without a translation provider');

 // Source-linked regional evidence is already in the dictionary. The
 // translation route must use it without a second API or a one-off phrase rule.
 for(const locale of ['es-EC','es-CO']){
  run('sourceLanguage='+JSON.stringify(locale)+';targetLanguage="en-US";direction="ec-en";translationPurpose="everyday"');
  element('#translator-input').value='Ese guambra llegó temprano.';
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,'That kid arrived early.');
  assert.match(element('#translation-result .result-label').textContent,/source-linked regional example/);
  assert.match(element('#usage-note').textContent,/dictionary-attested/);
  assert.equal(run('lastCompletedTranslation.reviewedExampleId'),'v116-guambra');
 }
 run('sourceLanguage="es-BO";targetLanguage="en-US";direction="ec-en"');
 element('#translator-input').value='Me puse el llucho para salir.';
 await run('renderTranslation()');
 assert.equal(element('#natural-result').textContent,'I put on the wool hat with earflaps before going out.');
 assert.match(element('#usage-note').textContent,/Bolivia: an Andean wool hat/);
 run('sourceLanguage="es-MX";targetLanguage="en-US";direction="ec-en"');
 element('#translator-input').value='El resultado quedó chingón.';
 await run('renderTranslation()');
 assert.equal(element('#natural-result').textContent,'The result turned out awesome.');
 assert.deepEqual(Array.from(run('translationWordingAlternatives().map(x=>x.text)')),[
  'The result turned out brilliant.'
 ]);
 assert.equal(requests.length,0,'source-attested Spanish examples need no API request');
 // In reverse translation, the neutral wording stays primary. The reviewed
 // Mexican expression is an optional choice, not a forced slang rewrite.
 handler=async()=>ok('El resultado fue excelente.');
 run('sourceLanguage="en-US";targetLanguage="es-MX";direction="en-ec"');
 element('#translator-input').value='The result turned out awesome.';
 await run('renderTranslation()');
 assert.equal(element('#natural-result').textContent,'El resultado fue excelente.');
 assert.equal(element('#translator-input').value,'The result turned out awesome.');
 assert.deepEqual(Array.from(run('translationWordingAlternatives().map(x=>x.text)')),[
  'El resultado quedó chingón.'
 ]);
 assert.equal(requests.length,1,'neutral reverse translation follows the established provider route');
 fresh();
 assert.equal(run('HablaSpanishContext.reviewedExample("Me puse el llucho para salir.",{source:"es-EC",target:"en-US"})'),null,
  'same word in another region has a different sense and cannot be auto-picked');



 // iPhone regression: the Bolivian setting must not produce
 // "The concert was Bán" from the already curated regional phrase example.
 for(const locale of ['es-BO','es-EC','es-PE','es-MX']){
  for(const [target,primary] of [['en-US','The concert was awesome.'],['en-GB','The concert was brilliant.']]){
   run('sourceLanguage='+JSON.stringify(locale)+';targetLanguage='+JSON.stringify(target)+';direction="ec-en";translationPurpose="everyday"');
   for(const input of ['El concierto estuvo bacán','El concierto estuvo bacán.','¡El concierto estuvo bacán!','El concierto estuvo bacana','El concierto estuvo bacana.','El concierto estuvo bacano']){
    element('#translator-input').value=input;
    await run('renderTranslation()');
    assert.equal(element('#natural-result').textContent,primary,locale+' '+target+' '+input);
    assert.equal(element('#translator-input').value,input,'preserve the original source');
    assert.deepEqual(Array.from(run('translationWordingAlternatives().map(x=>x.text)')),[
     'The concert was great.','The concert was fantastic.','The concert was amazing.'
    ]);
    assert.match(element('#usage-note').textContent,/different wealthy-person noun in Bolivia/i);
   }
  }
 }
 // Real screen recording: user typed an unaccented/feminine variant,
 // the translation fell through and the provider returned no result.
 run('sourceLanguage="es-EC";targetLanguage="en-US";direction="ec-en";translationPurpose="everyday"');
 for(const input of ['El concierto estuvo bacana','El concierto estuvo bacana.','El concierto estuvo bacano']){
  element('#translator-input').value=input;
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,'The concert was awesome.');
  assert.equal(element('#translator-input').value,input,'do not silently rewrite what user typed');
  assert.ok(!element('#translation-result').hidden,'result visible without a retry');
  assert.deepEqual(Array.from(run('translationWordingAlternatives().map(x=>x.text)')),[
   'The concert was great.','The concert was fantastic.','The concert was amazing.'
  ]);
 }
 assert.match(element('#usage-note').textContent,/positive bacán\/bacana/);
 element('#translator-input').value='El concierto estuvo bacana';
 await run('renderTranslation()');
 assert.match(element('#usage-note').textContent,/gender-agreement mismatch/);
 assert.equal(requests.length,0,'documented praise variations avoid failing provider and offline pack');

 run('sourceLanguage="es-BO";targetLanguage="en-US";direction="ec-en"');
 for(const [input,expected] of [
  ['La fiesta estuvo bacán','The party was awesome.',
  ['La fiesta estuvo bacana','The party was awesome.']],
  ['La película fue bacán','The movie was awesome.'],
  ['El evento está bacán','The event is awesome.']
 ]){
  element('#translator-input').value=input;
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,expected);
 }
 for(const unrelated of [
  'Ese bacán tiene varios negocios.',
  'El concierto estuvo aburrido.',
  'El concierto estuvo bacán pero fue corto.',
  'El concierto estuvo bacán en Bolivia.'
 ]){
  assert.equal(run('reviewedMeaningTranslation('+JSON.stringify(unrelated)+',{source:"es-BO",target:"en-US",purpose:"everyday"})'),null,
   'do not invent or override other contexts: '+unrelated);
 }
 assert.equal(run('reviewedMeaningTranslation("El concierto estuvo bacán.",{source:"es-BO",target:"en-US",purpose:"academic"})'),null);
 assert.equal(requests.length,0,'reviewed event praise bypasses mistranslating provider/cache');


 // The user's two screenshots are two phonetic versions of ONE intended
 // slogan. Prefer the contextual, user-confirmed meaning to provider gibberish.
 for(const locale of ['es-MX','es-EC']){
  run('sourceLanguage='+JSON.stringify(locale)+';targetLanguage="en-US";direction="ec-en";translationPurpose="everyday"');
  for(const text of [
   'Los pintores riatudos ,vergudos ,pijudos for ever',
   'Los pintores pitudos ,vergudos ,pijudos for ever',
   'Los pintores pitudos, vergudos, pijudos forever'
  ]){
   element('#translator-input').value=text;
   await run('renderTranslation()');
   assert.equal(element('#natural-result').textContent,
    'Badass, hardcore, cool-as-hell painters, forever.','meaning of '+text);
   assert.equal(element('#translator-input').value,text,'phonetic original preserved');
   assert.deepEqual(Array.from(run('translationWordingAlternatives().map(x=>x.text)')),[
    'These painters are badass, hardcore, and cool as hell, forever.',
    'Those badass, hardcore painters, forever!',
    'Hardcore painters for life!'
   ]);
   assert.match(element('#usage-note').textContent,/learner-confirmed intended meaning.*not independently verified spelling or region/i);
  }
 }
 assert.equal(requests.length,0,'this reported phrase does not need a provider to get its vetted contextual meaning');
 for(const text of [
  'Los pintores pitudos, vergudos, pijudos for ever and beyond',
  'Los pintores pitudos',
  'Los pintores vergudos for ever',
  'Los pintores pitudos, vergudos, pijudos for ever again'
 ]){
  assert.equal(run('reviewedMeaningTranslation('+JSON.stringify(text)+',{source:"es-MX",target:"en-US",purpose:"everyday"})'),null,
   'no invented translation for unrelated or longer phrase');
 }
 assert.equal(run('reviewedMeaningTranslation("Los pintores pitudos, vergudos, pijudos for ever",{source:"es-MX",target:"en-US",purpose:"academic"})'),null);

 for (const [locale,word,meaning] of [
  ['es-EC','Guagua','young child'],['es-BO','guaguas','young children'],
  ['es-PE','Guagua','nursing baby'],['es-CU','Guagua','bus'],['es-MX','Guagua','bus'],
  ['es-ES','guagua','bus'],['es-BO','huahua','nursing baby'],['es-PE','huahua','child-shaped sweet bread'],
  ['es-CU','acere','close friend'],['es-VE','arrecha','pissed off']
 ]){
  run('sourceLanguage='+JSON.stringify(locale)+';targetLanguage="en-US";direction="ec-en"');
  element('#translator-input').value=word;
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,meaning,locale+' '+word);
  assert.match(run('lastCompletedTranslation.reviewedAlternatives[0].url'),/^https:/);
 }
 assert.equal(requests.length,0);
 assert.equal(run('matchPhrase("Guagua","ec-en")'),null);
 assert.ok(run('matchPhrase("La guagua está durmiendo.","ec-en")'));
 assert.ok(run('HablaSpanishContext.dictionaryMeanings("guagua",{source:"es-BO",target:"en-US"}).some(choice=>choice.text==="bus" && choice.local===false)'));
 assert.ok(run('HablaSpanishContext.dictionaryMeanings("guagua",{source:"es-MX",target:"en-US"})[0].note.includes("northwestern Mexico")'));
 assert.equal(run('HablaSpanishContext.dictionaryMeanings("perdí la guagua",{source:"es-CU",target:"en-US"}).length'),0);
 const source='The keys are on the table.';
 handler=async()=>({ok:true,status:200,json:async()=>({
  responseStatus:200,responseData:{translatedText:'Las llaves están sobre la mesa.'},
  matches:[
   {segment:source,match:1,translation:'Las llaves están en la mesa.'},
   {segment:source,match:1,translation:'Las llaves están sobre la mesa.'},
   {segment:source,match:0.9,translation:'Las llaves están en el cajón.'},
   {segment:'The keys are in the drawer.',match:1,translation:'Las llaves están en el cajón.'}
  ]
 })});
 context.receiveChoices=choices=>{context.receivedChoices=choices;};
 for(let attempt=0;attempt<2;attempt++){
  assert.equal(await run('requestGeneralTranslation("The keys are on the table.","en-ec",{source:"en-US",target:"es-MX",receiveAlternatives:receiveChoices})'),'Las llaves están sobre la mesa.');
  assert.equal(context.receivedChoices.length,2);
 }
 assert.equal(requests.length,1,'cached choices reuse the primary translation request');
 run('sourceLanguage="en-US";targetLanguage="es-MX";translationPurpose="everyday"');
 element('#translator-input').value=source;
 element('#natural-result').textContent='Las llaves están sobre la mesa.';
 run('lastCompletedTranslation={source:"The keys are on the table.",sourceLanguage,targetLanguage,providerAlternatives:receivedChoices}');
 assert.deepEqual(Array.from(run('translationWordingAlternatives().map(choice=>choice.text)')),['Las llaves están en la mesa.']);
 element('#translator-input').value='Another sentence.';
 assert.equal(run('translationWordingAlternatives().length'),0);
 fresh();
 // Screenshot regression: neither a free service nor cached word matching may call "Mamma huevos" food.
 handler=async()=>ok('Mamma Eggs');
 for(const locale of ['es-EC','es-VE','es-DO']){
  for(const english of ['en-US','en-GB']){
   assert.equal(await run('requestGeneralTranslation("Mamma huevos","ec-en",{source:'+JSON.stringify(locale)+',target:'+JSON.stringify(english)+'})'),
    'Possibly “asshole” (vulgar insult; verify what was heard).');
   assert.equal(await run('requestGeneralTranslation("mamagüevo","ec-en",{source:'+JSON.stringify(locale)+',target:'+JSON.stringify(english)+'})'),'Asshole.');
   assert.equal(await run('requestGeneralTranslation("mamahuevos","ec-en",{source:'+JSON.stringify(locale)+',target:'+JSON.stringify(english)+'})'),'Assholes.');
  }
 }
 assert.equal(requests.length,0,'no online request is made for exact local documented slang forms');
 fresh();
 handler=async()=>ok('Different sentence translated.');
 assert.equal(await run('requestGeneralTranslation("Mamma huevos no es una comida.","ec-en",{source:"es-EC",target:"en-US"})'),'Different sentence translated.');
 assert.equal(requests.length,1,'longer sentences keep their complete context');
 fresh();
 // Screenshot regression: a free provider must never turn gracias into "TY".
 handler=async()=>ok('TY');
 for(const locale of ['es-EC','es-BO','es-MX','es-ES']){
  for(const english of ['en-US','en-GB']){
   assert.equal(await run('requestGeneralTranslation("Gracias","ec-en",{source:'+JSON.stringify(locale)+',target:'+JSON.stringify(english)+'})'),'Thank you.');
   assert.equal(await run('requestGeneralTranslation("¡GRACIAS!","ec-en",{source:'+JSON.stringify(locale)+',target:'+JSON.stringify(english)+'})'),'Thank you!');
   assert.equal(await run('requestGeneralTranslation("Muchas gracias","ec-en",{source:'+JSON.stringify(locale)+',target:'+JSON.stringify(english)+'})'),'Thank you very much.');
  }
 }
 assert.equal(requests.length,0,'reviewed gratitude works offline without requesting TY');
 handler=async()=>ok('Thank you for coming.');
 assert.equal(await run('requestGeneralTranslation("Gracias por venir.","ec-en",{source:"es-EC",target:"en-US"})'),'Thank you for coming.');
 assert.equal(requests.length,1,'longer sentences still use complete context');
 fresh();
 // A language ability term cannot be reduced to the language name "Español".
 handler=async()=>ok('Español');
 for(const source of ['en-US','en-GB'])for(const target of ['es-EC','es-BO','es-MX']){
  assert.equal(await run(`requestGeneralTranslation("Spanish-speaking","en-ec",{source:"${source}",target:"${target}"})`),'hispanohablante');
  assert.equal(await run(`requestGeneralTranslation("Spanish-speaking countries","en-ec",{source:"${source}",target:"${target}"})`),'países hispanohablantes');
 }
 for(const source of ['es-EC','es-BO','es-MX'])for(const target of ['en-US','en-GB']){
  assert.equal(await run(`requestGeneralTranslation("hispanoparlante","ec-en",{source:"${source}",target:"${target}"})`),'Spanish-speaking');
  assert.equal(await run(`requestGeneralTranslation("hispanohablante","ec-en",{source:"${source}",target:"${target}"})`),'Spanish-speaking');
  assert.equal(await run(`requestGeneralTranslation("países de habla hispana","ec-en",{source:"${source}",target:"${target}"})`),'Spanish-speaking countries');
 }
 assert.equal(requests.length,0,'reliable glossary words never request an external service');
 handler=async()=>ok('La comunidad española');
 assert.equal(await run('requestGeneralTranslation("The Spanish-speaking community","en-ec",{source:"en-US",target:"es-EC"})'),'La comunidad hispanohablante');
 assert.equal(requests.length,1,'non-glossary prose goes through normal translation with a bounded correction');
 fresh();
 // Recording regression: the final captured English clause ends in "on".
 run('sourceLanguage="en-US";targetLanguage="es-EC";direction="en-ec";translationPurpose="everyday";musicTranscriptReview=true');
 element('#translator-input').value='There are no commissions on';
 handler=async()=>ok('No hay comisiones sobre');
 await run('translateCapturedMusic()');
 assert.match(element('#music-listening-status').textContent,/Draft ready.*mid-phrase/);
 assert.doesNotMatch(element('#music-listening-status').textContent,/Translating/);
 assert.match(element('#translation-result .result-label').textContent,/incomplete captured text/);
 assert.match(element('#usage-note').innerHTML,/missing words/);
 assert.equal(element('#translator-input').value,'There are no commissions on');
 fresh();
 element('#translator-input').value='There are no commissions on your sales.';
 run('musicTranscriptReview=true');
 handler=async()=>{throw new TypeError('Failed to fetch');};
 await run('translateCapturedMusic()');
 assert.match(element('#music-listening-status').textContent,/could not finish/);
 assert.equal(element('#translate-music').disabled,false,'a failed full translation can be retried without restarting capture');
 assert.equal(run('musicTranscriptReview'),true);
 assert.equal(element('#translator-input').value,'There are no commissions on your sales.');
 handler=async()=>ok('No hay comisiones sobre tus ventas.');
 await run('retryTranslation()');
 assert.equal(element('#natural-result').textContent,'No hay comisiones sobre tus ventas.');
 assert.match(element('#music-listening-status').textContent,/Translation ready/);
 assert.doesNotMatch(element('#translation-result .result-label').textContent,/incomplete/);
 assert.equal(element('#translate-music').disabled,true,'a completed request no longer looks busy or retryable');
 fresh();
 element('#translator-input').value='The words may be uncertain.';
 run('musicTranscriptReview=true;musicCapturedText="The words may be uncertain.";musicCapturedLanguage="en-US";musicCapturedTentativeText="uncertain"');
 handler=async()=>ok('Las palabras pueden ser inciertas.');
 await run('translateCapturedMusic()');
 assert.match(element('#music-listening-status').textContent,/unconfirmed/);
 assert.match(element('#translation-result .result-label').textContent,/unconfirmed captured words/);
 assert.equal(element('#translator-input').value,'The words may be uncertain.');
 run('newMusicSong()');
 // The same completion handling applies to a local phrase with no API request.
 fresh();element('#translator-input').value="I don't understand.";run('musicTranscriptReview=true');
 await run('translateCapturedMusic()');
 assert.equal(requests.length,0);
 assert.match(element('#music-listening-status').textContent,/Translation ready/);
 // New song and an edited source must win over a late service response.
 fresh();let finishFull;
 handler=()=>new Promise(resolve=>{finishFull=()=>resolve(ok('Respuesta vieja.'));});
 element('#translator-input').value='A captured sentence for translation.';run('musicTranscriptReview=true');
 let pendingFull=run('translateCapturedMusic()');
 await run('translateCapturedMusic()');
 assert.equal(requests.length,1,'double taps do not send duplicate full translations');
 run('newMusicSong()');finishFull();await pendingFull;
 assert.equal(element('#translator-input').value,'');
 assert.match(element('#music-listening-status').textContent,/Ready for a new song/);
 assert.equal(element('#translation-result').hidden,true);
 fresh();element('#translator-input').value='Another captured source sentence.';run('musicTranscriptReview=true');
 pendingFull=run('translateCapturedMusic()');
 element('#translator-input').value='The user corrected the captured words.';
 element('#natural-result').textContent='Keep this current draft.';
 finishFull();await pendingFull;
 assert.equal(element('#natural-result').textContent,'Keep this current draft.','late output cannot render against changed source before the input debounce');
 assert.match(element('#music-listening-status').textContent,/text or language changed/);
 assert.equal(element('#translate-music').disabled,false);
 run('newMusicSong()');
 fresh();
 // The provider's actual response to the phone's dictated English sentence.
 handler=async()=>ok('Yo voy a trabajar manana');
 for(const source of ['en-US','en-GB'])for(const target of ['es-EC','es-BO','es-MX','es-VE','es-PE','es-CO'])for(const purpose of ['everyday','academic']) {
  assert.equal(await run(`requestGeneralTranslation("I'm going to work tomorrow.","en-ec",{source:"${source}",target:"${target}",purpose:"${purpose}"})`),'Yo voy a trabajar mañana');
 }
 assert.equal(requests.length,2,'cached provider drafts also receive the spelling correction');
 context.HablaOffline={shouldUse:()=>false,translate:async()=> 'Yo voy a trabajar manana'};
 assert.equal(await run('requestGeneralTranslation("I am going to work tomorrow.","en-ec",{source:"en-US",target:"es-EC",onDevice:true})'),'Yo voy a trabajar mañana');
 assert.equal(run('refineSpanishOrthography("Manana, MANANA y manana.","Tomorrow, tomorrow and tomorrow.")'),'Mañana, MAÑANA y mañana.');
 assert.equal(run('refineSpanishOrthography("Mañana y café; niño, año, pingüino.","Tomorrow.")'),'Mañana y café; niño, año, pingüino.');
 for(const draft of ['"manana"','“manana”','‘manana’','«manana»',"'manana'",'`manana`','https://example.com/manana','manana@example.com','@manana','#manana','manana-store','mananas','mananaño','ñmanana','manana\u0301']) {
  context.protectedDraft=draft;
  assert.equal(run('refineSpanishOrthography(protectedDraft,"Tomorrow.")'),draft,'literal tokens and Unicode word boundaries stay intact');
 }
 for(const source of ['I met Manana yesterday.','I will meet Manana tomorrow.','I will meet Mañana tomorrow.','The word "manana" appears tomorrow.','The source says tomorrowish.']) {
  context.literalSource=source;
  assert.equal(run('refineSpanishOrthography("Manana viene manana.",literalSource)'),'Manana viene manana.','ambiguous names and unrelated source text are not guessed');
 }
 run('sourceLanguage="en-US";targetLanguage="es-EC";direction="en-ec";translationPurpose="everyday"');
 element('#translator-input').value="I'm going to work tomorrow.";
 await run('renderTranslation()');
 assert.equal(element('#natural-result').textContent,'Yo voy a trabajar mañana','the rendered phone result receives the correction');
 assert.equal(element('#translator-input').value,"I'm going to work tomorrow.",'the dictated source remains unchanged');
 element('#natural-result').textContent='Mañana voy al trabajo.';run('saveActiveTranslationEdit()');
 await run('renderTranslation()');
 assert.equal(element('#natural-result').textContent,'Mañana voy al trabajo.','user-saved wording remains authoritative');
 run('restoreGeneratedTranslation()');
 assert.equal(element('#natural-result').textContent,'Yo voy a trabajar mañana');
 fresh();handler=async()=>ok('Meet Manana tomorrow.');
 assert.equal(await run('requestGeneralTranslation("Nos vemos mañana.","ec-en",{source:"es-EC",target:"en-US"})'),'Meet Manana tomorrow.','English output is never spell-corrected as Spanish');
 fresh();
 // Reproduce the phone recording: a pasted opening quote, Ecuadorian source,
 // Research selected and on-device translation. No model or service is needed.
 for(const source of ['es-EC','es-BO','es-MX'])for(const target of ['en-US','en-GB'])for(const purpose of ['everyday','academic']) {
  assert.equal(await run(`requestGeneralTranslation('“Me vale verga',"ec-en",{source:"${source}",target:"${target}",purpose:"${purpose}",onDevice:true})`),"“I don't give a fuck");
 }
 assert.equal(await run('requestGeneralTranslation("¡Me vale verga!","ec-en",{source:"es-EC",target:"en-US",purpose:"academic"})'),"I don't give a fuck!");
 assert.equal(requests.length,0,'known standalone idiom bypasses the broken literal translation in either mode');
 await assert.rejects(run('requestGeneralTranslation("Me vale verga","ec-en",{source:"es-EC",target:"en-US",isCurrent:()=>false})'),e=>e.code==='superseded');
 run('sourceLanguage="es-EC";targetLanguage="en-US";direction="ec-en";translationPurpose="academic"');
 element('#translator-input').value='“Me vale verga';
 await run('renderTranslation()');
 assert.equal(element('#natural-result').textContent,"“I don't give a fuck");
 assert.equal(element('#translator-input').value,'“Me vale verga','original pasted quote stays intact');
 assert.match(element('#translation-result .result-label').textContent,/idiomatic meaning/);
 assert.match(element('#usage-note').innerHTML,/Usage: ASALE/);
 assert.doesNotMatch(element('#literal-result').textContent,/On-device machine/);
 run('translationPurpose="everyday"');
 for(const source of ['en-US','en-GB']) {
  assert.equal(await run(`requestGeneralTranslation("Fuck off!","en-ec",{source:"${source}",target:"es-EC",purpose:"everyday"})`),'¡Vete a la mierda!');
 }
 assert.equal(await run('requestGeneralTranslation("Shit!","en-ec",{source:"en-US",target:"es-BO",purpose:"everyday",onDevice:true})'),'¡Mierda!');
 assert.equal(requests.length,0,'exact vulgar counterparts stay local without a model download or API');
 await assert.rejects(run('requestGeneralTranslation("Fuck off!","en-ec",{source:"en-US",target:"es-EC",isCurrent:()=>false})'),e=>e.code==='superseded');
 handler=async text=>ok(text);
 assert.equal(await run('requestGeneralTranslation("Fuck off!","en-ec",{source:"en-US",target:"es-EC",purpose:"academic"})'),'Fuck off!');
 assert.equal(requests.length,1,'academic text stays on the existing engine');
 fresh();
 const wordGloss=await run('requestGeneralTranslation("chinga","ec-en",{source:"es-MX",target:"en-US",purpose:"everyday",onDevice:true})');
 assert.match(wordGloss,/bother \/ annoy/);assert.match(wordGloss,/sexual sense/);assert.match(wordGloss,/punishing chore/);
 assert.equal(requests.length,0,'ambiguous isolated words offer local choices, not one guessed meaning');
 assert.equal(await run('requestGeneralTranslation("en chinga","ec-en",{source:"es-MX",target:"en-GB",purpose:"everyday"})'),'really fast / in a hurry');
 run('sourceLanguage="es-MX";targetLanguage="en-US";direction="ec-en";translationPurpose="everyday"');
 element('#translator-input').value='chinga';
 run('setEditableTranslation("chinga","fuck")');
 assert.match(element('#spanish-context-notes').innerHTML,/Use Bother \/ annoy/);
 run('applySlangMeaning("chingar-bother")');
 assert.equal(element('#natural-result').textContent,'bother / annoy');
 element('#translator-input').value='Different source';
 run('applySlangMeaning("chingar-sex")');
 assert.equal(element('#natural-result').textContent,'bother / annoy','stale input cannot change a selected meaning');
 fresh();
 assert.equal(run('imageParagraphText("Una frase\\ncon pantalla estrecha.\\n\\nOtro párrafo.")'),'Una frase con pantalla estrecha.\n\nOtro párrafo.');
 assert.equal(run('imageParagraphText("Espero que\\n\\nllegues pronto.\\n\\nOtro párrafo.")'),'Espero que llegues pronto.\n\nOtro párrafo.');
 run('sourceLanguage="es-MX";direction="ec-en";translationPurpose="everyday"');
 assert.equal(run('prepareEmbeddedEcuadorianSlang("Ya voy al camello.").text'),'Ya voy al trabajo.');
 assert.equal(run('prepareEmbeddedEcuadorianSlang("Tengo trabajo. El camello vive en el desierto.").text'),'Tengo trabajo. El camello vive en el desierto.');
 assert.equal(run('prepareEmbeddedEcuadorianSlang("El camello es grande.").text'),'El camello es grande.');
 run('sourceLanguage="es-BO"');
 assert.equal(run('prepareEmbeddedEcuadorianSlang("Ya voy al camello.").text'),'Ya voy al camello.');
 run('sourceLanguage="es-EC"');
 for(const region of ['es-VE','es-PE','es-CO']) {
  run(`sourceLanguage="${region}";targetLanguage="en-GB";syncLanguagePair({persist:false})`);
  assert.equal(run('translatorRoute()'),'ec-en');assert.equal(run('sourceSpeechLocale()'),region);
  run(`sourceLanguage="en-US";targetLanguage="${region}";syncLanguagePair({persist:false})`);
  assert.equal(run('translatorRoute()'),'en-ec');assert.equal(run('targetSpeechLocale()'),region);
 }
 run('sourceLanguage="es-CO";targetLanguage="en-GB";syncLanguagePair({persist:false})');
 assert.equal(run('prepareEmbeddedEcuadorianSlang("Ya voy al camello.").text'),'Ya voy al trabajo.');
 run('sourceLanguage="es-EC"');
 assert.equal(run('escapeRegExp("a.b+")'),'a\\.b\\+');
 handler=async()=>ok('Come, heart, listen.');
 assert.equal(await run('requestGeneralTranslation("Ven, corazón, escucha.","ec-en",{purpose:"everyday",target:"en-GB"})'),'Come, sweetheart, listen.');
 fresh();
 assert.equal(await run('requestGeneralTranslation("Ven, corazón, escucha.","ec-en",{purpose:"academic",target:"en-GB"})'),'Come, heart, listen.');
 fresh();
 handler=async text=>ok(text==='Las cajas pequeñas.'?'Small boxes.':text);
 assert.equal(await run('requestGeneralTranslation("Las cajas chiquitas.","ec-en",{purpose:"everyday",target:"en-GB"})'),'Small boxes.');
 assert.equal(requests[0],'Las cajas pequeñas.');
 fresh();handler=async text=>ok(text==='Ese niño viene.'?'That child is coming.':text);
 run('sourceLanguage="es-MX"');
 assert.equal(await run('requestGeneralTranslation("Ese huerco viene.","ec-en")'),'That child is coming.');
 assert.equal(requests[0],'Ese niño viene.');
 run('setEditableTranslation("¡No mames!","Do not suck!")');
 assert.match(element('#translation-edit-status').textContent,/Review the slang meaning/);
 element('#translator-input').value='¡No mames!';
 run('applySlangMeaning("rebuke")');
 assert.equal(element('#natural-result').textContent,'Stop bullshitting!');
 assert.doesNotMatch(element('#translation-edit-status').textContent,/Review the slang meaning/);
 run('restoreGeneratedTranslation()');
 assert.equal(element('#natural-result').textContent,'Do not suck!');
 element('#translator-input').value='Another source.';run('applySlangMeaning("surprise")');
 assert.equal(element('#natural-result').textContent,'Do not suck!','stale source blocks meaning choice');
 run('sourceLanguage="es-EC"');
 element('#translator-input').value='Las cajas chiquitas.';
 run('setEditableTranslation("Las cajas chiquitas.","Chiquitas boxes.")');
 assert.match(element('#spanish-context-notes').innerHTML,/Possible untranslated words/);
 element('#natural-result').textContent='Small boxes.';run('saveActiveTranslationEdit()');
 assert.doesNotMatch(element('#spanish-context-notes').innerHTML,/Possible untranslated words/);
 fresh();
 assert.equal(run('refineImageEnglish("Wait until the account of five.","Espera hasta la cuenta de cinco.")'),'Wait until the count of five.');
 assert.equal(run('refineImageEnglish("The account of five pesos.","La cuenta de cinco pesos.")'),'The account of five pesos.');
 assert.equal(run('refineImageEnglish("We dance on the track.","Bailamos en la pista.","La fiesta tiene salsa.")'),'We dance on the dance floor.');
 assert.equal(run('refineImageEnglish("An audio track.","Una pista de audio.","Esta música es salsa.")'),'An audio track.');
 assert.equal(run('refineImageEnglish("We dance beside the runway.","Bailamos cerca de la pista del aeropuerto.","Hay música.")'),'We dance beside the runway.');
 assert.equal(run('refineImageEnglish("Lift it up!","¡Súbele!","La música es bachata.")'),'Turn it up!');
 assert.equal(run('refineImageEnglish("Lift it up.","Súbele.","Levanta la caja.")'),'Lift it up.');
 assert.equal(run('refineImageEnglish("Raise the salary.","Súbele el sueldo.","Escuchamos música.")'),'Raise the salary.');
 assert.equal(run('refineImageEnglish("Do not change me.","No me cambies.","Hay música.")'),'Do not change me.','ambiguous lyrics are not guessed');
 handler=async text=>ok(text==='¡Súbele!'?'Lift it up!':text);
 assert.equal(await run('requestGeneralTranslation("¡Súbele!","ec-en",{inputType:"music",purpose:"everyday"})'),'Turn it up!','explicit music capture supplies the missing volume context');
 fresh();
 assert.equal(await run('requestGeneralTranslation("¡Súbele!","ec-en",{purpose:"everyday"})'),'Lift it up!','ordinary text retains its ambiguity');
 fresh();
 assert.equal(await run('requestGeneralTranslation("¡Súbele!","ec-en",{inputType:"music",purpose:"academic"})'),'Lift it up!','academic mode is not rewritten as lyrics');
 fresh();
 handler=async text=>ok(text);
 const imageSource='Primera línea\ncontinuada.\n\nSegunda estrofa.';context.imageSource=imageSource;
 assert.equal(await run('requestGeneralTranslation(imageSource,"ec-en",{inputType:"image",purpose:"everyday"})'),'Primera línea continuada.\n\nSegunda estrofa.');
 assert.equal(requests[0],'Primera línea continuada.','wrapped image lines reach engine as a whole phrase');
 fresh();
 assert.equal(await run('requestGeneralTranslation(imageSource,"ec-en",{inputType:"image",purpose:"academic"})'),imageSource,'research image line breaks remain unchanged');
 fresh();
 context.long='La educación requiere comprensión y análisis. '.repeat(24)+'Última oración completa.';
 const result=await run('requestGeneralTranslation(long,"ec-en",{purpose:"everyday",target:"en-GB"})');
 assert.equal(result,context.long,'long everyday input is no longer sliced to 500 characters');
 assert.ok(requests.length>1);
 for(const text of ['á'.repeat(650),'😀'.repeat(400),'La dosis es 1.5 mg. '+ 'Texto adicional. '.repeat(50)]){
  context.text=text;
  const chunks=run('splitLongTranslationText(text)');
  assert.equal(chunks.map(c=>c.text).join(''),text.trim());
  for(const c of chunks)if(!c.separator)assert.ok(Buffer.byteLength(c.text)<=430);
 }
 fresh();let failure=true;
 handler=async text=>{if(text.includes('FINAL')&&failure)throw new TypeError('Failed to fetch');return ok(text);};
 context.partial='primera '.repeat(80)+'FINAL';
 await assert.rejects(run('requestGeneralTranslation(partial,"ec-en")'),e=>e.code==='network');
 const first=JSON.stringify(requests);assert.ok(requests.length>1);
 failure=false;const before=requests.length;
 assert.equal(await run('requestGeneralTranslation(partial,"ec-en")'),context.partial);
 assert.equal(requests.length,before+1,'retry reuses successful chunks and requests only failed remainder');
 // Generic safeguard: a provider or offline engine must not convert
 // a full ordinary phrase into texting shorthand such as "TY".
 fresh();handler=async()=>ok('TY');
 await assert.rejects(run('requestGeneralTranslation("Muchas gracias por todo.","ec-en",{source:"es-BO",target:"en-US",onDevice:false})'),
  e=>e.code==='unreliable_response');
 assert.equal(run('translationChunkCache.size'),0,'unreliable provider output must not be cached');
 fresh();handler=async text=>({
  ok:true,status:200,json:async()=>({responseStatus:200,
    responseData:{translatedText:'Thank you for coming.'},
    matches:[{segment:text,translation:'TY',match:1},
      {segment:text,translation:'Thanks for coming.',match:1}]})
 });
 run('capturedAlternatives=[]');
 assert.equal(await run('requestGeneralTranslation("Gracias por venir.","ec-en",{source:"es-BO",target:"en-US",onDevice:false,receiveAlternatives:x=>capturedAlternatives=x})'),
  'Thank you for coming.');
 assert.deepEqual(Array.from(run('capturedAlternatives')),['Thanks for coming.'],
  'provider alternatives keep valid exact-source wording but exclude unrequested abbreviations');
 assert.equal(run('unrequestedTextingShorthand("TY","TY",{way:"ec-en"})'),false,
  'genuine shorthand source should not be misclassified');
 assert.equal(run('unrequestedTextingShorthand("TY","Gracias",{way:"ec-en",purpose:"academic"})'),false,
  'academic quotations must remain untouched');
 fresh();
 const previousOffline=context.HablaOffline;
 context.HablaOffline={shouldUse:()=>true,translate:async()=> 'TY'};
 await assert.rejects(run('requestGeneralTranslation("Muchas gracias por todo.","ec-en",{source:"es-BO",target:"en-US",onDevice:true})'),
  e=>e.code==='unreliable_response');
 context.HablaOffline=previousOffline;
 assert.equal(requests.length,0,'offline quality check does not send text to the online service');

 fresh();handler=async()=>({ok:true,status:200,json:async()=>({responseStatus:200,quotaFinished:true,responseData:{translatedText:'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.'}})});
 await assert.rejects(run('requestGeneralTranslation("prueba nueva","ec-en")'),e=>e.code==='quota');
 assert.equal(run('translationChunkCache.size'),0,'quota warnings never become cached drafts');
 element('#translator-input').value='prueba nueva';run('sourceLanguage="es-EC";targetLanguage="en-GB";direction="ec-en";translationPurpose="academic";');
 await run('renderTranslation()');
 assert.equal(element('#no-result').dataset.translationError,'quota');assert.equal(element('#retry-translation').hidden,false);
 assert.match(element('#no-result p').textContent,/allowance/);
 fresh();handler=async()=>{throw new TypeError('Failed to fetch');};
 element('#translator-input').value='¡No mames, güey!';run('sourceLanguage="es-MX";translationPurpose="everyday";');
 await run('renderTranslation()');
 assert.equal(element('#translation-result').hidden,true);
 assert.equal(element('#spanish-context').hidden,false,'local guidance remains available after a service failure');
 assert.match(element('#spanish-context-notes').innerHTML,/Vulgar/);
 assert.match(element('#spanish-context-notes').innerHTML,/Mexico City study/);
 assert.equal(element('#translator-input').value,'¡No mames, güey!');
 fresh();handler=async()=>{const e=new Error('abort');e.name='AbortError';throw e;};
 await assert.rejects(run('requestGeneralTranslation("texto","ec-en")'),e=>e.code==='timeout');
 fresh();context.navigator.onLine=false;handler=async()=>{throw new TypeError('offline');};
 await assert.rejects(run('requestGeneralTranslation("texto","ec-en")'),e=>e.code==='offline');context.navigator.onLine=true;
 fresh();handler=async()=>({ok:true,status:200,json:async()=>{throw new SyntaxError('HTML');}});
 await assert.rejects(run('requestGeneralTranslation("texto","ec-en")'),e=>e.code==='invalid_response');
 fresh();handler=async()=>({ok:false,status:429,json:async()=>({responseStatus:429,responseDetails:'Too many requests'})});
 await assert.rejects(run('requestGeneralTranslation("texto","ec-en")'),e=>e.code==='rate_limit');
 fresh();context.current=true;handler=async text=>{context.current=false;return ok(text);};
 await assert.rejects(run('requestGeneralTranslation(long,"ec-en",{isCurrent:()=>current})'),e=>e.code==='superseded');
 assert.equal(requests.length,1,'superseded passage stops sending remaining segments');
 // Main translator recovery: service failure can use an already validated pack.
 fresh();
 let deviceCalls=0;
 context.HablaOffline={ready:true,shouldUse:()=>false,translate:async()=>{deviceCalls++;return 'Creo que lo que sabes está relacionado con lo que sé.';}};
 handler=async()=>{throw new TypeError('Failed to fetch');};
 run('sourceLanguage="en-US";targetLanguage="es-BO";direction="en-ec";translationPurpose="everyday"');
 element('#translator-input').value='I believe that what you know and what I know are closely related';
 await run('renderTranslation()');
 assert.equal(deviceCalls,1);
 assert.equal(element('#translation-result').hidden,false);
 assert.equal(element('#no-result').hidden,true);
 assert.equal(run('lastCompletedTranslation.onDevice'),true,'fallback result is labelled on-device');
 assert.match(element('#natural-result').textContent,/Creo/);
 assert.equal(requests.length,1);
 assert.match(element('#usage-note').innerHTML,/online service was attempted/);
 // An iPhone can lose connectivity after an online request has started.
 fresh();
 handler=async()=>{context.navigator.onLine=false;throw new TypeError('Connection dropped');};
 try {
  await run('renderTranslation()');
  assert.equal(requests.length,1);
  assert.equal(deviceCalls,2,'a connection drop also recovers with the validated pack');
  assert.equal(run('lastCompletedTranslation.onDevice'),true);
  assert.match(element('#natural-result').textContent,/Creo/);
 } finally {
  context.navigator.onLine=true;
 }
 handler=async()=>{throw new TypeError('Failed to fetch');};
 // Recovery can fail after the online request; never claim no online attempt.
 fresh();context.HablaOffline={ready:true,repairNeeded:true,shouldUse:()=>false,translate:async()=>{throw Object.assign(new Error('Missing tokenizer.json'),{code:'offline_engine'});}};
 await run('renderTranslation()');
 assert.equal(requests.length,1);
 assert.equal(element('#natural-result').textContent,'');
 assert.equal(element('#translation-edit-status').textContent,'Translation failed. Your source text is preserved.');
 assert.match(element('#no-result small').textContent,/online service failed, and on-device recovery/);
 assert.match(element('#no-result small').textContent,/Repair the offline pack/);
 assert.doesNotMatch(element('#no-result small').textContent,/No online service was used/);
 assert.equal(element('#translator-input').value,'I believe that what you know and what I know are closely related');
 // On-device-only failures must never send text online.
 fresh();context.HablaOffline={ready:true,shouldUse:()=>true,translate:async()=>{throw Object.assign(new Error('Model unavailable'),{code:'offline_engine'});}};
 await run('renderTranslation()');
 assert.equal(requests.length,0);
 assert.equal(element('#no-result').dataset.translationError,'offline_engine');
 // An unavailable pack is not downloaded automatically to recover a request.
 fresh();context.HablaOffline={ready:false,shouldUse:()=>false,translate:async()=>{throw Error('Must not use an unvalidated pack');}};
 await run('renderTranslation()');
 assert.equal(element('#no-result').dataset.translationError,'network');
 assert.equal(requests.length,1);
 context.HablaOffline=previousOffline;
 // Habla independently produces alternative wording from the original
 // source, even with zero provider matches. Curated greetings work offline.
 fresh();context.HablaOffline={ready:true,shouldUse:()=>true,translate:async()=>{throw Error('Reviewed greeting should not need inference');}};
 for(const locale of ['es-EC','es-BO','es-MX','es-VE','es-CU']){
  run('sourceLanguage='+JSON.stringify(locale)+';targetLanguage="en-US";direction="ec-en";translationPurpose="everyday"');
  element('#translator-input').value='¿Cómo andas?';
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,'How are you doing?');
  assert.ok(run('translationWordingAlternatives().length')>=2);
 }
 fresh();
 const independent=[];
 context.HablaOffline={ready:true,shouldUse:()=>true,translate:async(text,way)=>way==='ec-en'?'The garden needs water.':'El jardín necesita agua.',
  alternatives:async(text,way)=>{independent.push({text,way});return way==='ec-en'?['The garden needs water.','The garden needs watering.','The garden needs watering.',text]:['El jardín necesita agua.','Hay que regar el jardín.',text];}};
 for(const [source,target,way,input,expected] of [
  ['es-BO','en-GB','ec-en','El jardín necesita agua.','The garden needs watering.'],
  ['en-US','es-EC','en-ec','The garden needs water.','Hay que regar el jardín.']
 ]){
  run('sourceLanguage='+JSON.stringify(source)+';targetLanguage='+JSON.stringify(target)+';direction='+JSON.stringify(way)+';translationPurpose="everyday"');
  element('#translator-input').value=input;
  await run('renderTranslation()');
  const primary=element('#natural-result').textContent;
  assert.equal(run('hablaAlternativeState().status'),'ready');
  await run('generateHablaAlternatives()');
  await run('generateHablaAlternatives()');
  assert.equal(run('hablaAlternativeState().status'),'done');
  const choices=Array.from(run('translationWordingAlternatives()'));
  assert.ok(choices.some(c=>c.text===expected && /Habla on-device candidate/.test(c.label)));
  assert.equal(choices.filter(c=>c.text===expected).length,1);
  assert.ok(!choices.some(c=>c.text===input || c.text===primary));
  assert.equal(element('#natural-result').textContent,primary);
 }
 assert.equal(independent.length,2,'one independent generation per source and locale pair');
 assert.equal(requests.length,0,'independent candidates never upload the source');
 // Swapping retains both completed texts and allows inference from the new source.
 context.document.body={classList:{toggle(){}}};
 context.document.querySelectorAll=()=>[];
 run('swapDirection()');
 assert.equal(element('#translator-input').value,'El jardín necesita agua.');
 assert.equal(element('#natural-result').textContent,'The garden needs water.');
 await run('generateHablaAlternatives()');
 assert.deepEqual(independent.at(-1),{text:'El jardín necesita agua.',way:'ec-en'});
 assert.equal(run('translationWordingAlternatives().filter(x=>x.localCandidate).length'),1);
 run('swapDirection()');
 await run('generateHablaAlternatives()');
 assert.equal(independent.length,3,'swapping back reuses the exact cached route');
 assert.equal(element('#natural-result').textContent,'El jardín necesita agua.');

 let finishOld;
 context.HablaOffline.alternatives=()=>new Promise(resolve=>{finishOld=resolve;});
 element('#translator-input').value='The curtains are by the window.';
 await run('renderTranslation()');
 const previous=run('generateHablaAlternatives()');
 element('#translator-input').value='The checked tablecloth needs washing.';
 await run('renderTranslation()');
 assert.equal(run('hablaAlternativeState().status'),'busy');
 finishOld(['Las cortinas están junto a la ventana.']);
 await previous;
 assert.equal(run('hablaAlternativeState().status'),'ready');
 assert.equal(run('translationWordingAlternatives().filter(x=>x.localCandidate).length'),0,'old candidates never appear on the current draft');
 context.HablaOffline.alternatives=async()=>['EL JARDÍN NECESITA AGUA!'];
 await run('generateHablaAlternatives()');
 assert.equal(run('hablaAlternativeState().status'),'done');
 assert.equal(run('translationWordingAlternatives().filter(x=>x.localCandidate).length'),0,'identical wording with changed punctuation is not an alternative');

 context.HablaOffline.alternatives=async()=>['La paciencia puede llevarte muy lejos.','Poco a poco se anda lejos.'];
 element('#translator-input').value=patienceEN;
 await run('renderTranslation()');
 await run('generateHablaAlternatives()');
 const combined=run('translationWordingAlternatives()');
 assert.equal(combined.filter(choice=>!choice.localCandidate).length,5,'all reviewed choices are retained');
 assert.equal(combined.filter(choice=>choice.localCandidate).length,1,'a distinct model draft is visible beyond the reviewed limit');
 context.HablaOffline.alternatives=async()=>['La tienda cierra en 12 minutos.','La tienda cierra pronto.','La tienda cierra dentro de 20 minutos.'];
 element('#translator-input').value='The store closes in 20 minutes.';
 await run('renderTranslation()');
 await run('generateHablaAlternatives()');
 assert.deepEqual(Array.from(run('translationWordingAlternatives().filter(choice=>choice.localCandidate).map(choice=>choice.text)')),
  ['La tienda cierra dentro de 20 minutos.'],'candidates cannot change or omit numerical details');
 element('#translator-input').value='Me puse el llucho para salir';
 run('sourceLanguage="es-EC";targetLanguage="en-US";direction="ec-en"');
 await run('renderTranslation()');
 assert.equal(run('hablaAlternativeState().status'),'unavailable',
  'unconstrained machine beams cannot reintroduce an unsupported regional sense beside the reviewed example');
 assert.equal(run('hablaAlternativeState().reason'),'ineligible');
 assert.equal(requests.length,0);
 context.HablaOffline=undefined;
 assert.ok(fs.readFileSync('sw.js','utf8').includes('new URL(event.request.url).origin !== self.location.origin'),'service worker does not replace API failures with cached HTML');
 console.log('Translation service checks passed: full input, UTF-8 limits, decimals, cached retries, quota warnings, timeout/offline/network/invalid responses, rate limits and stale batch cancellation.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
