// CSS geometry regression using actual application controls and injected native layout rules.
// No network, translation provider, audio, or user data.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, webkit } = require(process.env.HABLA_PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve(__dirname, "..");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const native = fs.readFileSync(path.join(root, "ios/HablaEcuador/NativeSpeech.js"), "utf8");
const nativeRule = native.match(/#native-translation-workspace #translator-input\s*\{[^}]+\}/)?.[0];
assert.ok(nativeRule, "actual native injected rule exists");
const engine = process.env.HABLA_BROWSER_ENGINE || "chromium";
const type = engine === "webkit" ? webkit : chromium;
const launch = { headless: true, ...(engine === "chromium" ? { args: ["--no-sandbox"] } : {}) };
if (process.env.HABLA_CHROMIUM_EXECUTABLE && engine === "chromium") launch.executablePath = process.env.HABLA_CHROMIUM_EXECUTABLE;
const short = "Hello.";
const medium = ("Neutral example with words.\n").repeat(6);
const long = ("Neutral example with many words.\n").repeat(100);
(async () => {
 const browser = await type.launch(launch);
 try {
  for (const file of ["index.html", "translator.html"]) {
   const html = fs.readFileSync(path.join(root, file), "utf8");
   const field = id => {
    const match = html.match(new RegExp('<textarea\\b[^>]*id="'+id+'"[^>]*>[\\s\\S]*?<\\/textarea>'));
    assert.ok(match, id + " exists in " + file);
    return match[0];
   };
   for (const width of [320, 430]) for (const layout of ["web","native","native-music"]) {
    const isNative = layout !== "web";
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
    const wrapper = isNative ? "native-translation-workspace" : "shared-translation-workspace";
    await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><main id="translate-panel"><section id="'+wrapper+'"><div class="input-card">'+field("translator-input")+'</div></section></main><div class="conversation-composer">'+field("conversation-text")+'</div>'+field("face-edit-original")+(isNative?'<style>'+nativeRule+'</style>':''));
    if (layout === "native-music") await page.evaluate(()=>document.body.append(document.querySelector("#native-translation-workspace")));
    assert.ok(await page.evaluate(()=>CSS.supports("field-sizing","content")), engine + " requires a modern test engine");
    for (const id of ["translator-input", "conversation-text", "face-edit-original"]) {
      const box = page.locator("#"+id);
      const geometry = () => box.evaluate(el=>({h:el.getBoundingClientRect().height, scroll:el.scrollHeight, client:el.clientHeight, w:el.scrollWidth, cw:el.clientWidth}));
      await box.fill(short);
      const initial = await geometry();
      await box.fill(medium);
      const grown = await geometry();
      assert.ok(grown.h > initial.h + 25, JSON.stringify({id,file,width,isNative,initial,grown}));
      assert.ok(grown.h <= 420.5, "bounded growth");
      // Programmatic writes, as used by speech and import, must also grow.
      await box.evaluate((el,text)=>{el.value=text}, long);
      const capped = await geometry();
      assert.ok(capped.h <= 420.5 && capped.scroll > capped.client, "long text remains scrollable");
      assert.ok(capped.w <= capped.cw+1, "no horizontal overflow");
      assert.equal(await box.inputValue(),long);
      await box.fill(short);
      assert.ok(Math.abs((await geometry()).h-initial.h)<2,"shrinks when text is removed");
    }
    await page.close();
    console.log(engine,file,width,layout,"growth, cap, shrink, value preservation passed");
   }
  }
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
