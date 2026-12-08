/* Full-length source/translation reading tests with neutral 4500+ char text. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const playwright=require(process.env.HABLA_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),origin='https://mathewdmoore.github.io';
const spanish=["Misión","Nuestra organización ofrece formación.","","Visión","Aprendizaje continuo para la comunidad.","","Historia","Desde el año dos mil cinco brindamos atención y formación."].join("\n");
const english=["Mission","Our organization provides training.","","Vision","Continuous learning for the community.","","History","Since 2005 we have provided support and training."].join("\n");
const longSource=(spanish+"\n\n").repeat(30)+"Final source paragraph.";
const longTarget=(english+"\n\n").repeat(30)+"Final English paragraph.";
async function run(browser,file,width){
 const context=await browser.newContext({viewport:{width,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.origin!==origin||!url.pathname.startsWith('/habla-ecuador/'))return route.abort();
  const relative=decodeURIComponent(url.pathname.slice('/habla-ecuador/'.length))||'index.html';
  const target=path.resolve(root,relative);
  return target.startsWith(root+path.sep)&&fs.existsSync(target)&&fs.statSync(target).isFile()
   ?route.fulfill({path:target}):route.abort();
 });
 await page.addInitScript(() => window===window.top && localStorage.setItem("habla-tutorial-seen-v2","1"));
 await page.goto(origin+'/habla-ecuador/'+file+'?start=translate');
 await page.waitForFunction(()=>Boolean(window.HablaFullReader)&&document.querySelector('#source-full-text'));
 await page.evaluate(({longSource,longTarget})=>{
  const input=document.querySelector('#translator-input');input.value=longSource;
  setEditableTranslation(longSource,longTarget);
  document.querySelector('#translation-result').hidden=false;
 },{longSource,longTarget});
 await page.locator('#source-full-text').click();
 assert.equal(await page.locator('#full-text-reader').evaluate(el=>el.open),true,'expanded source opens fullscreen dialog');
 assert.equal(await page.locator('#full-reader-source').inputValue(),longSource,'complete pasted source preserved with all paragraphs');
 assert.equal(await page.locator('#full-reader-result').textContent(),longTarget,'complete translation preserved with all paragraphs');
 assert.equal(await page.locator('#full-reader-source').evaluate(el=>el.scrollHeight>500),true,'source grows far beyond original small text box');
 assert.equal(await page.locator('#full-reader-result').evaluate(el=>getComputedStyle(el).maxHeight==='none'||getComputedStyle(el).maxHeight==='0px'||getComputedStyle(el).maxHeight==='none'),true,'translation has no clipping height');
 const panel=await page.locator('#full-reader-source').evaluate(el=>({height:el.getBoundingClientRect().height,scrollHeight:el.scrollHeight,width:el.scrollWidth,clientWidth:el.clientWidth}));
 assert.ok(panel.height>400,'source expands rather than using 140px fixed editor');
 assert.ok(panel.width<=panel.clientWidth+2,'expanded text never scrolls horizontally');
 assert.ok(await page.locator('#full-text-reader').evaluate(el=>el.scrollHeight>el.clientHeight),'full document scrolls vertically as one dialog');
 const input=page.locator('#full-reader-source');
 await input.fill('Misión\nUno.\n\nVisión\nDos.\n\nHistoria\nTres.');
 assert.equal(await page.locator('#translator-input').inputValue(),'Misión\nUno.\n\nVisión\nDos.\n\nHistoria\nTres.','edits synchronize to real source');
 await page.locator('#full-reader-close').click();
 assert.equal(await page.locator('#full-text-reader').evaluate(el=>el.open),false,'close returns to app');
 assert.equal(await page.locator('#translator-input').inputValue(),'Misión\nUno.\n\nVisión\nDos.\n\nHistoria\nTres.','source edit survives close');
 // Reuse a fresh completed draft so the output reading action stays testable.
 await page.evaluate(({longSource,longTarget})=>{
  // Stop an earlier source-edit debounce before presenting the completed mock.
  clearTimeout(translationTimer);
  translationRequest += 1;
  document.querySelector('#translator-input').value=longSource;
  setEditableTranslation(longSource,longTarget);
  document.querySelector('#translation-result').hidden=false;
 },{longSource,longTarget});
 await page.locator('#translation-full-text').click();
 assert.equal(await page.locator('#full-text-reader').evaluate(el=>el.open),true,'translation opens same complete document');
 assert.equal(await page.locator('#full-reader-result').textContent(),longTarget);
 // Missing/blocked clipboard must select the requested translation, never source.
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined}));
 await page.locator('#full-reader-copy-target').evaluate(el=>el.click());
 assert.equal(await page.locator('#full-reader-copy-field').inputValue(),longTarget);
 assert.equal(await page.locator('#full-reader-source').inputValue(),longSource,'copy fallback cannot replace source');
 assert.deepEqual(await page.locator('#full-reader-copy-field').evaluate(el=>[el.selectionStart,el.selectionEnd,el.readOnly]),[0,longTarget.length,true]);
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(Error('blocked'))}}));
 await page.locator('#full-reader-copy-source').evaluate(el=>el.click());
 await page.waitForFunction(value=>document.querySelector('#full-reader-copy-field').value===value,longSource);
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#full-text-reader').evaluate(el=>el.open),false,'Escape closes full screen');
 // Inline Expand no longer crops the result at 55svh.
 await page.locator('#translation-expand').click();
 const style=await page.locator('#natural-result').evaluate(el=>({height:el.clientHeight,scrollHeight:el.scrollHeight,maxHeight:getComputedStyle(el).maxHeight,scrollY:getComputedStyle(el).overflowY}));
 assert.ok(style.height>=style.scrollHeight-4,'inline Expand reveals all the translated paragraphs: '+JSON.stringify(style));
 // After expanding a many-page result, WebKit Playwright can auto-scroll
 // the Collapse button endlessly. Dispatch its real click directly; the
 // full-screen and first Expand touch targets are tested above.
 await page.locator('#translation-expand').evaluate(el=>el.click());
 assert.equal(await page.locator('#translation-expand').getAttribute('aria-expanded'),'false','Collapse returns to compact mode');
 // Short paired view stays compact and reverses without translating again.
 await page.evaluate(()=>{
  document.querySelector('#translator-input').value='Hello there!';
  setEditableTranslation('Hello there!','¡Hola!');
  document.querySelector('#translation-result').hidden=false;
 });
 await page.locator('#source-full-text').click();
 assert.ok(await page.locator('#full-reader-source').evaluate(el=>el.clientHeight<180),'short source fits content');
 await page.locator('#full-reader-alternatives summary').click();
 assert.equal(await page.locator('#full-reader-alternatives').getAttribute('open'),'');
 assert.equal(await page.locator('#full-reader-reverse').isVisible(),true,'reverse stays available with alternatives expanded');
 assert.equal(await page.locator('.full-reader-jumps').evaluate(el=>getComputedStyle(el).position),'sticky');
 await page.locator('#full-reader-reverse').tap();
 assert.equal(await page.locator('#full-reader-source').inputValue(),'¡Hola!');
 assert.equal(await page.locator('#full-reader-result').textContent(),'Hello there!');
 await page.locator('#full-reader-reverse').tap();
 assert.equal(await page.locator('#full-reader-source').inputValue(),'Hello there!');
 assert.equal(await page.locator('#full-reader-result').textContent(),'¡Hola!');
 // Hidden stale placeholders cannot masquerade as a finished translation.
 await page.evaluate(()=>{
  document.querySelector('#translation-result').hidden=true;
  document.querySelector('#natural-result').textContent='Translating…';
 });
 await page.waitForFunction(()=>document.querySelector('#full-reader-result').textContent==='');
 assert.equal(await page.locator('#full-reader-reverse').isDisabled(),true);
 assert.equal(await page.locator('#full-reader-copy-target').isDisabled(),true);
 await page.evaluate(()=>{
  document.querySelector('#source-language-warning').hidden=true;
  document.querySelector('#retry-translation').addEventListener('click',event=>{
  event.stopImmediatePropagation();
  setEditableTranslation(document.querySelector('#translator-input').value,'Completed test draft.');
  document.querySelector('#translation-result').hidden=false;
 },{capture:true,once:true});});
 await page.locator('#full-reader-translate').click();
 await page.waitForFunction(()=>document.querySelector('#full-reader-result').textContent==='Completed test draft.');
 assert.equal(await page.locator('#full-reader-translation-state').textContent(),'');
 assert.equal(await page.locator('#full-reader-reverse').isEnabled(),true);
 // Actual local direct/conversational wording cards preserve the original.
 await page.evaluate(()=>{
  sourceLanguage='en-US';targetLanguage='es-EC';syncLanguagePair();
  const text='Do you want to go fishing with me?';
  document.querySelector('#translator-input').value=text;
  setEditableTranslation(text,'¿Te gustaría ir a pescar conmigo?');
  document.querySelector('#translation-result').hidden=false;
  document.querySelector('#literal-result').textContent='Direct version: ¿Quieres ir a pescar conmigo?';
 });
 await page.locator('#full-reader-alternatives').evaluate(el=>el.open=false);
 await page.locator('#full-reader-alternatives summary').first().click();
 await page.waitForFunction(()=>document.querySelector('.full-reader-alternative-card'));
 assert.equal(await page.locator('.full-reader-alternative-card').count(),1);
 await page.locator('#full-reader-alternatives-list-toggle').click();
 assert.equal(await page.locator('.full-reader-alternative-card').getAttribute('open'),null);
 assert.equal(await page.locator('#full-reader-reverse').isVisible(),true);
 await page.locator('#full-reader-alternatives-list-toggle').click();
 await page.locator('.full-reader-alternative-card button').filter({hasText:'Use this'}).click();
 assert.equal(await page.locator('#translator-input').inputValue(),'Do you want to go fishing with me?');
 assert.equal(await page.locator('#full-reader-result').textContent(),'¿Quieres ir a pescar conmigo?');
 await page.locator('#full-reader-reverse').tap();
 assert.equal(await page.locator('#full-reader-result').textContent(),'Do you want to go fishing with me?');
 await page.locator('#full-reader-close').click();
 await page.evaluate(()=>{
  window.proverbVoice=[];window.proverbClipboard=[];
  say=(text,lang)=>proverbVoice.push([text,lang]);
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>proverbClipboard.push(text)}});
  sourceLanguage='en-US';targetLanguage='es-EC';syncLanguagePair();
 });
 await page.locator('#translator-input').fill('Little by little, you go far.');
 await page.waitForFunction(()=>document.querySelector('#natural-result').textContent==='Poco a poco, se llega lejos.');
 const alternatives=page.locator('#inline-translation-alternatives');
 await alternatives.locator('summary').first().click();
 const walking=alternatives.locator('.full-reader-alternative-card').filter({hasText:'Poco a poco se anda lejos.'});
 await walking.waitFor();
 assert.match(await walking.textContent(),/documented in Santa Cruz, Bolivia/);
 assert.match(await walking.textContent(),/U\.S\. and U\.K\. English/);
 assert.match(await walking.getByRole('link',{name:'Santa Cruz proverb collection'}).getAttribute('href'),/^https:\/\/www\.soysantacruz\.com\.bo\//);
 await walking.getByRole('button',{name:'Hear / Escuchar'}).click();
 assert.deepEqual(await page.evaluate(()=>proverbVoice.at(-1)),['Poco a poco se anda lejos.','es-BO']);
 await walking.getByRole('button',{name:'Copy / Copiar'}).click();
 assert.equal(await page.evaluate(()=>proverbClipboard.at(-1)),'Poco a poco se anda lejos.');
 await walking.getByRole('button',{name:'Speaking practice / Práctica oral'}).click();
 assert.equal(await walking.locator('.dictionary-practice-target').textContent(),'Poco a poco se anda lejos.');
 assert.equal(await walking.locator('.dictionary-practice-target').getAttribute('lang'),'es-BO');
 assert.equal(await page.locator('#natural-result').textContent(),'Poco a poco, se llega lejos.');
 assert.equal(await page.evaluate(()=>navigator.onLine),true);
 assert.equal(await page.locator('#offline-use').isChecked(),false);
 const requests=[];
 page.on('request',request=>{if(new URL(request.url()).hostname==='api.mymemory.translated.net')requests.push(request.url());});
 for(const english of ['en-US','en-GB']){
  await page.locator('#translator-input').fill('');
  await page.locator('#source-language-select').selectOption(english);
  await page.locator('#target-language-select').selectOption('es-BO');
  await page.locator('#translator-input').fill('With patience, you get far.');
  await page.waitForFunction(()=>document.querySelector('#natural-result').textContent==='Con paciencia, llegas lejos.');
  const general=alternatives.locator('.full-reader-alternative-card').filter({hasText:'La paciencia te lleva lejos.'});
  await general.waitFor();
  assert.match(await general.textContent(),/General wording · editorial/);
  assert.equal(await general.getByRole('link').count(),0);
  await page.locator('#swap-button').click();
  assert.equal(await page.locator('#source-language-select').inputValue(),'es-BO');
  assert.equal(await page.locator('#target-language-select').inputValue(),english);
  assert.equal(await page.locator('#natural-result').textContent(),'With patience, you get far.');
  const plain=alternatives.locator('.full-reader-alternative-card').filter({hasText:'Patience can take you a long way.'}).first();
  await plain.waitFor();
  assert.match(await plain.textContent(),/General wording · editorial/);
  const regional=alternatives.locator('.full-reader-alternative-card').filter({hasText:'Poco a poco se anda lejos.'});
  assert.equal(await regional.getByRole('button',{name:'Use this / Usar esta'}).count(),0,'Spanish comparisons do not replace English');
 }
 assert.deepEqual(requests,[],'reviewed alternatives do not depend on the online provider');
 await page.evaluate(()=>{
  Object.defineProperty(HablaOffline,'ready',{configurable:true,value:true});
  HablaOffline.shouldUse=()=>true;
  HablaOffline.translate=async()=>'Hay que lavar el mantel de cuadros.';
  window.modelJobs=[];
  HablaOffline.alternatives=(text,way)=>new Promise(resolve=>modelJobs.push({text,way,resolve}));
 });
 await page.locator('#translator-input').fill('');
 await page.locator('#source-language-select').selectOption('en-GB');
 await page.locator('#target-language-select').selectOption('es-BO');
 await page.locator('#translator-input').fill('The checked tablecloth needs washing.');
 await page.waitForFunction(()=>window.modelJobs.length===1);
 await page.locator('#translation-full-text').click();
 await page.locator('#full-reader-alternatives').evaluate(el=>el.open=true);
 await page.locator('#full-reader-alternatives-list').getByRole('status').waitFor();
 assert.equal(await page.evaluate(()=>modelJobs.length),1,'both alternatives views share one request');
 await page.locator('#full-reader-reverse').click();
 assert.equal(await page.locator('#translator-input').inputValue(),'Hay que lavar el mantel de cuadros.');
 assert.equal(await page.locator('#natural-result').textContent(),'The checked tablecloth needs washing.');
 await page.evaluate(()=>modelJobs[0].resolve(['El mantel cuadriculado está para lavar.']));
 await page.waitForFunction(()=>modelJobs.length===2);
 assert.deepEqual(await page.evaluate(()=>modelJobs.map(({text,way})=>[text,way])),[
  ['The checked tablecloth needs washing.','en-ec'],['Hay que lavar el mantel de cuadros.','ec-en']
 ]);
 await page.evaluate(()=>modelJobs[1].resolve(['The checked tablecloth needs washing.','The checked tablecloth has to be washed.']));
 const fullChoices=page.locator('#full-reader-alternatives-list .full-reader-alternative-card');
 await fullChoices.getByText('The checked tablecloth has to be washed.',{exact:true}).waitFor();
 assert.equal(await fullChoices.count(),1,'late and duplicate candidates are excluded');
 await page.locator('#full-reader-close').click();
 assert.deepEqual(await alternatives.locator('.full-reader-alternative-card > summary').allTextContents(),
  ['The checked tablecloth has to be washed.']);
 assert.equal(await page.locator('#natural-result').textContent(),'The checked tablecloth needs washing.');
 assert.deepEqual(errors,[],'no JS errors');
 await context.close();
 console.log(file+' '+width+'px full length pasted text, both expanding actions, paragraph preservation, source editing and Escape passed');
}
(async()=>{
 const engine=process.env.HABLA_BROWSER_ENGINE||'chromium';
 const browser=await playwright[engine].launch(engine==='chromium'?{args:['--no-sandbox']}:{});
 try{for(const file of ['index.html','translator.html'])for(const width of [320,390])await run(browser,file,width);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
