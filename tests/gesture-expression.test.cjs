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

async function verify(){
 handler=()=>{throw Error('Gesture expression must not reach the provider');};
 for(const source of ['es-MX','es-EC','es-ES'])for(const target of ['en-US','en-GB']){
  run('sourceLanguage='+JSON.stringify(source)+';targetLanguage='+JSON.stringify(target)+';direction="ec-en";translationPurpose="everyday"');
  element('#translator-input').value='Corte de mangas';
  await run('renderTranslation()');
  assert.equal(element('#natural-result').textContent,'an obscene arm gesture');
  assert.equal(element('#translator-input').value,'Corte de mangas');
  assert.match(element('#usage-note').innerHTML,/physically distinct/);
  assert.match(element('#usage-note').innerHTML,/https:\/\/dle.rae.es\/corte/);
  assert.equal(await run('requestGeneralTranslation("Corte de manga","ec-en",{source:sourceLanguage,target:targetLanguage,onDevice:true})'),'an obscene arm gesture');
 }
 const c=run('HablaSpanishContext');
 assert.equal(c.gestureExpression('hacer una peineta',{source:'es-ES'}).text,'to give someone the middle finger');
 assert.equal(c.gestureExpression('Estoy haciendo un corte de manga',{source:'es-MX'}).text,'I’m making an obscene arm gesture');
 for(const text of ['peineta','No hice un corte de mangas','El corte de mangas apareció en el informe.','"corte de mangas"','corte de mangasas','corte de mangas y otra cosa'])assert.equal(c.gestureExpression(text),null,text);
 assert.equal(c.gestureExpression('Corte de mangas',{purpose:'academic'}),null);
 assert.equal(c.gestureExpression('Corte de mangas',{source:'en-US',target:'es-MX'}),null);
 assert.equal(requests.length,0);
 console.log('PASS: exact screenshot input in Mexican/Ecuadorian/Spain Spanish to US/UK English; source preserved; source note rendered; local/offline route; action phrase grammar; quotations, negation, academic and passage boundaries.');
}
verify().catch(e=>{console.error(e);process.exitCode=1;});
