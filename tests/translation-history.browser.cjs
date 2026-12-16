// Local history on two app entry points, 320/390 px, without a translation network.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const playwright=require(process.env.HABLA_PLAYWRIGHT_MODULE||"playwright");
const root=path.resolve(__dirname,".."),origin="https://mathewdmoore.github.io";
async function run(browser,file,width,checkMigration=false){
 const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const page=await context.newPage(),errors=[],translationRequests=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",req=>{if(req.url().includes("mymemory.translated.net"))translationRequests.push(req.url());});
 await page.route("**/*",route=>{
  const url=new URL(route.request().url());
  if(url.origin!==origin||!url.pathname.startsWith("/habla-ecuador/"))return route.abort();
  const rel=decodeURIComponent(url.pathname.slice("/habla-ecuador/".length))||"index.html";
  const local=path.resolve(root,rel);
  return local.startsWith(root+path.sep)&&fs.existsSync(local)&&fs.statSync(local).isFile()
   ?route.fulfill({path:local}):route.abort();
 });
 await page.addInitScript(()=>{window===window.top && localStorage.setItem("habla-tutorial-seen-v2","1");});
 if(checkMigration)await page.addInitScript(()=>{
  if(window!==window.top || sessionStorage.getItem("history-fixture"))return;
  sessionStorage.setItem("history-fixture","1");
  localStorage.setItem("habla-ecuador-translation-history-v1",JSON.stringify({
   version:1,enabled:true,items:[{source:"Un recuerdo de 2025",target:"A memory from 2025",
   sourceLanguage:"es-EC",targetLanguage:"en-US",id:"legacy",
   date:"2025-02-03T10:00:00.000Z"}]
  }));
 });
 await page.goto(origin+"/habla-ecuador/"+file+"?start=translate");
 if(checkMigration){
  await page.waitForFunction(()=>HablaTranslationHistory.count===1);
  await page.evaluate(()=>{
   for(let index=0;index<35;index++)
    HablaTranslationHistory.queue(()=>({source:"Nuevo "+index,target:"New "+index,
     sourceLanguage:"es-EC",targetLanguage:"en-US",purpose:"everyday"}));
  });
  await page.waitForFunction(()=>HablaTranslationHistory.count===36);
  await page.reload();
  await page.waitForFunction(()=>HablaTranslationHistory.count===36);
  await page.locator("#translation-history > summary").click();
  await page.locator(".history-entry").first().waitFor();
  assert.equal(await page.locator(".history-entry").count(),30);
  await page.locator("#history-show-more").click();
  assert.equal(await page.locator(".history-entry").count(),36);
  await page.locator("#history-search").fill("2025-02-03");
  assert.equal(await page.locator(".history-entry").count(),1);
  assert.match(await page.locator(".history-entry").textContent(),/Un recuerdo de 2025/);
  assert.equal(await page.evaluate(()=>localStorage.getItem("habla-ecuador-translation-history-v1")),null);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log("Legacy migration, 36 entries across reload and date search passed");
  return;
 }
 await page.waitForSelector("#translation-history");
 assert.equal(await page.locator("#translation-history").getAttribute("open"),null,"compact by default");
 assert.equal(await page.locator("#history-auto-save").isChecked(),true);
 await page.evaluate(()=>{
  sourceLanguage="es-EC";targetLanguage="en-US";syncLanguagePair();
  document.querySelector("#translator-input").value="¿Cómo estás?";
  document.querySelector("#translation-result").hidden=false;
  setEditableTranslation("¿Cómo estás?","How are you?");
 });
 await page.waitForFunction(()=>HablaTranslationHistory.count===1);
 await page.locator("#translation-history > summary").click();
 await page.locator(".history-entry").first().waitFor();
 assert.equal(await page.locator("#history-results .history-entry").count(),1);
 assert.match(await page.locator("#history-results").textContent(),/¿Cómo estás\?/);
 assert.match(await page.locator("#history-results").textContent(),/How are you/);
 await page.locator("#history-auto-save").uncheck();
 await page.getByText(/Automatic saving disabled/).waitFor();
 await page.evaluate(()=>{
  document.querySelector("#translator-input").value="Buenos días.";
  document.querySelector("#translation-result").hidden=false;
  setEditableTranslation("Buenos días.","Good morning.");
 });
 await page.waitForTimeout(250);
 assert.equal(await page.locator("#history-results .history-entry").count(),1,"off prevents automatic saves");
 await page.locator("#history-save-current").click();
 await page.waitForFunction(()=>HablaTranslationHistory.count===2);
 assert.equal(await page.locator("#history-results .history-entry").count(),2,"explicit Save works even when auto-save is off");
 await page.locator("#history-search").fill("buenos");
 assert.equal(await page.locator("#history-results .history-entry").count(),1,"source search");
 await page.locator("#history-search").fill("morning");
 assert.equal(await page.locator("#history-results .history-entry").count(),1,"translation search");
 await page.locator("#history-search").fill("");
 const earlier=translationRequests.length;
 await page.locator('#history-results .history-entry').last().locator('[data-history-action="open"]').click();
 assert.equal(await page.locator("#translator-input").inputValue(),"¿Cómo estás?","original is restored");
 assert.equal(await page.locator("#natural-result").textContent(),"How are you?","saved translation is restored verbatim");
 assert.equal(await page.locator("#source-language-select").inputValue(),"es-EC");
 assert.equal(await page.locator("#target-language-select").inputValue(),"en-US");
 assert.equal(translationRequests.length,earlier,"restoration never calls remote translation");
 await page.locator("#translation-history > summary").click();
 await page.locator("#history-results .history-entry").first().locator('[data-history-action="delete"]').click();
 await page.getByText(/Entry deleted/).waitFor();
 assert.equal(await page.locator("#history-results .history-entry").count(),1,"individual deletion");
 await page.locator("#history-clear").click();
 assert.equal(await page.locator("#history-confirm-clear").isVisible(),true,"clear requires confirmation");
 await page.locator("#history-cancel-clear").click();
 assert.equal(await page.locator("#history-results .history-entry").count(),1,"cancel keeps data");
 await page.locator("#history-clear").click();
 await page.locator("#history-confirm-clear").click();
 await page.getByText(/History cleared/).waitFor();
 assert.equal(await page.locator("#history-results .history-entry").count(),0,"confirmed clear empties storage");
 await page.reload();
 await page.waitForSelector("#translation-history");
 await page.waitForFunction(()=>document.querySelector("#history-auto-save").checked===false);
 await page.locator("#translation-history > summary").click();
 assert.equal(await page.locator("#history-results .history-entry").count(),0,"deletion persists over reload");
 assert.equal(await page.locator("#history-auto-save").isChecked(),false,"preference persists over reload");
 assert.deepEqual(errors,[],"no browser JavaScript errors");
 await context.close();
 console.log(file+" "+width+"px: auto save, search both languages, manual save, private restore, delete, clear and persistence passed");
}
(async()=>{
 const engine=process.env.HABLA_BROWSER_ENGINE||"chromium";
 const browser=await playwright[engine].launch(engine==="chromium"?{args:["--no-sandbox"]}:{});
 try{await run(browser,"translator.html",390,true);for(const file of ["index.html","translator.html"])for(const width of [320,390])await run(browser,file,width);}
 finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
