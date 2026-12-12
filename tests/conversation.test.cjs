const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.join(__dirname, '..');
const elements = new Map();
const storage = new Map();
const recordings = [];
const spoken = [];
const timers = new Map();
let nextTimer = 0;
const button = () => ({dataset:{}, classList:{toggle(){}}, setAttribute(){}, querySelector(){return null;}});
const element = selector => {
  if (!elements.has(selector)) elements.set(selector, {
    textContent:'', value:'', hidden:false, innerHTML:'',
    classList:{add(){},remove(){},toggle(){}}, setAttribute(){},removeAttribute(){},
    lastElementChild:{scrollIntoView(){}}, querySelector(){return null;}
  });
  return elements.get(selector);
};
class Recognition {
  constructor() { recordings.push(this); }
  start() { this.onstart?.(); }
  stop() { this.stopped = true; }
  abort() { this.aborted = true; }
  emit(text, final=false, confidence) {
    const result = [{transcript:text,confidence}];
    result.isFinal = final;
    this.onresult({results:[result]});
  }
}
const context = vm.createContext({
  console, AbortController,
  setTimeout(fn) { const id=++nextTimer; timers.set(id,fn); return id; },
  clearTimeout(id) { timers.delete(id); },
  localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)},
  window:{SpeechRecognition:Recognition, speechSynthesis:{}},
  speechSynthesis:{cancel(){}},
  document:{querySelector:element,querySelectorAll:()=>[],addEventListener(){}, createElement:()=>({textContent:"", get innerHTML(){return this.textContent;}, set innerHTML(value){this.value=value;}})},
  fetch:async()=>{throw new Error('Unexpected network request');}
});
vm.runInContext(fs.readFileSync(path.join(root,'research-reference.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'spanish-context.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'app.js'),'utf8'),context);
const run = code => vm.runInContext(code,context);
context.spoken = spoken;
run('say = (text,lang) => spoken.push({text,lang});');
const flush = () => new Promise(resolve => setImmediate(resolve));
const languageFamilyForTest=locale=>locale.split("-")[0];
async function main() {
  for(const role of ["english","spanish"])element('[data-speaker-preset="'+role+'"]').options=[];
  assert.equal(run('conversationProfileRegion("Alexander")'),'🇻🇪 Venezuela');
  storage.set('habla-ecuador-speaker-regions-v1',JSON.stringify({alexander:{country:'',locales:{spanish:'en-US'}}}));
  run('speakerRegions=readSpeakerRegions()');
  assert.equal(run('speakerRegionProfile("Alexander").country'),'es-VE');
  assert.equal(run('speakerRegionProfile("Alexander").city'),'');
  assert.equal(run('speakerRegionProfile("Alexander").locales.spanish'),'en-US');
  assert.match(run('conversationProfileRegion("Mathew")'),/Worland, Wyoming.*Lives in.*Laramie, Wyoming/);
  storage.set('habla-ecuador-speaker-regions-v1',JSON.stringify({mathew:{country:'',locales:{english:'en-GB'}}}));
  run('speakerRegions=readSpeakerRegions()');
  assert.equal(run('speakerRegionProfile("Mathew").city'),'Worland');
  assert.equal(run('speakerRegionProfile("Mathew").residence'),'Laramie, Wyoming');
  assert.equal(run('speakerRegionProfile("Mathew").locales.english'),'en-GB');
  assert.match(run('conversationProfileRegion("Antonio")'),/Tamaulipas.*Mexico/);
  storage.set('habla-ecuador-speaker-regions-v1',JSON.stringify({antonio:{country:'',locales:{spanish:'en-US'}}}));
  run('speakerRegions=readSpeakerRegions()');
  assert.equal(run('speakerRegionProfile("Antonio").region'),'Tamaulipas');
  assert.equal(run('speakerRegionProfile("Antonio").city'),'');
  assert.equal(run('speakerRegionProfile("Antonio").locales.spanish'),'en-US');
  assert.match(run('conversationProfileRegion("Christofer")'),/Monterrey.*Mexico/);
  storage.set('habla-ecuador-speaker-regions-v1',JSON.stringify({christofer:{country:'',city:'',locales:{spanish:'en-US'}}}));
  run('speakerRegions=readSpeakerRegions()');
  assert.equal(run('speakerRegionProfile("Christofer").country'),'es-MX');
  assert.equal(run('speakerRegionProfile("Christofer").city'),'Monterrey');
  assert.equal(run('speakerRegionProfile("Christofer").locales.spanish'),'en-US');
  assert.equal(run('speakerRegionProfile("Annalise").country'),'es-PA');
  storage.set('habla-ecuador-speaker-regions-v1',JSON.stringify({annalise:{country:'es-PE',city:'Lima',region:'Lima',locales:{spanish:'en-US'}}}));
  run('speakerRegions=readSpeakerRegions()');
  assert.equal(run('speakerRegionProfile("Annalise").country'),'es-PA');
  assert.equal(run('speakerRegionProfile("Annalise").city'),'');
  assert.equal(run('speakerRegionProfile("Annalise").region'),'');
  assert.equal(run('speakerRegionProfile("Annalise").locales.spanish'),'en-US');
  run('saveSpeakerName("spanish","Annalise");saveSpeakerRegion("spanish","es-MX","Custom city","Custom region");speakerRegions=readSpeakerRegions()');
  assert.equal(run('speakerRegionProfile("Annalise").country'),'es-MX','future explicit location edits remain editable');
  run('speakerRegions={};speakerNames={english:"Mathew",spanish:"Maria"};conversationLocaleOverrides={}');

  // A person's country/city and language choice survive switching names and reload.
  for(const role of ['english','spanish'])element('[data-speaker-preset="'+role+'"]').options=[];
  run('saveSpeakerName("spanish","Grayson");saveSpeakerRegion("spanish","es-VE","Caracas")');
  assert.equal(run('speakerRegionProfile("Grayson").country'),'es-VE');
  assert.match(run('conversationProfileRegion("Grayson")'),/Caracas/);
  assert.equal(run('conversationLocales().spanish'),'es-VE');
  run('saveSpeakerName("spanish","Ayssel");saveSpeakerRegion("spanish","es-MX","")');
  assert.equal(run('conversationLocales().spanish'),'es-MX');
  assert.equal(run('speakerRegionProfile("Ayssel").city'),'');
  run('saveSpeakerName("spanish","Grayson")');
  assert.equal(run('conversationLocales().spanish'),'es-VE');
  assert.equal(run('speakerRegionProfile("Grayson").city'),'Caracas');
  run('saveSpeakerName("english","Grayson")');
  assert.equal(run('speakerRegionProfile(speakerName("english")).city'),'Caracas');
  run('setConversationLocale("english","en-GB");saveSpeakerName("english","Other person");setConversationLocale("english","en-US");saveSpeakerName("english","Grayson")');
  assert.equal(run('conversationLocales().english'),'en-GB');
  assert.equal(run('conversationLocales().spanish'),'es-VE','English preference cannot overwrite Spanish preference');
  run('speakerRegions=readSpeakerRegions();saveSpeakerName("spanish","Ayssel")');
  assert.equal(run('conversationLocales().spanish'),'es-MX');
  assert.equal(run('speakerRegionProfile("grayson").city'),'Caracas');
  run('saveSpeakerName("spanish","Nueva amiga");saveSpeakerRegion("spanish","es-AR","Córdoba")');
  assert.equal(run('conversationLocales().spanish'),'es-MX','country edits preserve the spoken-language choice');
  run('saveSpeakerRegion("spanish","invalid","bad")');
  assert.equal(run('speakerRegionProfile("Nueva amiga").city'),'Córdoba');
  assert.equal(run('speakerRegionIndex("cordoba")[0].name'),'Nueva amiga','saved custom display names remain readable and searchable without accents');
  assert.equal(run('speakerRegionIndex("CARACAS")[0].name'),'Grayson');
  assert.equal(run('speakerRegionIndex("holguin")[0].name'),'Eddie');
  assert.equal(run('speakerRegionIndex("Ayssel")[0].city'),'','unknown city must not be guessed');
  assert.equal(run('speakerRegionIndex("zzzz-no-person").length'),0);
  assert.equal(run('speakerRegionIndex().filter(person=>speakerRegionKey(person.name)==="grayson").length'),1);

  run('saveSpeakerName("spanish","__proto__");saveSpeakerRegion("spanish","es-PE","Lima")');
  assert.equal(run('speakerRegionProfile("__proto__").city'),'Lima');
  assert.equal(run('({}).city'),undefined);
  storage.set('habla-ecuador-speaker-regions-v1','bad json');
  run('speakerRegions=readSpeakerRegions()');
  assert.equal(run('speakerRegionProfile("Grayson").country'),'es-VE');
  run('saveSpeakerName("english","Mathew");saveSpeakerName("spanish","Maria");conversationLocaleOverrides={};');

  for(const country of run('Object.keys(PERSON_COUNTRY_LABELS)')){
    assert.ok(run('speakerRegionOptions('+JSON.stringify(country)+').length')>0,country+' has suggestions');
  }
  assert.ok(run('speakerRegionOptions("es-MX").includes("Jalisco")'));
  assert.ok(run('speakerRegionOptions("en-US").includes("Wyoming")'));
  assert.ok(!run('speakerRegionOptions("es-MX").includes("Wyoming")'),'suggestions follow country');
  assert.ok(run('speakerRegionOptions("es-MX","Custom area").includes("Custom area")'));

  assert.equal(run('speakerCityOptions("es-EC").find(place=>place.city==="Guayaquil").region'),'Guayas');
  assert.ok(!run('speakerCityOptions("es-MX").some(place=>place.city==="Guayaquil")'));

  // Country, region/state and city are independent, editable values.
  run('saveSpeakerName("spanish","Editable person");saveSpeakerRegion("spanish","es-MX","Puebla","Puebla state")');
  assert.equal(run('speakerRegionProfile("Editable person").country'),'es-MX');
  assert.equal(run('speakerRegionProfile("Editable person").region'),'Puebla state');
  assert.equal(run('speakerRegionProfile("Editable person").city'),'Puebla');
  assert.equal(run('speakerRegionIndex("Puebla state")[0].name'),'Editable person');
  run('setConversationLocale("spanish","es-BO")');
  run('saveSpeakerRegion("spanish","es-MX","Cholula","Puebla state");speakerRegions=readSpeakerRegions()');
  assert.equal(run('conversationLocales().spanish'),'es-BO','editing city or region must preserve an explicitly chosen language variety');
  assert.equal(run('speakerRegionProfile("Editable person").city'),'Cholula');
  assert.equal(run('speakerRegionProfile("Editable person").region'),'Puebla state');
  run('saveSpeakerRegion("spanish","es-MX","Cholula","")');
  assert.equal(run('speakerRegionProfile("Editable person").region'),'','region can be cleared independently');
  assert.equal(run('speakerRegionProfile("Editable person").city'),'Cholula');
  run('saveSpeakerRegion("spanish","es-CO","Bogotá","Distrito Capital")');
  assert.equal(run('conversationLocales().spanish'),'es-BO','country edits cannot set the spoken language');
  run('saveSpeakerRegion("spanish","es-CO","Bogotá")');
  assert.equal(run('speakerRegionProfile("Editable person").region'),'Distrito Capital','old three-argument updates preserve region');
  assert.equal(run('speakerRegionProfile("Ayssel").region'),'','unknown region is not inferred');
  storage.set('habla-ecuador-speaker-regions-v1',JSON.stringify({legacy:{country:'es-EC',city:'Existing combined city / area',locales:{spanish:'es-EC'}}}));
  run('speakerRegions=readSpeakerRegions()');
  assert.equal(run('speakerRegionProfile("legacy").city'),'Existing combined city / area');
  assert.equal(run('speakerRegionProfile("legacy").region'),'','legacy city strings survive without arbitrary splitting');
  run('speakerRegions={};speakerNames={english:"Mathew",spanish:"Maria"};conversationLocaleOverrides={}');

  // A Cuban selection survives saving and routes speech to Spanish, not English.
  run('setConversationLocale("spanish","es-CU")');
  assert.equal(run('conversationLocales().spanish'),'es-CU');
  assert.equal(JSON.parse(storage.get('habla-ecuador-conversation-locales-v1')).spanish,'es-CU');
  context.cubanButton=button();
  assert.equal(run('conversationOptions("spanish",cubanButton).lang'),'es-CU');
  assert.equal(run('languageLabel("es-CU")'),'Cuban Spanish');
  assert.equal(run('languageFamily("es-CU")'),'es');
  run('conversationLocaleOverrides={}; conversationActive=false');

  // Selecting Eddie assigns Cuban Spanish and updates the saved speaker name.
  element('[data-speaker-preset="spanish"]').options=[{value:"Eddie"},{value:"Maria"}];
  run('saveSpeakerName("spanish","Eddie")');
  assert.equal(run('speakerName("spanish")'),'Eddie');
  assert.equal(run('conversationLocales().spanish'),'es-CU');
  assert.equal(JSON.parse(storage.get('habla-ecuador-speaker-names-v1')).spanish,'Eddie');
  element('[data-speaker-preset="spanish"]').options.push({value:"Silvia"});
  run('saveSpeakerName("spanish","Silvia")');
  assert.equal(run('speakerName("spanish")'),'Silvia');
  assert.equal(run('conversationLocales().spanish'),'es-BO');
  assert.equal(JSON.parse(storage.get('habla-ecuador-conversation-locales-v1')).spanish,'es-BO');
  run('setConversationLocale("spanish","es-EC")');
  assert.equal(run('conversationLocales().spanish'),'es-EC','the regional choice remains editable');
  run('saveSpeakerName("spanish","Maria"); conversationLocaleOverrides={}');
  // Retain interim-only dictation once; late events cannot duplicate a turn.
  context.b1=button();
  run('startConversation("english",b1)');
  const first=recordings.at(-1);
  first.emit('How are you?');
  assert.ok(element('#conversation-turns').innerHTML.includes('How are you?'));
  first.onend();
  await flush();
  assert.equal(run('turns.length'),1);
  assert.equal(run('turns[0].provisional'),true);
  assert.ok(element('#conversation-turns').innerHTML.includes('transcript needs checking'));
  assert.equal(spoken.length,0,'unconfirmed dictation is not played automatically');
  first.emit('How are you?',true);
  assert.equal(run('turns.length'),1);

  // A final local translation waits until the microphone closes, then speaks once.
  run('clearConversation(); startConversation("english",b1)');
  const finalRecording=recordings.at(-1);
  finalRecording.emit('How are you?',true);
  assert.equal(spoken.length,0);
  finalRecording.onend();
  await flush();
  assert.equal(spoken.length,1);
  assert.equal(spoken.at(-1).lang,'es-EC');
  finalRecording.onend();
  assert.equal(spoken.length,1);

  // Switching buttons keeps the old interim text and rejects old callbacks.
  context.b2=button();
  run('clearConversation(); startConversation("english",b1)');
  const old=recordings.at(-1);
  old.emit('How are you?');
  run('startConversation("spanish",b2)');
  const current=recordings.at(-1);
  old.emit('stale final result',true);
  old.onstart(); old.onend(); old.onerror({error:'network'});
  assert.equal(run('recognition === null'),false);
  context.current=current;
  assert.equal(run('recognition === current'),true);
  assert.equal(run('turns.length'),1);
  current.emit('¿Cómo estás?',true);
  current.onend();
  await flush();
  assert.equal(run('turns.length'),2);
  assert.equal(run('turns[1].source'),'¿Cómo estás?');

  // Spanish from the English role keeps Spanish text and switches direction.
  run('clearConversation(); targetLanguage="en-GB"; sourceLanguage="es-EC"; syncLanguagePair({persist:false}); startConversation("english",b1)');
  const crossLanguage=recordings.at(-1);
  assert.equal(crossLanguage.lang,'en-GB');
  crossLanguage.emit('¿Cómo estás?',true);
  crossLanguage.onend();
  await flush();
  assert.equal(run('turns[0].role'),'spanish');
  assert.equal(run('turns[0].translation'),'How are you? / You alright?');
  assert.equal(spoken.at(-1).lang,'en-GB');

  // Delayed old translations must not interrupt the new recording or cleared UI.
  const deferred=[];
  context.fetch=url=>new Promise(resolve=>deferred.push({url,resolve}));
  const resolveTranslation=(index,text)=>deferred[index].resolve({ok:true,json:async()=>({responseStatus:200,responseData:{translatedText:text}})});
  run('clearConversation(); targetLanguage="es-EC"; sourceLanguage="en-US"; syncLanguagePair({persist:false});');
  const before=spoken.length;
  const pending=run('handleConversationText("english","Mathew","An unfamiliar new sentence.",true)');
  run('startConversation("spanish",b2)');
  resolveTranslation(0,'Una oración nueva.');
  await pending;
  assert.equal(spoken.length,before,'old response cannot speak into a newer microphone');
  assert.equal(run('turns[0].pending'),false,'completed text is still retained');
  run('clearConversation()');
  const cleared=run('handleConversationText("english","Mathew","Another unfamiliar sentence.",true)');
  run('clearConversation()');
  resolveTranslation(1,'Otra oración.');
  await cleared;
  assert.equal(run('turns.length'),0);
  assert.equal(spoken.length,before);
  assert.equal(element('#conversation-status').textContent,'Conversation cleared. Nothing was stored.');

  // The turn captures its locale; later selector changes cannot swap US/UK output.
  run('sourceLanguage="es-MX"; targetLanguage="en-GB"; syncLanguagePair({persist:false}); startConversation("spanish",b2)');
  const mexico=recordings.at(-1);
  assert.equal(mexico.lang,'es-MX');
  mexico.emit('El color de esta organización.',true);
  mexico.onend();
  run('targetLanguage="en-US"; translationPurpose="academic";');
  resolveTranslation(2,'The color of this organization.');
  await flush();
  assert.equal(run('turns[0].translation'),'The colour of this organisation.');
  assert.equal(spoken.at(-1).lang,'en-GB');
  run('clearConversation(); sourceLanguage="en-US"; targetLanguage="es-BO";');
  assert.equal(run('conversationOptions("spanish",b2).lang'),'es-BO');

  // Existing editable translations persist and remain isolated by pair and purpose.
  run('sourceLanguage="en-US"; targetLanguage="es-EC"; direction="en-ec"; translationPurpose="everyday"; setEditableTranslation("How are you?","¿Cómo estás?");');
  element('#natural-result').textContent='¿Qué tal estás?';
  run('saveActiveTranslationEdit(); translationEdits=readTranslationEdits(); setEditableTranslation("How are you?","¿Cómo estás?");');
  assert.equal(element('#natural-result').textContent,'¿Qué tal estás?');
  run('targetLanguage="es-MX"; setEditableTranslation("How are you?","¿Cómo estás?");');
  assert.equal(element('#natural-result').textContent,'¿Cómo estás?');
  // Spanish text from the English speaker uses the actual turn source, even
  // when the global translator points in the opposite direction.
  run('clearConversation(); sourceLanguage="en-US";targetLanguage="es-EC";translationPurpose="everyday";startConversation("english",b1)');
  const idiom=recordings.at(-1);
  idiom.emit('Me vale verga',true);idiom.onend();await flush();
  assert.equal(run('turns[0].source'),'Me vale verga');
  assert.equal(run('turns[0].sourceLocale'),'es-EC');
  assert.equal(run('turns[0].target'),'en-US');
  assert.equal(run('turns[0].translation'),"I don't give a fuck");

  // Source/target and custom conversation settings are pinned to the turn.
  const routes=[];context.routes=routes;
  run('conversationTranslationEngine=requestGeneralTranslation;requestGeneralTranslation=async(text,way,options)=>{routes.push({text,way,source:options.source,target:options.target});return "A translated turn.";};clearConversation();');
  run('setConversationLocale("spanish","es-MX");setConversationLocale("english","en-GB")');
  assert.equal(run('conversationOptions("spanish",b2).lang'),'es-MX');
  assert.match(storage.get('habla-ecuador-conversation-locales-v1'),/es-MX/);
  run('setConversationLocale("english","es-EC")');
  assert.equal(run('conversationLocales().english'),'es-EC','person 1 can choose Spanish');
  run('setConversationLocale("english","en-GB")');
  await run('handleConversationText("spanish","Maria","Estas instrucciones contienen detalles nuevos.",true)');
  assert.equal(routes.at(-1).source,'es-MX');assert.equal(routes.at(-1).target,'en-GB');

  // Every built-in name accepts both language families in either person slot.
  const presetHtml=/data-speaker-preset="english"[^>]*>([\s\S]*?)<\/select>/.exec(fs.readFileSync(path.join(root,'index.html'),'utf8'))[1];
  const allNames=[...presetHtml.matchAll(/<option value="([^"]+)"/g)].map(match=>match[1]).filter(Boolean);
  for(const name of allNames)for(const role of ['english','spanish']){
    context.everyName=name;context.everyRole=role;
    run('saveSpeakerName(everyRole,everyName)');
    for(const locale of ['es-MX','en-GB']){
      context.everyLocale=locale;run('setConversationLocale(everyRole,everyLocale)');
      assert.equal(run('conversationOptions(everyRole,b1).lang'),locale,name+' can use '+locale+' in '+role+' slot');
    }
  }

  // Both person slots accept both languages, independently of country.
  run('clearConversation();saveSpeakerName("english","Mathew");saveSpeakerName("spanish","Ayssel");setConversationLocale("english","es-MX");setConversationLocale("spanish","en-GB")');
  assert.equal(run('conversationOptions("english",b1).lang'),'es-MX');
  assert.equal(run('conversationOptions("english",b1).way'),'ec-en');
  assert.equal(run('conversationOptions("spanish",b2).lang'),'en-GB');
  assert.equal(run('conversationOptions("spanish",b2).way'),'en-ec');
  await run('handleConversationText("english","Mathew","Estas instrucciones contienen detalles nuevos.",true)');
  assert.equal(routes.at(-1).source,'es-MX');assert.equal(routes.at(-1).target,'en-GB');
  assert.equal(run('turns.at(-1).switched'),false,'Spanish chosen for person 1 is not an automatic language switch');
  await run('handleConversationText("spanish","Ayssel","These instructions have additional details for you.",true)');
  assert.equal(routes.at(-1).source,'en-GB');assert.equal(routes.at(-1).target,'es-MX');
  run('saveSpeakerRegion("english","en-US","Test city","Test state")');
  assert.equal(run('conversationLocales().english'),'es-MX','origin does not determine spoken language');
  run('saveSpeakerName("english","Eddie");saveSpeakerName("english","Mathew")');
  assert.equal(run('conversationLocales().english'),'es-MX','chosen Spanish restores with Mathew');
  assert.equal(run('speakerRegionProfile("Mathew").country'),'en-US');
  run('conversationLocaleOverrides=JSON.parse(localStorage.getItem(CONVERSATION_LOCALES_KEY))');
  assert.equal(run('conversationLocales().english'),'es-MX');
  assert.equal(run('conversationLocales().spanish'),'en-GB');
  run('setConversationLocale("english","en-US");setConversationLocale("spanish","en-GB")');
  await run('handleConversationText("english","Mathew","These are additional details for you.",true)');
  assert.equal(routes.at(-1).source,'en-US');assert.equal(languageFamilyForTest(routes.at(-1).target),'es','both English choices still route to Spanish');
  run('setConversationLocale("english","es-MX");setConversationLocale("spanish","es-BO")');
  await run('handleConversationText("spanish","Ayssel","Estas instrucciones contienen detalles nuevos.",true)');
  assert.equal(routes.at(-1).source,'es-BO');assert.equal(languageFamilyForTest(routes.at(-1).target),'en','both Spanish choices still route to English');
  run('setConversationLocale("english","en-GB");setConversationLocale("spanish","es-MX")');

  // Text-only mode suppresses automatic speech but retains explicit Hear.
  run('clearConversation();conversationLocaleOverrides={};setConversationPlayback("text")');
  const silentBefore=spoken.length;
  await run('handleConversationText("english","Mathew","How are you?",true)');
  assert.equal(spoken.length,silentBefore);
  assert.ok(element('#conversation-turns').innerHTML.includes('Hear translation'));
  run('hearConversationTurn(0)');assert.equal(spoken.length,silentBefore+1);
  assert.equal(storage.get('habla-ecuador-conversation-playback-v1'),'text');

  // A late response must respect the mode at completion, not an old setting.
  let finishDelayed;context.delayedTurn=()=>new Promise(resolve=>finishDelayed=resolve);
  run('clearConversation();setConversationPlayback("spoken");requestGeneralTranslation=delayedTurn');
  const delayedBefore=spoken.length;
  const delayed=run('handleConversationText("english","Mathew","I have another new question.",true)');
  run('setConversationPlayback("text")');finishDelayed('Una pregunta nueva.');await delayed;
  assert.equal(spoken.length,delayedBefore);
  run('setConversationPlayback("spoken")');assert.equal(spoken.length,delayedBefore,'switching back does not replay old turns');

  // Leaving the panel also prevents delayed speech.
  run('clearConversation();conversationActive=true');
  const hidden=run('handleConversationText("english","Mathew","I have another question again.",true)');
  run('leaveConversation()');finishDelayed('Otra pregunta más.');await hidden;
  assert.equal(spoken.length,delayedBefore);
  run('requestGeneralTranslation=async(text,way,options)=>{routes.push({text,way,source:options.source,target:options.target});return "A translated turn.";};conversationActive=true;clearConversation()');

  // Ambiguous short input preserves the chosen language and stays silent;
  // writing a turn with an explicit language removes that ambiguity.
  assert.equal(run('conversationLanguageEvidence("No","english").confident'),false);
  await run('handleConversationText("english","Mathew","No",true)');
  assert.equal(run('turns[0].languageUncertain'),true);assert.equal(spoken.length,delayedBefore);
  assert.match(element('#conversation-status').textContent,/check the language/);
  run('clearConversation();setConversationPlayback("text")');
  element('#conversation-text').value='No';element('#conversation-text-speaker').value='english';element('#conversation-text-language').value='spanish';
  await run('submitConversationText()');
  assert.equal(run('turns[0].speaker'),'Mathew');assert.equal(run('turns[0].role'),'spanish');
  assert.equal(run('turns[0].languageUncertain'),false);assert.equal(routes.at(-1).source,'es-EC');
  assert.equal(element('#conversation-text').value,'');assert.equal(element('#conversation-text-send').disabled,false);
  // Face to face holds one microphone, waits for its final result, and stays silent
  // even when the regular conversation setting speaks every confirmed turn.
  context.faceMic1 = button();
  context.faceMic1.dataset.faceMic = "english";
  context.faceMic2 = button();
  context.faceMic2.dataset.faceMic = "spanish";
  run('clearConversation();setConversationPlayback("spoken");conversationActive=true;startFaceCapture(faceMic1)');
  const faceMic = recordings.at(-1);
  const recordingCount = recordings.length;
  run('startFaceCapture(faceMic2)');
  assert.equal(recordings.length,recordingCount);
  faceMic.emit("Hola, ¿dónde puedo encontrar camello?",true,0.9);
  assert.equal(run('turns.length'),0);
  run('stopFaceCapture()');
  assert.equal(faceMic.stopped,true);
  faceMic.onend();await flush();
  assert.equal(run('turns[0].target'),'en-US');
  assert.match(run('turns[0].expressionNote'),/work or job sense/);
  assert.equal(spoken.length,delayedBefore);
  run('hearConversationTurn(0)');
  assert.equal(spoken.length,delayedBefore+1);

  for(const [final,confidence] of [[false,0.9],[true,0.2]]) {
    run('startFaceCapture(faceMic2)');
    const unclear = recordings.at(-1);
    unclear.emit("Can you show me where we should go?",final,confidence);
    run('stopFaceCapture()');
    unclear.onend();await flush();
    assert.equal(run('turns.length'),1);
    assert.match(run('faceStatus'),/Please repeat/);
  }
  run('startFaceCapture(faceMic2);cancelFaceCapture()');
  const canceled = recordings.at(-1);
  assert.equal(canceled.aborted,true);
  canceled.emit("Can you show me where we should go?",true,0.9);
  canceled.onend();await flush();
  assert.equal(run('turns.length'),1,'late callbacks cannot publish canceled audio');

  element("#face-to-face").open = true;
  for (const role of ["english","spanish"]) {
    elements.set('[data-face-mic="'+role+'"]',Object.assign(button(),{dataset:{faceMic:role}}));
  }
  run('conversationLocaleOverrides={english:"en-US", spanish:"es-EC"};toggleFaceHandsFree()');
  for (const text of ["¿Dónde está la parada?", "¿Cuándo sale el autobús?"]) {
    const mic = recordings.at(-1);
    assert.equal(mic.lang,"en-US");
    mic.emit(text,true,0.9);
    mic.onend();
    timers.get(run("faceHandsFree.retryTimer"))();
    await flush();
    assert.equal(run('turns.at(-1).slot'),"spanish");
    assert.equal(run('turns.at(-1).target'),"en-US");
  }
  const english = recordings.at(-1);
  english.onaudiostart();
  assert.match(run("faceStatus"), /Listening for English/);
  english.emit("How are you today Antonio",true,0.9);
  english.onend();
  timers.get(run("faceHandsFree.retryTimer"))();
  assert.equal(recordings.at(-1).lang,"es-EC");
  assert.match(run("faceStatus"), /Opening Spanish/);
  recordings.at(-1).onend();
  timers.get(run("faceHandsFree.retryTimer"))();
  assert.equal(recordings.at(-1).lang,"es-MX");
  recordings.at(-1).onaudiostart();
  assert.match(run("faceStatus"), /Listening for Spanish/);
  recordings.at(-1).emit("Estoy muy bien, gracias",true,0.9);
  recordings.at(-1).onend();
  assert.equal(run("turns.at(-1).target"),"en-US");
  timers.get(run("faceHandsFree.retryTimer"))();
  recordings.at(-1).onend();
  assert.ok(run("faceHandsFree"));
  timers.get(run("faceHandsFree.retryTimer"))();
  assert.equal(run("recognition !== null"),true);
  run("stopFaceHandsFree()");
  assert.equal(recordings.at(-1).aborted,true);

  run('clearConversation();faceTurnOffset=0;conversationLocaleOverrides={english:"en-US",spanish:"es-EC"};toggleFaceHandsFree()');
  const question = recordings.at(-1);
  question.emit("How are you today?",true,0.9);
  question.onend();
  run("stopFaceHandsFree();toggleFaceHandsFree()");
  assert.equal(recordings.at(-1).lang,"es-EC","resume listens for the pending Spanish reply");
  recordings.at(-1).onaudiostart();
  timers.get(nextTimer)();
  recordings.at(-1).onend();
  timers.get(run("faceHandsFree.retryTimer"))();
  assert.equal(recordings.at(-1).lang,"en-US","an open mic with no words can recover in the other language");
  run("stopFaceHandsFree()");
  run('clearConversation(); requestGeneralTranslation=async()=>{throw translationFailure("network")}');
  assert.equal(run('conversationGreeting("How are you doing today?", "en-ec")'),"¿Cómo estás hoy?");
  await run('handleConversationText("english","Mathew","How are you today, Sid?",true,{faceToFace:true})');
  assert.equal(run("turns[0].translation"),"¿Cómo estás hoy, Sid?");
  await run('handleConversationText("spanish","Ayssel","Está bien, ¿y tú?",true,{faceToFace:true})');
  assert.equal(run("turns[1].translation"),"Okay. And you?");
  await run('handleConversationText("english","Mathew","Can you show me the bus timetable?",true,{faceToFace:true})');
  assert.equal(run("turns[2].failed"),true);
  assert.match(run("turns[2].translation"),/could not be reached/);
  run('HablaOffline={ready:true,shouldUse:()=>false}; requestGeneralTranslation=async(text,way,opts)=>{if(!opts.onDevice)throw translationFailure("network");return "¿Puedes mostrarme el horario del autobús?"}');
  await run('retryFaceTurn(2)');
  assert.equal(run("turns.length"),3);
  assert.equal(run("turns[2].failed"),false);
  assert.equal(run("turns[2].translation"),"¿Puedes mostrarme el horario del autobús?");
  run('HablaOffline.shouldUse=()=>true; requestGeneralTranslation=async(text,way,opts)=>{if(!opts.onDevice)throw Error("Unexpected online request");throw translationFailure("offline_pack")}');
  await run('handleConversationText("english","Mathew","When does the next bus leave?",true,{faceToFace:true})');
  assert.match(run("turns[3].translation"),/offline pack/);

  for (const [names,overrides] of [
    [{english:"Mathew",spanish:"Me"},{english:"en-US",spanish:"en-GB"}],
    [{english:"Grayson",spanish:"Antonio"},{english:"es-VE",spanish:"es-EC"}],
    [{english:"Grayson",spanish:"Antonio"},{english:"es-VE",spanish:"en-GB"}]
  ]) {
    run('speakerNames='+JSON.stringify(names)+'; conversationLocaleOverrides='+JSON.stringify(overrides));
    const pair=run("faceLocales()");
    assert.match(pair.english,/^en-/);
    assert.match(pair.spanish,/^es-/);
    assert.equal(run("facePanelNames.english"),"English");
    assert.equal(run("facePanelNames.spanish"),"Español");
    assert.equal(run("speakerName('english')"),names.english);
  }

  assert.equal(run('faceRecognitionCandidate([{transcript:"Soy de Tama ulipas."}]).transcript'), "Soy de Tamaulipas.");
  assert.equal(run('faceRecognitionCandidate([{transcript:"From Tamalipas"}, {transcript:"From Tamaulipas"}]).transcript'), "From Tamaulipas");
  assert.equal(run('faceRecognitionCandidate([{transcript:"Sí, como los taplados."}, {transcript:"Tamaulipas"}]).transcript'), "Sí, como los taplados.");
  run('clearConversation()');
  await run('handleConversationText("spanish","Antonio","No.",true,{faceToFace:true,locales:faceLocales()})');
  await run('handleConversationText("spanish","Antonio","Tamaulipas",true,{faceToFace:true,locales:faceLocales(),replaceTurn:turns[0]})');
  assert.equal(run("turns.length"),1);
  assert.equal(run("turns[0].translation"),"Tamaulipas");
  assert.equal(run("turns[0].source"),"Tamaulipas");

  for(const name of ['index.html','translator.html']) {
    const html=fs.readFileSync(path.join(root,name),'utf8');
    assert.equal((html.match(/data-profile-name="Ayssel"/g)||[]).length,2,'Ayssel quick choice for both roles');
    assert.equal((html.match(/value="Ayssel"/g)||[]).length,2,'Ayssel name menu for both roles');
    for(const role of ['english','spanish'])assert.equal((html.match(new RegExp('value="'+role+'::Ayssel"','g'))||[]).length,1,'Ayssel in typed-turn menu');
    for(const id of ['conversation-playback','conversation-mode-status','conversation-english-language','conversation-spanish-language','conversation-text-form','conversation-text-speaker','conversation-text-language','conversation-text-send'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
  }
  run('targetLanguage="es-EC"; translationPurpose="academic"; setEditableTranslation("How are you?","¿Cómo estás?");');
  assert.equal(element('#natural-result').textContent,'¿Cómo estás?');
  console.log('Conversation checks passed: interim preservation, final playback, stale events, handoffs, cross-language text, delayed/cleared responses, Mexico/Bolivia and US/UK locales, saved edits.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
