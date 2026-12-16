const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {analyse,refine,workSense,prepare,residue,slang,chooseSlangMeaning,dictionary,translateEnglishVulgarity,translateIndifferenceExpression,wordMeanings,figurativeExpression,documentedVulgarInsult,reviewedExample}=require('../spanish-context.js');
// The regional reference file already has reviewed example pairs. The
// translator must reuse them only where the sense is source-attested.
const guambra=reviewedExample('Ese guambra llegó temprano.',{source:'es-EC',target:'en-US'});
assert.equal(guambra.text,'That kid arrived early.');
assert.match(guambra.note,/southwestern Colombia|Ecuador/);
assert.equal(guambra.exampleId,'v116-guambra');
assert.equal(reviewedExample('Ese guambra llegó temprano.',{source:'es-BO',target:'en-US'}),null,
 'Ecuador/Colombia vocabulary must not be relabeled as Bolivian');
assert.equal(reviewedExample('Ese guambra llegó temprano, ¡hola!',{source:'es-EC',target:'en-US'}),null,
 'never force a documented example into a longer unrelated sentence');
assert.equal(reviewedExample('“Ese guambra llegó temprano.”',{source:'es-EC',target:'en-US'}),null,
 'quoted research or a line from a recording needs the surrounding context');
assert.equal(reviewedExample('Ese guambra llegó temprano.',{source:'es-EC',target:'en-US',purpose:'academic'}),null);
assert.equal(reviewedExample('That kid arrived early.',{source:'en-US',target:'es-EC'}).text,
 'Ese guambra llegó temprano.');
assert.equal(reviewedExample('That kid arrived early.',{source:'en-US',target:'es-BO'}),null);
const hatContext=reviewedExample('Me puse el llucho para salir',{source:'es-EC',target:'en-US',allowOtherRegion:true});
assert.equal(hatContext.local,false);
assert.equal(hatContext.region,'es-BO');
assert.ok(hatContext.alternatives.some(choice=>choice.comparisonOnly && /Ecuador/.test(choice.note)));
assert.equal(reviewedExample('Before I went out, I put on the woollen hat with earflaps.',{source:'en-GB',target:'es-BO'}).text,
 'Me puse el llucho para salir.');
assert.equal(reviewedExample('sentón',{source:'es-EC',target:'en-US',allowOtherRegion:true}),null);
const mexicanExample=reviewedExample('El resultado quedó chingón.',{source:'es-MX',target:'en-US'});
assert.equal(mexicanExample.text,'The result turned out awesome.');
assert.equal(mexicanExample.alternatives.length,1);
assert.equal(mexicanExample.alternatives[0].text,'The result turned out brilliant.');
assert.match(mexicanExample.alternatives[0].label,/U.K. English/);
assert.equal(reviewedExample('El resultado quedó chingón.',{source:'es-BO',target:'en-US'}),null);
assert.equal(reviewedExample('Me puse el llucho para salir.',{source:'es-BO',target:'en-US'}).text,
 'I put on the wool hat with earflaps before going out.');
assert.equal(reviewedExample('Me puse el llucho para salir.',{source:'es-EC',target:'en-US'}),null,
 'Bolivian hat must not become Ecuadorian naked-person sense');
const wealthy=reviewedExample('Ese bacán tiene varios negocios.',{source:'es-BO',target:'en-GB'});
assert.equal(wealthy.text,'That wealthy person owns several businesses.');
assert.equal(reviewedExample('El concierto estuvo bacán.',{source:'es-BO',target:'en-US'}),null,
 'Bolivian adjective is not dictionary-attested by the wealthy-person sense');
// User-supplied screenshots: "Mamma huevos" is not literally "Mamma Eggs".
for(const locale of ['es-EC','es-VE','es-DO']){
 for(const target of ['en-US','en-GB']){
  const typo=documentedVulgarInsult('Mamma huevos',{source:locale,target});
  assert.ok(typo?.uncertain,'malformed source is flagged as uncertain');
  assert.match(typo.text,/Possibly.*asshole.*verify what was heard/);
  assert.match(typo.note,/write.*capture an unfamiliar sound.*suck my balls/i);
  assert.equal(documentedVulgarInsult('mamagüevo',{source:locale,target}).text,'Asshole.');
  assert.equal(documentedVulgarInsult('MAMAHUEVOS!',{source:locale,target}).text,'Assholes.');
  assert.equal(documentedVulgarInsult('mamaguevo',{source:locale,target}).text,'Asshole.');
 }
}
assert.ok(documentedVulgarInsult('Mamma huevos',{source:'es-EC'}).alternatives.some(x=>x.text==='Suck balls!'&&/uncertain/i.test(x.label)));
for(const invalid of ['huevos','mamma eggs','Mamma huevos por favor','“Mamma huevos”','mamaguévo hay','mama huevo y pan']){
 assert.equal(documentedVulgarInsult(invalid,{source:'es-EC'}),null,'no guess or partial rewrite: '+invalid);
}
assert.equal(documentedVulgarInsult('Mamma huevos',{source:'es-VE',purpose:'academic'}),null);
assert.equal(documentedVulgarInsult('Mamma huevos',{source:'en-US'}),null);
assert.equal(documentedVulgarInsult('Mamma huevos',{target:'es-EC'}),null);
const regionalInsult=dictionary({region:'es-DO',query:'mamma huevos',tone:'caution'});
assert.equal(regionalInsult.length,1);
assert.equal(regionalInsult[0].term,'mamagüevo / mamahuevo');
assert.deepEqual(regionalInsult[0].regions,['es-VE','es-DO']);
assert.match(regionalInsult[0].url,/asale\.org\/damer/);
assert.equal(dictionary({region:'es-VE',query:'mamaguevo',tone:'caution'}).length,1);
assert.equal(dictionary({region:'es-EC',query:'mamma huevos'}).length,0,'selected Ecuador does not imply attested Ecuadorian origin');
assert.equal(dictionary({region:'en-US',target:'es-DO',query:'cocksucker',tone:'caution'}).length,1);
assert.equal(dictionary({region:'es-DO',query:'mamma huevos',tone:'mild'}).length,0);
assert.match(analyse('Mamma huevos',{source:'es-EC',target:'en-US'})[0].detail,/Dominican Republic and Venezuela.*does not establish Ecuadorian/);
const leona='¡Tengo una leona!';
assert.equal(figurativeExpression(leona,{source:'es-EC',target:'en-GB'}).text,'I could eat a horse!');
assert.equal(figurativeExpression(leona).preferIdiomatic,true);
for(const settings of [{source:'es-MX',purpose:'academic'},{source:'es-MX'},{source:'es-EC',purpose:'academic'}]){
 assert.equal(figurativeExpression(leona,settings).preferIdiomatic,false);
 assert.match(analyse(leona,settings).find(item=>item.kind==='regional-idiom').detail,/I could eat a horse.*I have a lioness.*Guayaquil/);
}
for(const text of ['Tengo una leona en el zoológico.','No tengo una leona.','“Tengo una leona”','¿Tengo una leona?']){
 assert.equal(figurativeExpression(text),null);
}
assert.ok(dictionary({query:'could eat a horse',region:'en-US',target:'es-EC',usage:'metaphor'}).some(entry=>entry.term==='tengo una leona'));
assert.equal(dictionary({query:'tengo una leona',region:'es-MX'}).length,0);
assert.equal(translateIndifferenceExpression('Me vale verga').text,"I don't give a fuck");
assert.equal(translateIndifferenceExpression('A mí me vale verga.').text,"I don't give a fuck.");
assert.equal(translateIndifferenceExpression('Te vale verga.').text,"You don't give a fuck.");
assert.equal(translateIndifferenceExpression('Nos vale verga!').text,"We don't give a fuck!");
assert.equal(translateIndifferenceExpression('“Me vale verga.”').text,"“I don't give a fuck.”");
assert.equal(translateIndifferenceExpression('"Me vale verga".').text,'"I don\'t give a fuck".');
for(const text of ['No me vale verga','No vale mi verga','Me vale verga, pero sí me importa.','El investigador citó “Me vale verga”.','Me vale verga\nOtra frase','A mí te vale verga','Me vale una verga','“Me vale verga"'])assert.equal(translateIndifferenceExpression(text),null,'no unsupported negation, expanded phrase or prose override');
assert.equal(translateIndifferenceExpression('Me vale verga',{source:'es-VE'}),null);
assert.equal(translateIndifferenceExpression('Me vale verga',{target:'es-BO'}),null);
assert.match(dictionary({region:'es-EC',query:'me vale verga'})[0].us,/don't give a fuck/);
assert.equal(wordMeanings('chinga',{source:'es-MX'}).length,4);
assert.equal(wordMeanings('CHINGAR!',{source:'es-EC'}).length,2);
assert.equal(wordMeanings('chingarse',{source:'es-MX'}).length,2);
assert.equal(wordMeanings('en chinga',{source:'es-MX'})[0].text,'really fast / in a hurry');
for(const text of ['"chinga"','No me chingues.','Una chinga de trabajo.','chinga y otra cosa'])assert.equal(wordMeanings(text,{source:'es-MX'}).length,0);
assert.equal(wordMeanings('chinga',{source:'es-MX',purpose:'academic'}).length,0);
assert.equal(wordMeanings('chinga',{source:'en-US'}).length,0);
assert.equal(wordMeanings('chinga',{target:'es-BO'}).length,0);
assert.equal(analyse('chinga',{source:'es-MX'}).find(item=>item.kind==='word-senses').choices.length,4);
assert.ok(analyse('No me chingues.',{source:'es-MX'}).some(item=>item.kind==='ambiguous-slang'));
assert.ok(dictionary({region:'es-MX',query:'chinga'}).some(entry=>entry.term==='en chinga'));
// Clinical vocabulary stays visible without vulgarity and does not acquire a
// slang reading just because a country is selected. Fixed phrases keep scope.
const clinical=dictionary({region:'es-EC',category:'clinical',tone:'mild'});
for (const term of ['hombro','rodilla','corazón','cerebro','piel','riñón','páncreas','médula espinal','testículo']) {
  assert.ok(clinical.some(entry => entry.term === term), term);
}
for (const region of ['es-EC','es-CU','es-GT','es-ES','es-GQ']) {
  assert.ok(dictionary({region,usage:'clinical',query:'muneca'}).some(entry => entry.us === 'wrist'));
}
assert.ok(dictionary({region:'en-GB',target:'es-PE',category:'clinical',query:'oesophagus'}).some(entry => entry.term === 'esófago'));
assert.ok(clinical.every(entry=>entry.register==='Clinical / neutral'));
assert.equal(dictionary({region:'all',category:'clinical',tone:'caution'}).length,0);
assert.equal(dictionary({region:'es-BO',category:'clinical',query:'hysterectomy'})[0].term,'histerectomía');
assert.equal(dictionary({region:'en-US',category:'clinical',query:'urethra',target:'es-EC'})[0].term,'uretra');
assert.equal(dictionary({region:'es-EC',category:'literal',query:'verga'})[0].speech,'verga');
assert.equal(dictionary({region:'es-EC',category:'slang',query:'de la verga'}).length,0,'no Mexican idioms silently relabelled Ecuadorian');
assert.ok(dictionary({region:'es-MX',category:'slang',query:'verga'}).some(entry=>entry.term==='de la verga'));
assert.ok(dictionary({region:'es-BO',category:'slang',query:'ni verga'}).some(entry=>/refusal reading/.test(entry.note)));
assert.equal(dictionary({region:'en-GB',category:'slang',query:'bollock'})[0].term,'cojón / cojones');
assert.equal(dictionary({region:'en-US',category:'slang',query:'bollock'}).length,0);
assert.equal(dictionary({region:'all',query:'crotolamo'}).length,0,'recording-only joke is not a validated medical term');
for (const source of ['en-US','en-GB']) for (const target of ['es-EC','es-BO','es-MX','es-VE','es-PE','es-CO']) {
 assert.equal(translateEnglishVulgarity('Fuck off!',{source,target}).text,'¡Vete a la mierda!');
 assert.equal(translateEnglishVulgarity('Shit!',{source,target}).text,'¡Mierda!');
 assert.match(translateEnglishVulgarity('Fuck off!',{source,target}).scope,/country-specific naturalness review pending/);
}
assert.equal(translateEnglishVulgarity('Fuck!').text,'¡Mierda!');
assert.equal(translateEnglishVulgarity('Don’t fuck with me.').text,'No me jodas.');
assert.equal(translateEnglishVulgarity('What the fuck is going on?').text,'¿Qué carajo está pasando?');
assert.equal(translateEnglishVulgarity('Not a fucking chance!').text,'¡Y una mierda!');
for(const text of ['fuck','shit','"Fuck off!"','“Fuck off!”','Tell me why people say fuck off.','Fuck off! Another sentence.'])assert.equal(translateEnglishVulgarity(text),null);
assert.equal(translateEnglishVulgarity('Fuck off!',{purpose:'academic'}),null);
assert.equal(translateEnglishVulgarity('Fuck off!',{source:'es-EC'}),null);
assert.equal(translateEnglishVulgarity('Fuck off!',{target:'en-GB'}),null);
assert.ok(dictionary({region:'en-US',target:'es-EC',query:'fuck',tone:'caution'}).some(entry=>entry.term==='¡Vete a la mierda!'));
assert.equal(dictionary({region:'en-US',target:'es-EC',query:'fuck',tone:'mild'}).length,0);
assert.ok(!dictionary({region:'en-GB',target:'es-EC',query:'no mames'}).length);
assert.equal(dictionary({region:'en-GB',target:'es-MX',query:'no mames'}).length,1);
for (const region of ['es-EC','es-BO','es-MX','es-VE','es-PE','es-CO']) {
 const entries=dictionary({region});
 assert.ok(entries.length>0);
 assert.ok(entries.every(entry=>entry.regions.includes(region)&&entry.url.startsWith('https://')&&entry.us&&entry.uk));
}
assert.equal(dictionary({region:'monterrey'})[0].term,'huerco / huerca');
const quito=dictionary({region:'quito'});
assert.equal(quito.length,1);
assert.equal(quito[0].term,'chulla');
assert.match(quito[0].us,/single \/ unmatched/);
assert.match(quito[0].note,/bare word/);
assert.match(quito[0].uncertainty,/not exclusive to Quito/);
assert.equal(quito[0].references.length,2);
assert.equal(dictionary({region:'es-EC',category:'slang',query:'chulla',tone:'mild'})[0].term,'chulla');
assert.equal(dictionary({region:'es-MX',query:'chulla'}).length,0,'Quito evidence does not become Mexican guidance');
assert.equal(dictionary({region:'quito',query:'chullita'}).length,0,'an unvalidated related form does not match the entry');
assert.equal(dictionary({region:'quito',query:'camel'}).length,0,'unrelated meanings do not match');
for(const page of ['index.html','translator.html']) {
 const html=fs.readFileSync(path.join(__dirname,'..',page),'utf8');
 assert.equal(html.split('<option value="quito">Quito</option>').length-1,1,`${page} exposes one compact Quito filter`);
}
const appSource=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
assert.match(appSource,/Evidence limit:<\/b>/,'regional cards expose uncertainty metadata');
assert.match(appSource,/quito:"es-EC"/,'Quito audio uses the Ecuadorian locale');
assert.equal(dictionary({region:'mexico-city'}).length,2);
assert.equal(dictionary({region:'bogota'}).length,2);
assert.deepEqual(dictionary({region:'caracas'}),[],'no invented city attestation');
assert.equal(dictionary({query:'NO MAMES',region:'all',tone:'mild'}).length,0);
assert.equal(dictionary({query:'NO MAMES',region:'all',tone:'caution'}).length,1);
assert.equal(dictionary({region:'en-US'}).length,dictionary({region:'all'}).length);
assert.equal(dictionary({region:'en-GB'}).length,dictionary({region:'all'}).length);
assert.ok(dictionary({query:'buddy',region:'en-US'}).some(entry=>entry.term==='pana'));
assert.ok(dictionary({query:'mate',region:'en-GB'}).some(entry=>entry.term==='pana'));
assert.ok(!dictionary({query:'mate',region:'en-US'}).some(entry=>entry.term==='pana'),'search uses selected English gloss');
assert.equal(dictionary({query:'no mames',region:'en-GB',tone:'mild'}).length,0);
assert.ok(dictionary({query:'Bogota',region:'all'}).length>0,'accent-insensitive city search');
assert.equal(dictionary({query:'broke',region:'es-EC'})[0].term,'chiro / chira');
assert.match(dictionary({query:'pata',region:'es-EC'})[0].scope,/group of friends/i);
assert.match(dictionary({query:'pata',region:'es-PE'})[0].us,/buddy/);
const copy=dictionary({region:'all'});
copy[0].regions.length=0;
assert.ok(dictionary({region:'all'})[0].regions.includes('es-EC'),'browsing cannot mutate translator data');
assert.equal(chooseSlangMeaning("Don't suck, dude! That child is coming.",'surprise'),'No fucking way, dude! That child is coming.');
assert.equal(chooseSlangMeaning('Do not suck!','rebuke'),'Stop bullshitting!');
assert.equal(chooseSlangMeaning('Don’t suck!','rebuke'),'Stop bullshitting!');
for(const text of ['"Do not suck!"','Do not suck! Do not suck!','Something else.'])assert.equal(chooseSlangMeaning(text,'surprise'),text);
assert.equal(chooseSlangMeaning('Do not suck!','unknown'),'Do not suck!');
assert.deepEqual(residue('No mames. No mames.','Do not suck.',{region:'es-MX'})[0].choices,[]);
const usage=(text,source='es-EC',target='en-GB')=>slang(text,{source,target});
assert.equal(prepare('Ese huerco viene.',{source:'es-MX'}),'Ese niño viene.');
assert.equal(prepare('Las huercas vienen.',{source:'es-MX'}),'Las niñas vienen.');
for(const text of ['El restaurante Huerco.','El Huerco viene.','"Ese huerco viene."','El huerco es un demonio.'])assert.equal(prepare(text,{source:'es-MX'}),text);
assert.equal(prepare('Ese huerco viene.',{source:'es-EC'}),'Ese huerco viene.');
assert.equal(prepare('Ese huerco viene.',{source:'es-MX',purpose:'academic'}),'Ese huerco viene.');
assert.equal(residue('¡No mames!','Do not suck!',{region:'es-MX'})[0].kind,'slang-literal');
assert.equal(residue('¡No mames!','No fucking way!',{region:'es-MX'}).length,0);
assert.equal(residue('No mames leche.','Do not suck milk.',{region:'es-MX'}).length,0);
assert.equal(residue('No mames.','Do not suck.',{region:'es-EC'}).length,0);
assert.match(usage('Ese huerco viene.','es-MX')[0].detail,/Monterrey/);
assert.equal(usage('Huerco','es-VE').length,0,'country clues do not silently become universal');
assert.equal(usage('huercote','es-MX').length,0,'whole words only');
assert.equal(usage('égüeyé','es-MX').length,0,'Unicode word boundaries');
assert.match(usage('¡No mames, güey!','es-MX','en-US')[1].detail,/U.S. options/);
assert.equal(usage('¡No mames, güey!','es-MX').length,2);
assert.match(usage('Wey','es-MX')[0].detail,/mate/);
assert.equal(usage('¡Coño de su madre!','es-VE').length,1,'long expressions do not duplicate nested notes');
assert.equal(usage('¡Coño de su madre! Otro coño.','es-VE').length,2,'independent later words remain recognized');
assert.equal(usage('Un cono de helado.','es-EC').length,0,'ñ is not n');
assert.match(usage('La chama vino con su pana.','es-VE')[0].detail,/Caracas-specific review pending/);
assert.match(usage('Mi pata llega.','es-PE')[0].detail,/Lima-specific/);
assert.match(usage('Mi pata llega.','es-EC')[0].detail,/group of friends/);
assert.match(usage('Es huevón.','es-MX')[0].detail,/lazy person/);
assert.match(usage('Es huevón.','es-PE')[0].detail,/idiot/);
assert.equal(usage('Ni huevón.','es-PE').length,1,'refusal gets the phrase reading');
assert.match(usage('Parce, esa gonorrea.','es-CO')[1].detail,/Bogotá/);
assert.match(usage('La prueba de gonorrea.','es-CO','en-US')[0].detail,/Medical context: gonorrhea/);
assert.doesNotMatch(usage('La prueba de gonorrea.','es-CO')[0].detail,/Offensive insult/);
assert.match(usage('¡Pucha!','es-BO')[0].detail,/Mild euphemistic/);
assert.match(usage('¡Puta!','es-BO')[0].detail,/Vulgar/);
assert.match(usage('¡Chuta!')[0].detail,/Mild informal/);
assert.equal(slang('No mames.',{source:'es-MX',purpose:'academic'}).length,0);
assert.equal(slang('No mames.',{source:'en-US'}).length,0);
assert.equal(usage('"No mames."','es-MX').length,1,'notes can explain quoted speech without rewriting it');
assert.equal(prepare('¡No mames, güey!'),'¡No mames, güey!','recognition never sanitizes or rewrites profanity');
assert.equal(refine('My buddy.','Mi pata.').text,'My buddy.','no automatic ambiguity resolution');
assert.equal(prepare('Mis cajas de cartón chiquitas.'),'Mis cajas de cartón pequeñas.');
assert.equal(prepare('Los vasos son chiquitos.'),'Los vasos son pequeños.');
assert.equal(prepare('El restaurante Chiquito tiene mesas.'),'El restaurante Chiquito tiene mesas.');
assert.equal(prepare('La casa de Chiquito.'),'La casa de Chiquito.');
assert.equal(prepare('"Las cajas chiquitas."'),'"Las cajas chiquitas."');
assert.equal(prepare('Las cajas chiquitas.',{purpose:'academic'}),'Las cajas chiquitas.');
assert.equal(residue('Las cajas chiquitas.','Chiquitas boxes.').length,1);
assert.equal(residue('Las cajas chiquitas.','Small boxes.').length,0);
assert.equal(residue('La salsa es cumbia.','The salsa is cumbia.').length,0);
assert.equal(residue('El restaurante Chiquito.','The Chiquito restaurant.').length,0);
assert.equal(residue('Las cajas chiquitas.','"Chiquitas" boxes.').length,0);
assert.equal(residue('Las cajas chiquitas.','Chiquitas boxes.',{purpose:'academic'}).length,0);
assert.equal(refine('Come, heart, listen.','Ven, corazón, escucha.').text,'Come, sweetheart, listen.');
assert.equal(refine('The heart is an organ.','El corazón es un órgano.').text,'The heart is an organ.');
assert.equal(refine('Come, heart, listen.','Ven, corazón, escucha.',{purpose:'academic'}).text,'Come, heart, listen.');
assert.equal(refine('"Come, heart, listen."','"Ven, corazón, escucha."').text,'"Come, heart, listen."');
assert.equal(refine('A kiss (how rich).','Un beso (qué rico).').text,'A kiss (that feels so good).');
assert.equal(refine('The soup (how rich).','La sopa (qué rico).').text,'The soup (how rich).');
assert.equal(refine('A kiss and chocolate (how rich).','Un beso y chocolate (qué rico).').text,'A kiss and chocolate (how rich).');
assert.equal(refine('No hugs (how rich).','No hay abrazos (qué rico).').text,'No hugs (how rich).');
assert.equal(refine('A kiss (how nice).','Un beso (qué rico).').text,'A kiss (how nice).','acceptable pleasure wording is retained');
assert.equal(refine('"A kiss (how rich)."','Un beso (qué rico).').text,'"A kiss (how rich)."');
assert.equal(refine('I want you.','Te quiero.').text,'I want you.','ambiguous wanting versus affection stays editable');
assert.equal(refine('Wait, heart, wait that it is late.','Espera, corazón, espera que ya es tarde.').text,'Wait, sweetheart, wait because it is late.');
assert.equal(refine('The dance that I love.','El baile que me encanta.').text,'The dance that I love.','relative clauses stay unchanged');
assert.equal(refine('"Wait, heart, wait that it is late."','Espera, corazón, espera que ya es tarde.').text,'"Wait, heart, wait that it is late."');
assert.equal(refine('Wait, heart, "wait that it is late."','Espera, corazón, espera que ya es tarde.').text,'Wait, sweetheart, "wait that it is late."','earlier edits do not shift quote protection');
for(const source of ['es-EC','es-BO','es-MX','es-VE','es-PE','es-CO']) {
 const notes=analyse('Ven, corazón, escucha. Te quiero.',{source});
 assert.equal(notes.length,2);assert.match(notes[0].detail,/does not identify a country/);
 assert.equal(analyse('guagua',{source})[0].term,'guagua');
 assert.match(analyse('Qué chévere.',{source})[0].detail,/does not identify a city or country/);
}
assert.equal(analyse('ñaño',{source:'es-BO'})[0].term,'ñaño / ñaña');
assert.equal(analyse('Ven, corazón, escucha.',{purpose:'academic'}).length,0);
assert.equal(analyse('Ven, corazón, escucha.',{source:'en-US'}).length,0);
assert.equal(analyse('Una oración entre',{image:true}).at(-1).term,'Incomplete ending');
assert.equal(analyse('Una oración entre',{image:false}).length,0);
assert.equal(workSense('Ya voy al camello.'),true);
assert.equal(workSense('El camello tiene una joroba.'),false);
assert.equal(workSense('El camello de la zapatería.'),false);
assert.equal(workSense('El camello es grande.'),false);
console.log('Spanish context checks passed: affection, pleasure, ambiguity, regional clues, research/quote protection and incomplete images.');

for (const [source,draft] of [
 ['Hoy me tocó camellar bastante. ¿Y a ti cómo te fue?', 'Hoy me tocó trabajar bastante. ¿Y a ti cómo te fue?'],
 ['Camellábamos con María. José camelló ayer.', 'Trabajábamos con María. José trabajó ayer.'],
 ['Espero que camelles mañana; yo estaré camellando.', 'Espero que trabajes mañana; yo estaré trabajando.'],
 ['Camellarán y ya han camellado.', 'Trabajarán y ya han trabajado.']
]) assert.equal(prepare(source,{source:'es-EC'}),draft);
for (const source of ['Se llama Camello.', 'La palabra es «camellar».', '"camellar" es un verbo.', 'Vimos un camello.', '¿Dónde puedo encontrar camello?', 'Camello habló con María.']) {
 assert.equal(prepare(source,{source:'es-EC'}),source);
}
assert.equal(prepare('Hoy camellaré.',{source:'es-MX'}),'Hoy camellaré.');
