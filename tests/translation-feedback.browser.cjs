// Real translation-practice UI; only the operating-system speech provider is simulated.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pw=require(process.env.HABLA_PLAYWRIGHT_MODULE||'playwright');
(async()=>{const engine=process.env.HABLA_BROWSER_ENGINE||'chromium',browser=await pw[engine].launch(engine==='chromium'?{args:['--no-sandbox']}:{});
try{for(const file of ['index.html','translator.html'])for(const width of [320,390]){
 const context=await browser.newContext({viewport:{width,height:667},isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage();
 await page.addInitScript(()=>{window===window.top && localStorage.setItem('habla-tutorial-seen-v2','1');window.SpeechRecognition=class{start(){window.feedbackRecognition=this;}stop(){}abort(){}};});
 await page.route('**/*',r=>{const u=new URL(r.request().url()),p=path.join(__dirname,'..',u.pathname.replace('/habla-ecuador/',''));return u.origin==='https://mathewdmoore.github.io'&&fs.existsSync(p)&&fs.statSync(p).isFile()?r.fulfill({path:p}):r.abort();});
 await page.goto('https://mathewdmoore.github.io/habla-ecuador/'+file+'?ui=es');
 if(file==='index.html')await page.locator('.bottom-nav [data-open="translator-view"]').tap();
 // Mobile render check on both translator entry points: no "TY" for "Gracias".
 const gratitude=await page.evaluate(async()=>{
  sourceLanguage='es-EC';targetLanguage='en-US';syncLanguagePair();
  document.querySelector('#translator-input').value='Gracias';
  await renderTranslation();
  return {result:document.querySelector('#natural-result').textContent,
   alternatives:translationWordingAlternatives().map(item=>item.text)};
 });
 assert.equal(gratitude.result,'Thank you.','full-word translation on mobile '+file);
 assert.deepEqual(gratitude.alternatives,['Thanks!','I appreciate it.','Much appreciated.']);
 // A second source-linked regional example must render through the generic
 // evidence pipeline with a real British alternative, not a manual patch.
 const evidence=await page.evaluate(async()=>{
  sourceLanguage='es-MX';targetLanguage='en-US';syncLanguagePair();
  document.querySelector('#translator-input').value='El resultado quedó chingón.';
  await renderTranslation();
  return {primary:document.querySelector('#natural-result').textContent,
    source:document.querySelector('#translator-input').value,
    evidence:document.querySelector('#usage-note').textContent,
    alternatives:translationWordingAlternatives().map(x=>x.text)};
 });
 assert.equal(evidence.primary,'The result turned out awesome.');
 assert.equal(evidence.source,'El resultado quedó chingón.');
 assert.match(evidence.evidence,/dictionary-attested/);
 assert.deepEqual(evidence.alternatives,['The result turned out brilliant.']);
 // The cards render when the closed Alternatives drawer is opened.
 await page.locator('#inline-translation-alternatives > summary').click();
 await page.waitForTimeout(100);
 const drawerDebug=await page.evaluate(()=>({
  open:document.querySelector('#inline-translation-alternatives')?.open,
  hidden:document.querySelector('#inline-translation-alternatives')?.hidden,
  content:document.querySelector('#inline-alternatives-list')?.textContent,
  cards:document.querySelectorAll('#inline-alternatives-list .full-reader-alternative-card').length,
  source:document.querySelector('#translator-input')?.value,
  value:document.querySelector('#natural-result')?.textContent
 }));
 assert.match(drawerDebug.content||'',/The result turned out brilliant/,JSON.stringify(drawerDebug));
 assert.doesNotMatch(drawerDebug.content||'',/No additional wording available/);
 await page.locator('#inline-translation-alternatives > summary').click();
 // User's phonetic transcription: offer probable slang without calling the spelling wrong.
 const vulgar=await page.evaluate(async()=>{
  sourceLanguage='es-EC';targetLanguage='en-US';syncLanguagePair();
  document.querySelector('#translator-input').value='Mamma huevos';
  await renderTranslation();
  return {
   result:document.querySelector('#natural-result').textContent,
   usage:document.querySelector('#usage-note').textContent,
   alternatives:translationWordingAlternatives().map(item=>item.text)
  };
 });
 assert.match(vulgar.result,/Possibly.*asshole.*verify what was heard/);
 assert.doesNotMatch(vulgar.result,/eggs/i);
 assert.match(vulgar.usage,/Dominican Republic and Venezuela.*does not establish Ecuadorian/);
 assert.ok(vulgar.alternatives.includes('Cocksucker.'));
 assert.ok(vulgar.alternatives.includes('Suck balls!'));
 // Test the actual user-visible Alternatives panel, not just its helper array.
 const optionsPanel=page.locator('#inline-translation-alternatives');
 await page.locator('#inline-translation-alternatives > summary').click();
 await page.waitForFunction(()=>document.querySelectorAll('#inline-alternatives-list .full-reader-alternative-card').length>=4);
 assert.match(await page.locator('#inline-alternatives-list').textContent(),/Fucking idiot.*Cocksucker.*Dickhead.*Suck balls/s);
 assert.doesNotMatch(await page.locator('#inline-alternatives-list').textContent(),/No additional wording available/);
 // Correct headword should also expose alternatives, without using free provider.
 const attested=await page.evaluate(async()=>{
  document.querySelector('#translator-input').value='mamagüevo';
  await renderTranslation();
  return {result:document.querySelector('#natural-result').textContent,
   alternatives:translationWordingAlternatives().map(x=>x.text)};
 });
 assert.equal(attested.result,'Asshole.');
 assert.deepEqual(attested.alternatives,['Fucking idiot.','Cocksucker.','Dickhead.']);
 await page.waitForFunction(()=>document.querySelectorAll('#inline-alternatives-list .full-reader-alternative-card').length===3);
 assert.doesNotMatch(await page.locator('#inline-alternatives-list').textContent(),/No additional wording available/);
 // Screenshot: Bolivian Spanish -> U.S./U.K. English must use the
 // reviewed positive EVENT sense of bacán, and render alternatives in cards.
 for(const [english,expected] of [['en-US','The concert was awesome.'],['en-GB','The concert was brilliant.']]){
  const concert=await page.evaluate(async english=>{
   sourceLanguage='es-BO';targetLanguage=english;syncLanguagePair();
   document.querySelector('#translator-input').value='El concierto estuvo bacán';
   await renderTranslation();
   return {source:document.querySelector('#translator-input').value,
    result:document.querySelector('#natural-result').textContent,
    note:document.querySelector('#usage-note').textContent,
    choices:translationWordingAlternatives().map(x=>x.text)};
  },english);
  assert.equal(concert.source,'El concierto estuvo bacán');
  assert.equal(concert.result,expected);
  assert.deepEqual(concert.choices,['The concert was great.','The concert was fantastic.','The concert was amazing.']);
  assert.match(concert.note,/different wealthy-person noun in Bolivia/);
  await page.waitForFunction(()=>document.querySelectorAll('#inline-alternatives-list .full-reader-alternative-card').length===3);
  assert.match(await page.locator('#inline-alternatives-list').textContent(),/The concert was fantastic/);
  assert.doesNotMatch(await page.locator('#inline-alternatives-list').textContent(),/No additional wording available/);
 }
 // Verify the exact mobile failure reported by the user.
 const variant=await page.evaluate(async()=>{
  sourceLanguage="es-EC";targetLanguage="en-US";syncLanguagePair();
  document.querySelector("#translator-input").value="El concierto estuvo bacana";
  await renderTranslation();
  return {source:document.querySelector("#translator-input").value,
    output:document.querySelector("#natural-result").textContent,
    visible:!document.querySelector("#translation-result").hidden,
    note:document.querySelector("#usage-note").textContent,
    choices:translationWordingAlternatives().map(x=>x.text)};
 });
 assert.equal(variant.source,"El concierto estuvo bacana");
 assert.equal(variant.output,"The concert was awesome.");
 assert.equal(variant.visible,true);
 assert.match(variant.note,/gender-agreement mismatch/);
 assert.equal(variant.choices.length,3);
 // Screenshot comparison: preserve the user's phonetic spelling and show the
 // requested contextual interpretation, with real visible choices on mobile.
 for(const input of [
  'Los pintores riatudos ,vergudos ,pijudos for ever',
  'Los pintores pitudos ,vergudos ,pijudos for ever'
 ]){
  const painted=await page.evaluate(async input=>{
   sourceLanguage='es-MX';targetLanguage='en-US';syncLanguagePair();
   document.querySelector('#translator-input').value=input;
   await renderTranslation();
   return {source:document.querySelector('#translator-input').value,
    result:document.querySelector('#natural-result').textContent,
    note:document.querySelector('#usage-note').textContent,
    choices:translationWordingAlternatives().map(x=>x.text)};
  },input);
  assert.equal(painted.source,input,'the heard words are never silently corrected');
  assert.equal(painted.result,'Badass, hardcore, cool-as-hell painters, forever.');
  assert.match(painted.note,/not independently verified spelling or region/);
  assert.equal(painted.choices.length,3);
  await page.waitForFunction(()=>document.querySelectorAll('#inline-alternatives-list .full-reader-alternative-card').length===3);
  assert.match(await page.locator('#inline-alternatives-list').textContent(),/Hardcore painters for life!/);
  assert.doesNotMatch(await page.locator('#inline-alternatives-list').textContent(),/No additional wording available/);
 }
 // Reload the same mobile page between independent feature scenarios.
 // A click/scroll during Alternatives must not contaminate the practice hold test.
 await page.reload();
 if(file==='index.html')await page.locator('.bottom-nav [data-open="translator-view"]').tap();
 await page.evaluate(()=>{
  sourceLanguage='en-US';targetLanguage='es-PA';syncLanguagePair();
  document.querySelector('#translator-input').value="I don't know if I want to work on this application tonight.";
  setEditableTranslation(document.querySelector('#translator-input').value,'No sé si quiero trabajar en esta aplicación esta noche.');
  document.querySelector('#translation-result').hidden=false;
 });
 const opener=page.locator('#practice-translation');
 await opener.scrollIntoViewIfNeeded();const box=await opener.boundingBox();
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
 assert.equal(await page.locator('#translation-speaking-practice .dictionary-practice').isVisible(),true,'holding the entry opens practice before finger release');
 assert.equal(await opener.evaluate(el=>getComputedStyle(el).webkitUserSelect||getComputedStyle(el).userSelect),'none');
 await page.locator('#translation-speaking-practice .dictionary-practice').evaluate(el=>el.dataset.retained='yes');
 await page.mouse.up();await opener.tap();
 assert.equal(await page.locator('#translation-speaking-practice .dictionary-practice').getAttribute('data-retained'),'yes','trailing clicks preserve the active practice panel');
 await page.waitForFunction(()=>{const r=document.querySelector('#natural-result').getBoundingClientRect();return r.top>=0&&r.top<120;},{},{timeout:3000});
 await page.waitForTimeout(300);
 const panel=page.locator('#translation-speaking-practice .dictionary-practice'),mic=panel.locator('.dictionary-practice-mic');
 const layout=await page.evaluate(()=>{
  const text=document.querySelector('#natural-result'),host=document.querySelector('#translation-speaking-practice'),mic=host.querySelector('.dictionary-practice-mic');
  const alternatives=document.querySelector('#inline-translation-alternatives');
  return {adjacent:text.nextElementSibling===alternatives && alternatives.nextElementSibling===host,textTop:text.getBoundingClientRect().top,textBottom:text.getBoundingClientRect().bottom,micTop:mic.getBoundingClientRect().top,micBottom:mic.getBoundingClientRect().bottom,height:innerHeight};
 });
 assert.equal(layout.adjacent,true,'the alternatives summary follows the draft and practice precedes copy and playback');
 assert.ok(layout.textTop>=0&&layout.micBottom<layout.height-65,'translation and microphone fit together above bottom navigation');
 assert.ok(layout.micTop-layout.textBottom<190,'no intervening secondary controls');
 assert.equal(await panel.locator('.translation-practice-controls .dictionary-practice-status').count(),1,'readiness stays beside the microphone when scrolling');
 const attempt=async(text,final)=>{
  await mic.tap();
  assert.equal(await panel.locator('.dictionary-practice-score').isVisible(),false,'each attempt starts without an old grade');
  assert.equal(await panel.locator('.dictionary-practice-progress span').count(),0,'old missing-word highlights are cleared');
  assert.equal(await panel.locator('.dictionary-practice-heard').textContent(),'');
  await page.evaluate(({text,final})=>{
   const r=window.feedbackRecognition;r.onstart?.();r.onaudiostart?.();
   if(text){const result=[{transcript:text}];result.isFinal=final;r.onresult({results:[result]});}
  },{text,final});
  await mic.tap();await page.evaluate(()=>feedbackRecognition.onend());
 };
 await attempt('No sé si quiero trabajare en esta aplicación esta noche',false);
 assert.equal(await panel.locator('.dictionary-practice-score').isVisible(),true);
 assert.match(await panel.locator('.dictionary-practice-score').textContent(),/Tentative.*90%/);
 assert.equal(await panel.locator('.dictionary-practice-coach').isVisible(),true);
 await page.waitForTimeout(400);
 const pinned=await panel.locator('.translation-practice-controls').boundingBox();
 if(!(pinned.y>=0&&pinned.y+pinned.height<602)){
  console.log('LAYOUT_DEBUG '+JSON.stringify(await page.evaluate(()=>({scrollY,innerHeight,active:document.activeElement?.id,source:document.querySelector('#translator-input').getBoundingClientRect().toJSON(),target:document.querySelector('#natural-result').getBoundingClientRect().toJSON(),ancestors:Array.from(document.querySelectorAll('#translation-speaking-practice,.translation-speaking-card,.dictionary-practice,.translation-practice-controls')).map(el=>({name:el.className||el.id,rect:el.getBoundingClientRect().toJSON(),position:getComputedStyle(el).position,overflow:getComputedStyle(el).overflow}))}))));
  console.log('LAYOUT_IMAGE '+(await page.screenshot()).toString('base64'));
 }
 assert.ok(pinned.y>=0&&pinned.y+pinned.height<602,'sentence and microphone remain visible while reading feedback: '+JSON.stringify(pinned));
 assert.match(await panel.locator('.dictionary-practice-coach p').textContent(),/trabajar en esta/);
 await attempt('No sé si quiero trabajar en esta aplicación esta noche',true);
 assert.match(await panel.locator('.dictionary-practice-score').textContent(),/(?:Recognized-word score|Coincidencia de palabras): 100%/);
 for(let repeat=0;repeat<3;repeat++){await attempt('No sé si quiero trabajar en esta aplicación esta noche',true);assert.match(await panel.locator('.dictionary-practice-score').textContent(),/100%/);}
 await attempt('',false);
 assert.equal(await panel.locator('.dictionary-practice-score').isVisible(),false);
 assert.equal(await panel.locator('.dictionary-practice-score').textContent(),'');
 assert.match(await panel.locator('.dictionary-practice-status').textContent(),/no transcript.*not scored|no devolvió texto.*no se puntuó/i);
 await context.close();console.log(engine+' '+file+': tentative/confirmed feedback, targeted retry, and empty attempt passed');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
