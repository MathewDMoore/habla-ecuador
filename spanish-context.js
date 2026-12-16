/* Small local editorial rules and usage clues, not a country classifier. */
const HablaSpanishContext = (() => {
  const plain = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const unquoted = text => text.replace(/"[^"\n]*"|“[^”]*”|`[^`]*`/g, match=>' '.repeat(match.length));
  const address = /\b(?:baila|ven|escucha|espera|mira|dime|hola)\s*,\s*coraz[oó]n\s*[,!?]/i;
  const touch = /\b(?:besos?|caricias?|abrazos?)\b|\bmanos?\b.{0,60}\bcuerpo\b/i;
  const otherRico = /\b(?:comida|comer|sopa|cafe|chocolate|sabor|postre|dinero|millonario|riqueza|sueldo|salario|no|nunca)\b/;
  const nameContext = /\b(?:nombre|apellido|apodo|marca|restaurante|bar|llamado|llamada|llama)\b/i;
  const smallObject = /\b(?:carritos?|carros?|mesas?|cajas?|libros?|casas?|vasos?|muebles?|objetos?|juguetes?)\b/i;
  const sizeDescription = text => /\b(?:carritos?|carros?|mesas?|cajas?|libros?|casas?|vasos?|muebles?|objetos?|juguetes?)(?:\s+de\s+(?:madera|plastico|carton|metal|vidrio|papel))?\s+(?:(?:son|es)\s+)?(?:(?:muy|tan)\s+)?chiquit[oa]s?\b/.test(plain(text));
  // Brief editorial glosses, checked 2026-10-09. References are not training data.
  const asale = term => `https://www.asale.org/damer/${encodeURIComponent(term)}`;
  const mexicoCity = {name:'Mexico City study · 2006',url:'https://tesiunamdocumentos.dgb.unam.mx/pd2006/0604892/0604892.pdf'};
  const bogota = {name:'Bogotá study · 2018',url:'https://revistas.udistrital.edu.co/index.php/enunc/article/view/12457/0'};
  const slangEntries = [
    {term:'huerco / huerca',pattern:'huerc[oa]s?',regions:['es-MX'],register:'Informal',scope:'Northern Mexico; Monterrey usage documented by SEP.',us:'kid / child',uk:'kid / child',note:'A child or young person, not a curse. It is not exclusive to Monterrey.',url:asale('huerco'),references:[{name:'Monterrey evidence · SEP',url:'https://chamakes.sep.gob.mx/Seccion_rosa/ComoLosLlaman.html'}]},
    {term:'güey / wey',pattern:'(?:guey|wey)',regions:['es-MX'],register:'Informal; can be offensive',scope:'Mexico; studied in Mexico City (2006).',us:'dude (friendly) / idiot (insult)',uk:'mate (friendly) / idiot (insult)',note:'Relationship and tone decide between friendly address and an insult. The animal sense also exists; never assume every use means dude.',url:'https://dem.colmex.mx/Ver/guey',references:[mexicoCity]},
    {term:'no mames',pattern:'no\\s+mames',regions:['es-MX'],register:'Vulgar',scope:'Mexico; surprise/incredulity documented in Mexico City (2006).',us:'no fucking way (surprise) / stop bullshitting (rebuke)',uk:'no fucking way (surprise) / stop bullshitting (rebuke)',note:'A rebuke or shocked reaction, not automatically a literal instruction. These English options depend on tone; no manches is a milder alternative.',url:'https://dem.colmex.mx/Ver/mamar',references:[mexicoCity]},
    {term:'chamo / chama',pattern:'cham[oa]s?',regions:['es-VE'],register:'Informal',scope:'Venezuela · country attestation; Caracas-specific review pending.',us:'kid / young person / friend',uk:'kid / young person / friend',note:'Age and relationship decide the reading. This term alone does not identify Caracas.',url:asale('chamo')},
    {term:'pana',pattern:'panas?',regions:['es-EC','es-MX','es-VE','es-BO'],register:'Informal',scope:'Shared usage including Ecuador, Mexico, Venezuela and western Bolivia.',us:'buddy / close friend',uk:'mate / close friend',note:'Friend sense; corduroy is a separate ordinary meaning. Western Bolivia attestation does not establish usage throughout Bolivia.',url:asale('pana')},
    {term:'coño de su madre',pattern:'coño\\s+de\\s+su\\s+madre',regions:['es-VE'],register:'Vulgar; potentially insulting',scope:'Venezuela · country attestation; Caracas-specific review pending.',us:'bastard (insult) / fuck! (anger or pain)',uk:'bastard (insult) / fuck! (anger or pain)',note:'An insult and an emotional exclamation are different uses. Do not assume a friendly tone or translate the anatomical words literally.',url:asale('coño')},
    {term:'coño',pattern:'coño',regions:['es-VE','es-EC'],register:'Vulgar in exclamations and anatomical uses',scope:'Venezuela: vulgar word for a person; Ecuador: a separate stingy sense.',us:'fuck! (exclamation) / guy (Venezuela; vulgar source) / stingy (Ecuador)',uk:'fuck! (exclamation) / bloke (Venezuela; vulgar source) / stingy (Ecuador)',note:'Also an anatomical vulgarity. The source meaning and strength need context; guy/bloke alone loses the source vulgarity.',url:'https://dle.rae.es/co%C3%B1o'},
    {term:'pata',pattern:'patas?',regions:['es-PE','es-EC','es-BO'],register:'Informal',scope:'Peru: close friend; Ecuador: a group of friends; southwestern Bolivia: close friend.',us:'buddy (Peru/SW Bolivia) / group of friends (Ecuador)',uk:'mate (Peru/SW Bolivia) / group of friends (Ecuador)',note:'Leg, paw and idioms remain possible. Peruvian country attestation is not Lima-specific validation.',url:asale('pata'),references:[{name:'Peruvian Academy',url:'https://apl.org.pe/palabra-del-dia/pata/'}]},
    {term:'ni huevón',pattern:'ni\\s+huevon',regions:['es-PE'],register:'Vulgar',scope:'Peru; also recorded in Chile.',us:'no fucking way (emphatic refusal)',uk:'no fucking way (emphatic refusal)',note:'Rejects a proposal; do not read it as a literal description of a person. Lima-specific review is pending.',url:asale('huevón')},
    {term:'huevón / huevona',pattern:'(?:huevon(?:a|es|as)?|guevon(?:a|es|as)?)',regions:['es-EC','es-BO','es-MX','es-VE','es-PE','es-CO'],register:'Vulgar; tone-sensitive',scope:'Mexico: lazy person; Ecuador/Bolivia/Peru/Venezuela/Colombia: fool senses are recorded.',us:'lazy person (Mexico) / idiot (insult elsewhere)',uk:'lazy person (Mexico) / idiot (insult elsewhere)',note:'Person/address senses also occur in some countries, sometimes affectionately. An English insult is not automatic; idiot/lazy person may understate the vulgarity.',url:asale('huevón')},
    {term:'parce / parcero',pattern:'(?:parce|parcer[oa]s?)',regions:['es-CO','es-EC'],register:'Informal',scope:'Colombia and Ecuador; parcero appears in Bogotá research (2018).',us:'buddy / close friend',uk:'mate / close friend',note:'Familiar address, not necessarily suitable for a stranger. Shared usage does not identify Bogotá.',url:asale('parcero'),references:[bogota]},
    {term:'gonorrea',pattern:'gonorrea',regions:['es-CO'],register:'Offensive insult; context-sensitive address',scope:'Colombia; youth address documented in Bogotá research (2018).',us:'a vile person (insult)',uk:'a vile person (insult)',note:'Gonorrhoea/gonorrhea remains the literal medical meaning. Youth address is not proof of friendliness or acceptability; tone and audience matter. This gloss may understate the insult.',url:asale('gonorrea'),references:[bogota]},
    {term:'chuta',pattern:'chuta',regions:['es-EC'],register:'Mild informal exclamation',scope:'Ecuador; surprise/annoyance and sympathy/disappointment are recorded.',us:'oh no / darn',uk:'oh no / what a shame',note:'Tone determines the reaction. It is milder than strong profanity.',url:asale('¡chuta!')},
    {term:'pucha',pattern:'pucha',regions:['es-EC','es-BO','es-VE','es-PE','es-CO'],register:'Mild euphemistic exclamation',scope:'Shared country attestation; admiration also recorded in Peru and Bolivia.',us:'darn / wow (admiration)',uk:'oh dear / wow (admiration)',note:'Frustration and admiration require different English reactions. It is not automatically strong profanity.',url:asale('¡pucha!')},
    {term:'¡puta!',pattern:'puta',regions:['es-MX','es-PE','es-BO'],register:'Vulgar',scope:'Surprise/displeasure exclamation recorded in Mexico, Peru and Bolivia.',us:'fuck! (exclamation)',uk:'fuck! (exclamation)',note:'The exclamation is different from a noun directed at a person, which can be a gendered insult. Do not automatically choose the exclamation reading.',url:asale('¡puta!')}
  ];
  function slang(text,{source='es-EC',purpose='everyday',target='en-GB'}={}) {
    if(!source.startsWith('es')||purpose==='academic')return [];
    // Keep ñ distinct from n: an ordinary cono must not trigger a profanity note.
    const value=plain(text.replace(/ñ/gi,'\uE000')).replace(/\uE000/g,'ñ'),findings=[],covered=[];
    for(const entry of slangEntries) {
      if(!entry.regions.includes(source))continue;
      const pattern=new RegExp(`(?<![\\p{L}\\p{N}_])(?:${entry.pattern})(?![\\p{L}\\p{N}_])`,'gu');
      const matches=[...value.matchAll(pattern)];
      if(!matches.some(match=>!covered.some(([start,end])=>match.index>=start&&match.index+match[0].length<=end)))continue;
      covered.push(...matches.map(match=>[match.index,match.index+match[0].length]));
      if(entry.term==='gonorrea'&&/\b(?:diagnostico|diagnosticada|diagnosticado|prueba|infeccion|bacteria|antibiotico|tratamiento|medico|medica)\b/.test(value)) {
        findings.push({term:entry.term,detail:`Medical context: ${target==='en-US'?'gonorrhea':'gonorrhoea'} is the literal disease term. The Colombian insult sense is not assumed. Check the clinical sentence; no wording is replaced.`,url:entry.url});
        continue;
      }
      const english=target==='en-US'?`U.S. options: ${entry.us}.`:target==='en-GB'?`U.K. options: ${entry.uk}.`:`U.S.: ${entry.us}. U.K.: ${entry.uk}.`;
      findings.push({term:entry.term,detail:`Source-attested · ${entry.register}. ${entry.scope} ${english} ${entry.note}`,url:entry.url,references:entry.references||[]});
    }
    return findings;
  }
  // ASALE records the work sense in Ecuador. Preserve the regular -ar
  // inflection when normalizing the verb for a general translation engine.
  const camellarEndings = [
    'ar ando ado ada ados adas ad',
    'o as ás a amos áis an e es és emos éis en',
    'é aste ó amos asteis aron',
    'aba abas ábamos abais aban',
    'ara aras áramos arais aran ase ases ásemos aseis asen',
    'are ares áremos areis aren',
    'aré arás ará aremos aréis arán aría arías aríamos aríais arían'
  ].join(' ').replaceAll(' ','|');
  const camellarForm = new RegExp(`(?<![\\p{L}\\p{N}_])camell(?:${camellarEndings})(?![\\p{L}\\p{N}_])`,'giu');
  function prepareEcuadorianWork(text) {
    const editable = unquoted(text).replace(/«[^»]*»/gu,quote=>" ".repeat(quote.length));
    return text.replace(camellarForm,(word,index)=>{
      if(!editable.slice(index,index+word.length).trim())return word;
      const before = editable.slice(0,index).split(/[.!?¿¡\n]/u).at(-1);
      const after = editable.slice(index+word.length).split(/[.!?¿¡\n]/u)[0];
      if(nameContext.test(before+word+after))return word;
      if(/^camell[oa]s?$/iu.test(word) &&
        (/^C/u.test(word) || /\b(?:el|la|los|las|un|una|unos|unas|mi|tu|su|este|esta|ese|esa|al|del|buscar|conseguir|encontrar|tener)\s*$/iu.test(before)))return word;
      // A title-cased form within a sentence can be a person's name.
      if(before.trim() && /^C[\p{Ll}]/u.test(word))return word;
      const stem = word===word.toUpperCase() ? 'TRABAJ' : word[0]==='C' ? 'Trabaj' : 'trabaj';
      return stem+word.slice(6);
    });
  }
  function prepare(text,{purpose='everyday',source='es-EC'}={}) {
    if(purpose==='academic')return text;
    if(source==='es-EC')text=prepareEcuadorianWork(text);
    const sizes=text.replace(/\bchiquit[oa]s?\b/gi,(word,index,whole)=>{
      const start=whole.slice(0,index).split(/[.!?\n]/).at(-1),end=whole.slice(index+word.length).split(/[.!?\n]/)[0];
      const clause=start+word+end;
      if(!sizeDescription(clause)||nameContext.test(clause)||unquoted(whole).slice(index,index+word.length).trim()==='')return word;
      const replacement=word.toLowerCase().replace('chiquit','pequeñ');
      return word===word.toUpperCase()?replacement.toUpperCase():/^[A-Z]/.test(word)?replacement[0].toUpperCase()+replacement.slice(1):replacement;
    });
    if(source!=='es-MX')return sizes;
    return sizes.replace(/\bhuerc[oa]s?\b/gi,(word,index,whole)=>{
      const clause=whole.slice(0,index).split(/[.!?\n]/).at(-1)+word+whole.slice(index+word.length).split(/[.!?\n]/)[0];
      const child=/\b(?:ese|esa|esos|esas|el|la|los|las|mi|mis|un|una|unos|unas)\s+huerc[oa]s?\b/i.test(clause);
      if(!child||nameContext.test(clause)||(/^[A-Z]/.test(word)&&word!==word.toUpperCase())||/\b(?:infierno|demonio|diablo|orco)\b/i.test(clause)||!unquoted(whole).slice(index,index+word.length).trim())return word;
      const replacement=word.toLowerCase().replace('huerc','niñ');
      return word===word.toUpperCase()?replacement.toUpperCase():/^[A-Z]/.test(word)?replacement[0].toUpperCase()+replacement.slice(1):replacement;
    });
  }
  function residue(source,draft,{purpose='everyday',target='en-GB',region='es-EC'}={}) {
    if(purpose==='academic'||!target.startsWith('en')||nameContext.test(source))return [];
    const sourceWords=new Set(plain(unquoted(source)).match(/[a-zñ]+/g)||[]);
    const watch=/\b(?:chiquit[oa]s?|pequeñ[oa]s?|cansad[oa]s?|arrepentimientos|demasiado|despacio|madera|siempre|trasero)\b/gi;
    const words=[...new Set((unquoted(draft).match(watch)||[]).filter(word=>sourceWords.has(plain(word))))];
    const findings=words.length?[{term:'Possible untranslated words',detail:`Still in Spanish: ${words.join(', ')}. Review the draft; names and borrowed words can be intentional. This limited check does not certify translation accuracy.`}]:[];
    if(region==='es-MX'&&/\bno\s+mames\b/i.test(source)&&!/\b(?:bebe|leche|lactancia|pecho|pene|verga)\b/.test(plain(source))&&/\b(?:don['’]t|do not)\s+(?:suck|breastfeed)\b/i.test(unquoted(draft))) {
      const choices=(source.match(/\bno\s+mames\b/gi)||[]).length===1&&(unquoted(draft).match(/\b(?:don['’]t|do not)\s+(?:suck|breastfeed)\b/gi)||[]).length===1?['surprise','rebuke']:[];
      findings.push({term:'Review literal slang wording',kind:'slang-literal',choices,detail:'The draft may have read no mames literally. For surprise, no fucking way may fit; for a rebuke, stop bullshitting may fit. Choose the intended tone; neither option is automatically selected. The rest of the draft still needs review.',url:'https://dem.colmex.mx/Ver/mamar'});
    }
    return findings;
  }
  function chooseSlangMeaning(draft,choice) {
    const replacement={surprise:'No fucking way',rebuke:'Stop bullshitting'}[choice];
    const pattern=/\b(?:don['’]t|do not)\s+(?:suck|breastfeed)\b/gi;
    if(typeof replacement!=='string'||(unquoted(draft).match(pattern)||[]).length!==1)return draft;
    return draft.replace(pattern,(whole,index)=>unquoted(draft).slice(index,index+whole.length).trim()?replacement:whole);
  }
  function pleasure(text) {
    const source=unquoted(text);
    return (source.match(/\bqu[eé]\s+rico\b/gi)||[]).length===1 && touch.test(source) && !otherRico.test(plain(source));
  }
  function causalAddress(text) {
    const value=unquoted(text);
    return address.test(value)?value.match(/\b(baila|ven|espera|escucha)\s*,?\s+que\s+(?:te\s+quiero\b|ya\s+es\b)/i):null;
  }
  function workSense(text) {
    const source=plain(unquoted(text));
    if(/\b(?:animal|desierto|joroba|zoo|zapateria|suela|tacon)\b/.test(source))return false;
    return /\b(?:voy|vamos|va|ir|llego|llegar|salgo|salir)\s+(?:a\s+el|al|del)\s+camello\b/.test(source)
      || /\b(?:empleo|trabajo|oficina|jefe|laboral|sueldo|salario)\b/.test(source);
  }
  // ASALE records mamagüevo as a vulgar, derogatory insult in the
  // Dominican Republic and Venezuela, not as a uniquely Ecuadorian term.
  // Phonetic spellings supplied by a learner are clues, not spelling errors or proof of regional origin.
  function documentedVulgarInsult(text,{source='es-EC',target='en-US',purpose='everyday'}={}) {
    if(purpose==='academic'||!source.startsWith('es-')||!['en-US','en-GB'].includes(target))return null;
    const original=text.trim();
    if(/["“”`]/.test(original))return null;
    const word=plain(original).replace(/^[¡¿]+/,'').replace(/[.!?]+$/,'').trim();
    const attested=/^mama(?:hue|gue)[vb]os?$/.test(word);
    const likelySpelling=/^(?:mamma\s*huevos?|mama\s+huevos?|mamma?\s*we[bv]os?)$/.test(word);
    if(!attested&&!likelySpelling)return null;
    const plural=attested&&/os$/.test(word);
    const preferred=plural?'Assholes.':'Asshole.';
    const textResult=likelySpelling?'Possibly “asshole” (vulgar insult; verify what was heard).':preferred;
    const scope='ASALE documents mamagüevo in the Dominican Republic and Venezuela. This does not establish Ecuadorian or city-specific usage.';
    const note=likelySpelling
      ? 'A learner may write “mamma huevos” to capture an unfamiliar sound. A likely candidate is mamagüevo/mamahuevo, but the original audio and surrounding conversation are needed to confirm it. The separate verb reading is possible; “suck my balls” adds the absent possessive “my.”'
      : 'Used as a strongly derogatory insult meaning an idiot or contemptible person. “Cocksucker” is a vulgar English gloss, not a reliable word-for-word translation in every conversation.';
    const alternatives=[
      {text:plural?'Fucking idiots.':'Fucking idiot.',label:'Strong insult / Insulto fuerte',note:'An insulting equivalent reflecting the stupid-person sense documented by ASALE.'},
      {text:plural?'Cocksuckers.':'Cocksucker.',label:'Explicit insult / Insulto explícito',note:'A vulgar English counterpart recorded in bilingual references; not necessarily a sexual command.'},
      {text:plural?'Dickheads.':'Dickhead.',label:'Colloquial insult / Insulto coloquial',note:'A possible English insult, especially in U.K. usage; degree of offence depends on context.'}
    ];
    if(likelySpelling)alternatives.push({
      text:'Suck balls!',label:'Possible verb reading · uncertain / Lectura verbal incierta',
      note:'Only possible if the sound represented two separate words intended as a command. No possessive “my” is present. This is not the default insult reading.'
    });
    return {text:textResult,term:'mamagüevo / mamahuevo',uncertain:likelySpelling,register:'Strong vulgar insult / Insulto vulgar fuerte',
      scope,note,literal:'The words evoke a vulgar sexual image, not edible eggs.',alternatives,
      url:asale('mamagüevo')};
  }
  // Standalone dictionary forms. Keep whole sentences available to the translator.
  const sense = (text, label, note, url) => ({text, label, note, ...(url ? {url} : {})});
  const bedtime = sense("to go to bed", "Verb · bedtime / Hora de dormir", "Me acuesto a las diez. → I go to bed at ten.");
  const lieDown = sense("to lie down", "Verb · change of posture / Cambio de postura", "Me voy a acostar en el sofá. → I'm going to lie down on the couch.");
  const lyingDown = sense("lying down", "Position / Postura", "Ya estoy acostada. → I'm already lying down.");
  const reclining = sense("reclining", "Position · leaning back / Postura reclinada", "Use for someone resting in a leaned-back position. / Para alguien que descansa con el cuerpo inclinado hacia atrás.");
  const lying = sense("mintiendo", "Verb · telling a falsehood / Decir una mentira", "She's lying about her age. → Está mintiendo sobre su edad.");
  const lyingMale = sense("acostado", "Position · masculine / Postura · masculino", "Él está acostado. → He is lying down.");
  const lyingFemale = sense("acostada", "Position · feminine / Postura · femenino", "Ella está acostada. → She is lying down.");
  const gettingDown = sense("acostándose", "Action in progress / Acción en curso", "She's lying down on the bed now. → Ahora está acostándose en la cama.");
  const toBed = sense("acostarse", "Verb · going to bed or lying down / Ir a la cama o tenderse", "I want to go to bed. → Quiero acostarme.");
  const stretchOut = sense("tumbarse", "Verb · lying down / Tenderse", "He lay down on the grass. → Se tumbó en el césped.");
  const dictionaryForms = {
    es: new Map([
      ["acostarse", [bedtime, lieDown]],
      ...["acostado", "acostada", "acostados", "acostadas"].map(form => [form, [lyingDown, reclining]]),
      ["mentir", [sense("to lie", "Verb · deception / Engaño", "Deja de mentir. → Stop lying."), sense("to tell a lie", "Verb phrase / Locución verbal", "No quiero mentir. → I don't want to tell a lie.")]]
    ]),
    en: new Map([
      ["burr", [
        sense("abrojo", "Noun · prickly seed case / Fruto espinoso", "A plant burr can stick to clothing. If you meant feeling cold, enter Brr! or I am cold. Burr may also be a surname; a name needs context.", "https://dictionary.cambridge.org/dictionary/english-spanish/burr"),
        sense("rebaba", "Noun · rough edge / Borde áspero", "Use for the rough edge left on cut material. For feeling cold, use Brr! instead of burr.", "https://dictionary.cambridge.org/dictionary/spanish-english/rebaba")
      ]],
      ["lying", [lying, lyingMale, lyingFemale, gettingDown]],
      ["lying down", [lyingMale, lyingFemale, gettingDown]],
      ...["lie down", "to lie down"].map(form => [form, [toBed, stretchOut]]),
      ...["go to bed", "to go to bed"].map(form => [form, [toBed, sense("irse a la cama", "Verb · bedtime / Hora de dormir", "It's time to go to bed. → Es hora de irse a la cama.")]]),
      ["recumbent", [lyingMale, lyingFemale, sense("reclinado", "Adjective · leaning back / Inclinado hacia atrás", "A recumbent figure. → Una figura reclinada.")]]
    ])
  };
  function dictionaryMeanings(text, {source, target, purpose}) {
    const from = source.split("-")[0], to = target.split("-")[0];
    if (purpose === "academic" || !dictionaryForms[to] || from === to) return [];
    const key = text.trim().toLowerCase().replace(/[.,!?]+$/u, "").trimEnd();
    if (from === 'en' && to === 'es' && /^brrr?$/.test(key)) {
      const note = 'Brr! expresses feeling cold. Burr is a different word. Achachay is attested in Ecuador, Peru and southwestern Colombia; a city or a Bolivian usage is not inferred.';
      const options = [sense('¡Qué frío!', 'Cold reaction / Reacción al frío', note, 'https://dictionary.cambridge.org/dictionary/english/brrr')];
      if (['es-EC','es-PE','es-CO'].includes(target)) options.push(sense('¡Achachay!', 'Regional cold reaction / Exclamación regional de frío', note, 'https://www.asale.org/damer/%C2%A1achachay%21'));
      return options;
    }
    const forms = dictionaryForms[from]?.get(key);
    if (forms) return forms.map(option => ({...option, url:option.url || (key === "acostarse"
      ? "https://dictionary.cambridge.org/dictionary/spanish-english/acostarse" : undefined)}));
    return regionalMeanings(text, source, target);
  }
  function wordMeanings(text,{source='es-EC',target='en-US',purpose='everyday'}={}) {
    if(purpose==='academic'||!source.startsWith('es-')||!['en-US','en-GB'].includes(target))return [];
    const word=plain(unquoted(text)).trim().replace(/^[¡¿]|[.!?]+$/g,'').trim();
    const option=(id,text,label)=>({id,text,label});
    const contributed=contributedEntries.find(entry=>entry.regions.includes(source)&&entry.lookupAliases.includes(word));
    if(contributed)return contributed.lookupSenses.map(sense=>option("contributed-"+sense.id,target==='en-GB'?sense.uk:sense.us,sense.label));
    if(word==='chinga'||word==='chingar') {
      const options=[option('chingar-bother','bother / annoy','Bother / annoy'),option('chingar-sex','fuck (sexual sense)','Sexual meaning')];
      if(source==='es-MX'&&word==='chinga')options.push(option('chinga-burden','a punishing chore / a fucking grind','Punishing task'),option('chinga-beating','a beating','Beating'));
      return options;
    }
    if(source==='es-MX'&&word==='chingarse')return [option('chingar-failure','break / fail / get fucked up','Break / fail'),option('chingar-work','work extremely hard / work your ass off','Work extremely hard')];
    if(source==='es-MX'&&word==='en chinga')return [option('chinga-speed','really fast / in a hurry','Speed / hurry')];
    return [];
  }
  const hungerIdiom = {
    id:'guayaquil-hunger-leona', term:'tengo una leona', regions:['es-EC'], register:'Informal', usageType:'idiom', figurative:true,
    scope:'Documented in Guayaquil, Ecuador. Primary region unconfirmed.',
    us:'I could eat a horse', uk:'I could eat a horse', literal:'I have a lioness',
    searchAliases:["I'm starving", 'I am starving'],
    note:'Playful exaggeration for being very hungry.',
    sourceName:'El Universo · Guayaquil usage',
    url:'https://www.eluniverso.com/noticias/informes/como-es-la-movida-estas-25-frases-y-palabras-forman-parte-del-dia-a-dia-del-guayaquileno-nota/'
  };
  const santaCruzProverbs = {name:'Santa Cruz proverb collection',url:'https://www.soysantacruz.com.bo/SSCB_Contenidos.php?CualBasAux=sscb&CualForAux=hablapopular&CualOpcAux=14&CualSubOpcAux=DI-04_Refranes.&CualTabAux=hablapopular'};
  const steadyProgressProverb = {
    spanish:[
      {text:'Poco a poco, se llega lejos.',label:'Proverb · attested in Ecuador and Bolivia',
        note:'Neutral encouragement for steady progress over time, such as learning a skill or saving toward a goal.',
        equivalent:'Little by little, you can go a long way.',
        references:[{name:'University of Cuenca · music study interview',url:'https://rest-dspace.ucuenca.edu.ec/server/api/core/bitstreams/1aa084a8-8b62-4436-9142-a80eac57d311/content#page=52'},santaCruzProverbs]},
      {text:'Paso a paso se llega lejos.',label:'Variant · attested in Ecuador and Bolivia',
        note:'Neutral encouragement that emphasizes taking one step at a time. Useful when a goal feels too large to tackle all at once.',
        equivalent:'One step at a time, you can go a long way.',
        references:[{name:'Pontifical Catholic University of Ecuador · teaching text',url:'https://repositorio.puce.edu.ec/server/api/core/bitstreams/14162076-17f6-4189-ad2f-ebad2a36918d/content#page=49'},{name:'Bolivia · Presencia newspaper archive',url:'https://bibliotecadigital.bcb.gob.bo/xmlui/bitstream/handle/123456789/13717/Presencia%2C%2026%20de%20Septiembre%201991.pdf?isAllowed=y&sequence=1#page=28'}]},
      {text:'Poco a poco se anda lejos.',lang:'es-BO',label:'Variant · documented in Santa Cruz, Bolivia',
        note:'Traditional proverbial wording. Andar evokes going or walking, and the Santa Cruz collection lists it under moderation. Use as advice to pace yourself.',
        equivalent:'Little by little, you can go a long way.',
        references:[santaCruzProverbs]},
      {text:'Con paciencia se llega lejos.',label:'Editorial paraphrase · neutral advice',
        note:'Emphasizes patience. The Ecuadorian source uses these words as part of a longer sentence; the standalone version is offered as a paraphrase.',
        equivalent:'Patience can take you a long way.',
        references:[{name:'Technical University of Machala · longer example',url:'https://repositorio.utmachala.edu.ec/server/api/core/bitstreams/f6122af2-116f-48e2-80fa-687f37f5af4d/content#page=10'}]}
    ],
    english:{
      text:'Slow and steady wins the race.',
      references:[{name:'U.S. English · Library of Congress',url:'https://blogs.loc.gov/international-collections/2017/04/aesops-fables-at-the-library-of-congress/'},{name:'U.K. English · University of Bristol',url:'https://www.bristol.ac.uk/news/2021/november/rapidly-evolving-species-more-likely-to-go-extinct.html'}],
      aliases:['Little by little, you go far.','Little by little, you can go far.','Little by little, you can go a long way.','Slow but steady wins the race.']
    }
  };
  const patienceExpression = {
    es:'Con paciencia, llegas lejos.',
    en:'With patience, you get far.',
    spanishAlternative:{
      text:'La paciencia te lleva lejos.',
      label:'General wording · editorial',
      note:'Warm, conversational advice addressed to the listener. It makes patience the reason you can make progress.',
      equivalent:'Patience can take you a long way.'
    },
    englishAlternatives:[
      {text:'Patience can take you a long way.',
        label:'General wording · editorial · U.S. and U.K.',
        note:'Friendly encouragement when someone is frustrated by slow progress. “Can” leaves room for the outcome to vary.'},
      {text:'With patience, you can go a long way.',
        label:'General wording · editorial · U.S. and U.K.',
        note:'A conversational option that speaks directly to the listener and keeps the original emphasis on patience.'}
    ]
  };
  function reviewedProverb(text,{source,target,purpose='everyday'}={}) {
    if(purpose!=='everyday')return null;
    const spanish=['es-EC','es-BO'],english=['en-US','en-GB'];
    const toSpanish=english.includes(source) && spanish.includes(target);
    const toEnglish=spanish.includes(source) && english.includes(target);
    if(!toSpanish&&!toEnglish)return null;
    // Match a whole statement. Leave quotations, questions and longer passages to the usual translator.
    const key=value=>value.normalize('NFC').trim().toLowerCase().replace(/^¡|[.!]$/gu,'').replace(/,/gu,'').replace(/\s+/gu,' ');
    const input=key(text);
    const proverb=steadyProgressProverb;
    const region=toSpanish?target:source;
    const [primary,steps,walking,patience]=proverb.spanish;
    const documentedVariants=region==='es-EC' ? [steps,walking] : [walking,steps];
    const spanishChoices=forms=>forms.map(form=>({
      ...form,lang:form.lang || region,practice:true,comparisonOnly:toEnglish
    }));
    const englishChoices=forms=>forms.map(form=>({...form,lang:target,practice:true}));
    if(input===key(toSpanish ? patienceExpression.en : patienceExpression.es)){
      return {
        text:toSpanish ? patienceExpression.es : patienceExpression.en,
        label:'reviewed expression',
        literal:'Neutral, encouraging advice',
        note:'Use this to encourage someone who is making slow progress. The direct wording works for the selected variety. The alternatives distinguish everyday rewrites from related expressions with documented usage.',
        alternatives:toSpanish
          ? spanishChoices([patienceExpression.spanishAlternative,patience,primary,...documentedVariants])
          : [...englishChoices([...patienceExpression.englishAlternatives,{
              text:proverb.english.text,
              label:'Related proverb · documented in U.S. and U.K. English',
              note:'Use when steady effort matters more than speed. The race metaphor puts more emphasis on persistence than on patience alone.',
              references:proverb.english.references
            }]),...spanishChoices(documentedVariants)]
      };
    }
    const spanishForm=toEnglish ? proverb.spanish.find(form=>key(form.text)===input) : null;
    if(toEnglish ? !spanishForm : ![proverb.english.text,...proverb.english.aliases].some(form=>key(form)===input))return null;
    const variants=[...documentedVariants,patience];
    return {
      text:toSpanish ? primary.text : proverb.english.text,
      label:'reviewed proverb',
      literal:'Proverb · neutral, encouraging',
      note:'Steady effort adds up over time. Use this to encourage progress at a sustainable pace. The principal Spanish wording is documented in Ecuador and Bolivia. Both U.S. and U.K. English use “Slow and steady wins the race,” which adds a race metaphor.',
      references:toSpanish ? primary.references : [...spanishForm.references,...proverb.english.references],
      alternatives:toSpanish ? spanishChoices(variants) : [{
        text:spanishForm.equivalent,label:'Plain English explanation · U.S. and U.K.',
        note:'An editorial equivalent for situations where you want to preserve the meaning without the race metaphor.',
        lang:target,practice:true
      },...spanishChoices([primary,...variants])]
    };
  }
  function gestureExpression(text,{source='es-EC',target='en-US',purpose='everyday'}={}) {
    if(!source.startsWith('es-')||!['en-US','en-GB'].includes(target)||purpose==='academic')return null;
    // Complete expressions only; preserve quotes, negation and longer passages.
    const key=plain(text.trim()).replace(/[.!]$/,'');
    const arm=/^(?:(hacer|dar) un |estoy haciendo un )?corte de mangas?$/.test(key);
    const finger=/^(?:hacer (?:una|la)|dar una) peineta$/.test(key);
    if(!arm&&!finger)return null;
    const result=arm
      ? key.startsWith('estoy ')?"I’m making an obscene arm gesture":/^(hacer|dar) /.test(key)?"to make an obscene arm gesture":"an obscene arm gesture"
      : "to give someone the middle finger";
    return {id:arm?'gesture-corte-mangas':'gesture-peineta',term:arm?'corte de mangas':'hacer una peineta',text:result,
      register:'Obscene / offensive gesture',
      scope:arm?'RAE describes a raised bent arm struck with the opposite hand; the middle finger may also be extended. No Mexican or Ecuadorian frequency claim.':'RAE marks the middle-finger sense of peineta for Spain; use elsewhere needs regional evidence.',
      note:arm?'This is an offensive gesture, not cutting a sleeve. The arm gesture and a lone raised middle finger can convey similar contempt but are physically distinct.':'This expression refers to the offensive middle-finger gesture. The isolated word peineta can also mean a decorative comb.',
      url:arm?'https://dle.rae.es/corte':'https://dle.rae.es/peineta'};
  }
  function figurativeExpression(text,{source='es-EC',target='en-US',purpose='everyday'}={}) {
    const match=text.trim().match(/^¡?tengo[ \t]+una[ \t]+leona([.!?])?$/i);
    if(!source.startsWith('es')||!['en-US','en-GB'].includes(target)||!match||match[1]==='?')return null;
    return {
      ...hungerIdiom,
      text:hungerIdiom[target==='en-GB'?'uk':'us']+(match[1]||''),
      preferIdiomatic:source==='es-EC'&&purpose==='everyday'
    };
  }
  function analyse(text,{source='es-EC',purpose='everyday',image=false,target='en-GB'}={}) {
    const idiom=figurativeExpression(text,{source,purpose,target});
    const findings=idiom?[{term:idiom.term,kind:'regional-idiom',
      detail:`Figurative: “${idiom.text}” (I’m starving). Literal: “${idiom.literal}”. ${idiom.register}. ${idiom.scope}`,
      url:idiom.url}]:[];
    if(!source.startsWith('es') || purpose==='academic')return findings;
    const value=unquoted(text);
    const add=(term,detail,url)=>findings.push({term,detail,url});
    // Bolivia: explain ambiguity and provenance next to the translated draft.
    // Never overwrite source text or choose a sense based on a country alone.
    if(source==='es-BO'){
      const normalized=plain(value).replace(/[’‘`]/g,"'");
      if(/(?<![a-zñ])(?:caser[oa]|caserit[oa])s?(?![a-zñ])/u.test(normalized)){
        findings.push({term:'casero / casera',kind:'regional-ambiguity',
          detail:'In a familiar market relationship this can refer to a regular customer OR the regular seller. Shared with Ecuador, Peru and Chile, not exclusively Bolivian. Use the surrounding conversation to choose.',
          url:'https://es.wiktionary.org/wiki/casero',
          references:[{name:'Los Tiempos · Bolivian market address',url:'https://www.lostiempos.com/node/608243/devel'}]});
      }
      if(/(?<![a-zñ])ch['’]?aki(?![a-zñ])/u.test(normalized)){
        findings.push({term:'ch’aki',kind:'regional-ambiguity',
          detail:'A hangover after drinking. A 2023 Bolivian report documents this expression in La Paz; it is not proof of usage in every Bolivian city. Do not confuse the Spanish usage with a Quechua dictionary entry.',
          url:'https://www.lostiempos.com/node/608243/devel'});
      }
      if(/(?<![a-zñ])yapas?(?![a-zñ])/u.test(normalized)){
        findings.push({term:'yapa',kind:'regional-ambiguity',
          detail:'Often a small extra included by a seller; ASALE also records additional Bolivian senses, including added quantity. Also documented outside Bolivia. Choose the sense from the sentence.',
          url:'https://www.asale.org/damer/yapa',
          references:[{name:'Wikcionario · yapa',url:'https://es.wiktionary.org/wiki/yapa'}]});
      }
    }
    const documentedInsult=documentedVulgarInsult(text,{source,target,purpose});
    if(documentedInsult) {
      findings.push({term:documentedInsult.term,kind:'context-sensitive-slang',
        detail:`${documentedInsult.register}. ${documentedInsult.scope} ${documentedInsult.note}`,
        url:documentedInsult.url});
    }
    if(/\bching(?:ar(?:se)?|a|as|an|amos|ando|ue|ues|uen|o)\b/i.test(plain(value))) {
      const meanings=wordMeanings(text,{source,target,purpose});
      const detail='Chinga can be a form of chingar, not just a noun. RAE records bothering/annoying and a sexual sense; in Mexico, chinga can also be a punishing obligation or beating, and en chinga means quickly. Mexican sexual senses can involve assault; do not infer consent. The full sentence and source variety decide the reading. Neutral bother/annoy can understate vulgar force; fuck with someone may fit a vulgar rebuke.';
      findings.push({term:'chingar / chinga',kind:meanings.length?'word-senses':'ambiguous-slang',detail,url:'https://dle.rae.es/chingar',references:[{name:'Mexican verb senses · DEM',url:'https://dem.colmex.mx/ver/chingar'},{name:'Mexican noun / speed · ASALE',url:asale('chinga')}],choices:meanings.length>1?meanings.map(item=>item.id):[],choiceLabels:Object.fromEntries(meanings.map(item=>[item.id,item.label]))});
    }
    const contributed=wordMeanings(text,{source,target,purpose});
    if(contributed.length && contributed.every(item=>item.id.startsWith('contributed-'))){
      const word=plain(unquoted(text)).trim().replace(/^[¡¿]|[.!?]+$/g,'').trim();
      const entry=contributedEntries.find(item=>item.lookupAliases.includes(word)&&item.regions.includes(source));
      if(entry)findings.push({term:entry.term,kind:'word-senses',detail:entry.note,url:entry.url,
        choices:contributed.map(item=>item.id),choiceLabels:Object.fromEntries(contributed.map(item=>[item.id,item.label]))});
    }
    if(address.test(value))add('corazón','Likely an affectionate address: sweetheart or darling. This use is shared across Spanish-speaking regions; it does not identify a country.','https://www.rae.es/gramática/sintaxis/las-formas-de-tratamiento-ii-sustantivos-y-grupos-nominales');
    if(causalAddress(value))add('que after an invitation','Here que introduces a reason for the invitation: because or for. Other uses of que can mean that or which.','https://dle.rae.es/que');
    if(/\bqu[eé]\s+rico\b/i.test(value))add('qué rico',pleasure(value)?'The touch or affection context suggests pleasure: that feels so good. Food, wealth and irony require different readings.':'Could express delicious taste, pleasure or another evaluation. Review the surrounding meaning; this expression alone does not identify a country.','https://dle.rae.es/rico');
    if(/\bte\s+quiero\b/i.test(value))add('te quiero','Often I love you in an affectionate exchange; wanting someone is another possible reading. Review the relationship and tone before editing.','https://dle.rae.es/querer');
    if(source==='es-EC' && prepareEcuadorianWork(text)!==text)add('camellar','Popular Ecuadorian usage: to work or keep at a task requiring effort. The original wording is preserved.',asale('camellar'));
    if(/\bcamello\b/i.test(value))add('camello',`Ecuador, Mexico and Colombia record a work or job sense; Bolivia also records a shoemaking tool. The animal meaning remains possible. ${workSense(value)?'Employment context supports the work sense.':'No clear employment context was found.'}`,'https://www.asale.org/damer/camello');
    if(/(?:^|\s)ñañ[oa](?=$|[\s,.!?])/i.test(value))add('ñaño / ñaña','Sibling usages occur in Ecuador and Bolivia; friend usages also occur in Peru and parts of Bolivia. A single word cannot establish the speaker’s country.','https://www.asale.org/damer/ñaño');
    if(/\bguagua\b/i.test(value))add('guagua','Baby or child in Ecuador and Bolivia; bus in some Caribbean usages. Keep the source variety that you know and check the sentence.','https://www.asale.org/damer/guagua');
    if(/\bch[eé]vere\b/i.test(value))add('chévere','Can describe something great or pleasant, or a friendly person. These usages are shared by Venezuela, Peru, Colombia, Ecuador and other regions; the word alone does not identify a city or country.','https://www.asale.org/damer/chévere');
    if(/\bchiquit[oa]s?\b/i.test(value)&&smallObject.test(value)&&!nameContext.test(value))add('chiquito / chiquita','In a size description, small or little is the likely meaning. The original source remains editable; check adjective agreement and any affectionate nuance.','https://dle.rae.es/chiquito');
    if(/\bcarritos?\b/i.test(value))add('carrito','Can mean a small cart or a car-related object. Toy cars may fit a toy context; the word alone does not settle the object.','https://dle.rae.es/carro');
    if(image && /\b(?:entre|para|de|con|que|y)\s*[.!?]*$/i.test(value.trim()))add('Incomplete ending','The image may cut off the sentence. Check the original or add the next image; missing words are not invented.');
    return [...findings,...slang(text,{source,purpose,target})];
  }
  function refine(draft,source,{purpose='everyday'}={}) {
    if(purpose==='academic')return {text:draft,changes:[]};
    const value=unquoted(source),changes=[];
    let text=draft;
    if(address.test(value) && (value.match(/\bcoraz[oó]n\b/gi)||[]).length===1 && !/\b(?:cardiaco|cardiologia|latido|organo|cirugia)\b/.test(plain(value))) {
      text=text.replace(/\b((?:dance|come|listen|wait|look|tell me|hello)\s*,\s*)heart(?=\s*[,!?])/gi,(whole,start,offset)=>{
        if(unquoted(draft).slice(offset,offset+whole.length).trim()==='')return whole;
        changes.push('Affectionate address: heart → sweetheart');return start+'sweetheart';
      });
    }
    if(pleasure(value)) {
      const stage=text;
      text=stage.replace(/\((?:how (?:rich|delicious|tasty)|so (?:rich|delicious|tasty))\)/gi,(whole,offset)=>{
        if(unquoted(stage).slice(offset,offset+whole.length).trim()==='')return whole;
        changes.push('Pleasure in context: that feels so good');return '(that feels so good)';
      });
    }
    const causal=causalAddress(value);
    if(causal) {
      const verb={baila:'dance',ven:'come',espera:'wait',escucha:'listen'}[causal[1].toLowerCase()];
      const pattern=new RegExp(`\\b(${verb}\\s+)that(?=\\s+(?:I love you\\b|it (?:is|'s) (?:already )?(?:late|time)\\b))`,'gi');
      const stage=text;
      text=stage.replace(pattern,(whole,start,offset)=>{
        if(unquoted(stage).slice(offset,offset+whole.length).trim()==='')return whole;
        changes.push('Reason for invitation: that → because');return start+'because';
      });
    }
    return {text,changes};
  }
  // The browseable dictionary shares translator notes; extra headwords do not
  // change translation rules or turn country evidence into a city claim.
  const dictionaryExtras = [
    {term:'mamagüevo / mamahuevo',speech:'mamagüevo',category:'slang',regions:['es-VE','es-DO'],
      register:'Strong vulgar insult / Insulto vulgar fuerte',
      scope:'Dominican Republic and Venezuela: ASALE records a vulgar, derogatory insult for a stupid or idiotic person. No Ecuadorian or specific-city use is established by this entry.',
      us:'asshole / fucking idiot; cocksucker (very vulgar counterpart)',
      uk:'prick / fucking idiot; cocksucker (very vulgar counterpart)',
      searchAliases:['mamma huevos','mammahuevos','mama huevos','mamahuevos','mamma webo','mama webo','mamawebo','mamaguevo','mamagüevos','mamaguevos','mamahuebo','mamagüebo','mamaguebo'],
      literalUs:'Vulgar sexual imagery; not edible eggs',literalUk:'Vulgar sexual imagery; not edible eggs',
      note:'A noun/adjective insult, not automatically the command “suck my balls.” The user may write “mamma huevos” phonetically after hearing unfamiliar speech. Offer mamagüevo/mamahuevo as a possible match, never label the user’s phonetic attempt incorrect, and verify against the audio. Tone and relationship determine force. English glosses are editorial; country labels are from ASALE.',
      uncertainty:'ASALE supports Dominican and Venezuelan usage, not the meaning of the malformed spelling. No city attribution or native-speaker register validation is established.',
      url:asale('mamagüevo'),references:[{name:'ASALE · mamahuevo',url:asale('mamahuevo')},
        {name:'SpanishDict · English insult gloss',url:'https://www.spanishdict.com/translate/mamahuevo'}]},

    {"term": "asere / acere", "us": "close friend / buddy", "uk": "close friend / mate", "scope": "Cuba: a close friend or companion.", "note": "Informal address depends on the relationship. ASALE lists asere as a variant of acere.", "register": "Informal", "url": "https://www.asale.org/damer/acere", "references": [{"name": "ASALE · asere", "url": "https://www.asale.org/damer/asere"}], "regions": ["es-CU"], "batch": "cuba-154", "uncertainty": "Country-attested; Holguín / Oriente-specific review pending.", "speech": "asere / acere", "exampleEs": "Él es mi asere.", "exampleUs": "He is my close friend.", "exampleUk": "He is my close friend."},
    {"term": "guagua (Cuba)", "us": "bus", "uk": "bus", "scope": "Cuba: bus; this meaning is shared with other regions.", "note": "In Ecuador and Bolivia, guagua can refer to a young child. Check the country and sentence before choosing the meaning.", "register": "Everyday regional vocabulary", "url": "https://www.asale.org/damer/guagua", "regions": ["es-CU"], "batch": "cuba-154", "uncertainty": "Country-attested; Holguín / Oriente-specific review pending.", "speech": "guagua", "exampleEs": "Voy a tomar la guagua.", "exampleUs": "I am going to take the bus.", "exampleUk": "I am going to take the bus."},
    {"term": "jaba (Cuba)", "us": "bag", "uk": "bag", "scope": "Cuba: a cloth, paper or plastic bag.", "note": "This entry covers the bag sense. Basket and crate senses are separate; context matters.", "register": "Everyday regional vocabulary", "url": "https://www.asale.org/damer/jaba", "regions": ["es-CU"], "batch": "cuba-154", "uncertainty": "Country-attested; Holguín / Oriente-specific review pending.", "speech": "jaba", "exampleEs": "Necesito una jaba.", "exampleUs": "I need a bag.", "exampleUk": "I need a bag."},
    {term:'chulla',category:'slang',regions:['es-EC'],register:'Popular / cultural; context-sensitive',scope:'Ecuador: ASALE records both the literal “single or unmatched” senses and senses relative to Quito. The Quito social archetype is documented by the Academia Ecuatoriana de la Lengua and the Municipality of Quito.',us:'single / unmatched; Quito social archetype (context required)',uk:'single / unmatched; Quito social archetype (context required)',note:'An object can be the only one or the unmatched half of a pair. In Quito, chulla can identify a Quito-linked person or cultural archetype associated historically with apparent elegance, wit and social aspiration. It can also refer to Deportivo Quito. Do not force the social reading from the bare word.',uncertainty:'City-attested; not exclusive to Quito and not assumed universally current.',url:asale('chulla'),references:[{name:'Academia Ecuatoriana de la Lengua · el chulla quiteño',url:'https://www.academiaecuatorianadelalengua.org/el-chulla-y-la-sal-quitena-por-don-marco-antonio-rodriguez/'},{name:'Municipality of Quito · city culture',url:'https://www.quito.gob.ec/wp-content/uploads/2024/08/Edicio%CC%81n_noviembre.pdf'}]},
    {term:'chingar / chinga (verb)',regions:['es-MX'],register:'Vulgar / context-sensitive',scope:'Mexican verb usage; chinga can be a conjugated form or command.',us:'bother / fuck with someone; fuck (sexual sense)',uk:'bother / fuck with someone; fuck (sexual sense)',note:'A bare word does not select the meaning. RAE records annoying and sexual senses; the Mexican DEM includes serious harm and sexual assault. Context must establish the intended action and consent.',url:'https://dem.colmex.mx/ver/chingar',references:[{name:'RAE · chingar',url:'https://dle.rae.es/chingar'}]},
    {term:'chinga (noun)',regions:['es-MX'],register:'Vulgar',scope:'Mexico: an onerous situation or obligation, excessive mistreatment, or a beating.',us:'a punishing chore / a fucking grind / a beating (context required)',uk:'a punishing chore / a fucking grind / a beating (context required)',note:'A noun reading such as una chinga is different from the verb chinga. These are editorial options, not interchangeable translations.',url:asale('chinga')},
    {term:'en chinga',regions:['es-MX'],register:'Informal expression with a vulgar word',scope:'Mexico: quickly or in a hurry.',us:'really fast / in a hurry',uk:'really fast / in a hurry',note:'This fixed expression concerns speed, not a sexual act. Whether English needs a swear-word intensifier depends on the sentence and tone.',url:asale('chinga')},
    {term:'acolitar',regions:['es-EC','es-CO'],register:'Informal',scope:'Ecuador and Colombia: support or help.',us:'to help / back someone up',uk:'to help / back someone up',note:'Support with an activity or idea. Example: ¿Me acolitas con esto? — Can you give me a hand with this?',url:asale('acolitar')},
    {term:'camello',regions:['es-EC','es-MX','es-CO'],register:'Informal',scope:'Ecuador, Mexico and Colombia: work or job; Ecuador also records workplace.',us:'work / job (Ecuador also: workplace)',uk:'work / job (Ecuador also: workplace)',note:'The animal meaning is camel. Bolivia records a separate shoemaking tool sense. Employment context must support the slang reading. Example: Ya me voy al camello. — I am heading to work.',url:asale('camello')},
    {term:'chiro / chira',regions:['es-EC','es-MX'],register:'Informal',scope:'Ecuador: without money. Mexico: pretty, cute or very good.',us:'broke (Ecuador) / cute or great (Mexico)',uk:'broke (Ecuador) / cute or great (Mexico)',note:'Do not carry the Ecuadorian meaning into a Mexican sentence automatically. Ecuador example: Estoy chiro. — I am broke.',url:asale('chiro')},
    {term:'aniñado / aniñada',regions:['es-EC'],register:'Informal; can sound judgmental',scope:'Ecuador: upper-class associations or an elegant appearance.',us:'posh / upper-class / upscale',uk:'posh / upper-class / upmarket',note:'About a person this may sound teasing or critical. Example: Ese lugar es medio aniñado. — That place is a bit posh.',url:asale('aniñado')},
    {term:'ñaño / ñaña',regions:['es-EC','es-BO','es-PE'],register:'Familiar',scope:'Ecuador: brother or sister; Bolivia: brother, and close friend in central, southern and western areas; Peru: friend.',us:'sibling (Ecuador) / brother (Bolivia) / friend (Peru and parts of Bolivia)',uk:'sibling (Ecuador) / brother (Bolivia) / friend (Peru and parts of Bolivia)',note:'Family and friendship readings need context. A shared term cannot establish where someone is from.',url:asale('ñaño')},
    {term:'guagua',regions:['es-EC','es-BO','es-PE'],register:'Familiar',scope:'Ecuador and Bolivia: young child; Ecuador and rural Peru: nursing baby.',us:'young child (Ecuador/Bolivia) / baby (Ecuador/rural Peru)',uk:'young child (Ecuador/Bolivia) / baby (Ecuador/rural Peru)',note:'Some Caribbean varieties use guagua for a bus. The surrounding sentence and known source variety matter.',url:asale('guagua')}
  ];
  const dictionaryRegions = {
    'es-EC':'Ecuador', 'es-BO':'Bolivia', 'es-MX':'Mexico',
    'es-VE':'Venezuela', 'es-PE':'Peru', 'es-CO':'Colombia', 'es-CU':'Cuba',
    'es-DO':'Dominican Republic'
  };
  // Recording-inspired headwords, independently checked 2026-10-12.
  // Shared literal/clinical entries indicate availability, not local slang evidence.
  const sharedRegions = Object.keys(dictionaryRegions).filter(code=>!['es-CU','es-DO'].includes(code));
  // Clinical terms are shared across the country views in the regional Dictionary.
  const clinicalCountryNames = new Intl.DisplayNames(['en'], {type:'region'});
  const clinicalRegions = 'EC BO MX VE PE CO CU AR CL CR DO SV GT HN NI PA PY PR ES UY GQ'.split(' ').map(country => 'es-' + country);
  const attractionEntries = [
    {
      id:'attraction-sexi', term:'sexi / sexy', speech:'sexi', category:'literal', regions:sharedRegions, shared:true,
      register:'Neutral', scope:'General Spanish: sexual attractiveness. Primary region unconfirmed.',
      us:'sexy', uk:'sexy', searchNotes:false,
      note:'Both spellings are recorded. For a person or an outfit, sexi keeps the sexual sense. Atractivo can be milder.',
      url:'https://dle.rae.es/sexi'
    },
    {
      id:'attraction-pintero', term:'pintero', category:'slang', regions:['es-EC'],
      register:'Informal', scope:'Documented in Guayaquil, Ecuador. Good-looking is milder than sexy. Primary region unconfirmed.',
      us:'good-looking', uk:'good-looking', searchAliases:['sexy'], searchNotes:false,
      note:'Describes a physically attractive person. It can be a compliment without explicitly sexual emphasis.',
      url:'https://www.eluniverso.com/noticias/informes/como-es-la-movida-estas-25-frases-y-palabras-forman-parte-del-dia-a-dia-del-guayaquileno-nota/',
      sourceName:'El Universo · Guayaquil usage'
    },
    {
      id:'attraction-estar-bueno', term:'estar bueno / estar buena', speech:'estar bueno', category:'slang', regions:['es-MX'],
      register:'Colloquial; can sound objectifying', scope:'Documented in Mexico for physical attractiveness. Primary region unconfirmed.',
      us:'be hot (of a person)', uk:'be hot (of a person)', searchAliases:['sexy'], searchNotes:false,
      note:'An informal comment about someone’s looks. Use care when saying it about a person. Estar bueno has other meanings in other contexts.',
      url:'https://dem.colmex.mx/Ver/bueno'
    }
  ];
  const nci = term => `https://www.cancer.gov/espanol/publicaciones/diccionarios/diccionario-cancer/def/${term}`;
  const contributedEntries = [
  {
    "id": "contribution-20261101-culo",
    "term": "culo (anatomy)",
    "speech": "culo",
    "category": "slang",
    "shared": true,
    "regions": [
      "es-EC",
      "es-BO",
      "es-MX",
      "es-VE",
      "es-PE",
      "es-CO",
      "es-CU"
    ],
    "register": "Vulgar / colloquial anatomy",
    "scope": "General Spanish reference; listed availability does not claim country-specific frequency or local endorsement.",
    "us": "ass / buttocks",
    "uk": "arse / buttocks",
    "note": "The source gloss is ass. Arse is the corresponding British spelling for the vulgar body-part sense; buttocks is neutral. Object-bottom and idiomatic uses require context.",
    "url": "https://dle.rae.es/culo",
    "sourceName": "RAE · Diccionario de la lengua española",
    "contributionId": "2026-11-01-user-vocabulary",
    "originalContribution": "Culo - ass",
    "nativeSpeakerReviewed": false,
    "lookupAliases": [
      "culo"
    ],
    "lookupSenses": [
      {
        "id": "culo-anatomy",
        "us": "ass / buttocks",
        "uk": "arse / buttocks",
        "label": "Body part · vulgar / neutral"
      }
    ],
    "searchAliases": []
  },
  {
    "id": "contribution-20261101-verga",
    "term": "verga (vulgar anatomy)",
    "speech": "verga",
    "category": "slang",
    "regions": [
      "es-EC",
      "es-BO",
      "es-MX",
      "es-VE",
      "es-PE",
      "es-CO",
      "es-CU"
    ],
    "register": "Vulgar anatomical usage",
    "scope": "General Spanish reference; listed availability does not claim country-specific frequency or local endorsement.",
    "us": "dick / cock; neutral clinical word: penis",
    "uk": "dick / cock; neutral clinical word: penis",
    "note": "The source gloss is cock. This anatomical sense is separate from the sailing spar and fixed expressions such as me vale verga. A full sentence determines the reading.",
    "url": "https://dle.rae.es/verga",
    "sourceName": "RAE · Diccionario de la lengua española",
    "contributionId": "2026-11-01-user-vocabulary",
    "originalContribution": "Verga -cock",
    "nativeSpeakerReviewed": false,
    "lookupAliases": [
      "verga"
    ],
    "lookupSenses": [
      {
        "id": "verga-anatomy",
        "us": "dick / cock (vulgar); penis (neutral)",
        "uk": "dick / cock (vulgar); penis (neutral)",
        "label": "Anatomy · vulgar / neutral"
      },
      {
        "id": "verga-spar",
        "us": "yard / spar (sailing)",
        "uk": "yard / spar (sailing)",
        "label": "Sailing · literal"
      }
    ],
    "searchAliases": []
  },
  {
    "id": "contribution-20261101-panocha",
    "term": "panocha (anatomy)",
    "speech": "panocha",
    "category": "slang",
    "regions": [
      "es-EC",
      "es-MX",
      "es-CO",
      "es-CU"
    ],
    "register": "Vulgar / taboo anatomical usage",
    "scope": "ASALE anatomical sense attested in Ecuador, Mexico, Costa Rica, Cuba, Puerto Rico, Colombia, Honduras and El Salvador. Other senses and countries need separate context.",
    "us": "pussy (vulgar anatomical sense); vulva (neutral)",
    "uk": "pussy (vulgar anatomical sense); vulva (neutral)",
    "note": "The source gloss is pussy. ASALE records the vulva sense in Ecuador and several other countries. Panocha can also name foods or sugar; Bolivia has a documented corn-cake sense. Do not assume every use is anatomical or translate it as the internal vagina.",
    "url": "https://www.asale.org/damer/panocha",
    "sourceName": "ASALE · Diccionario de americanismos",
    "contributionId": "2026-11-01-user-vocabulary",
    "originalContribution": "Panocha -pussy",
    "nativeSpeakerReviewed": false,
    "lookupAliases": [
      "panocha"
    ],
    "lookupSenses": [
      {
        "id": "panocha-anatomy",
        "us": "pussy (vulgar); vulva (neutral)",
        "uk": "pussy (vulgar); vulva (neutral)",
        "label": "Anatomy · regional context required"
      }
    ],
    "searchAliases": []
  },
  {
    "id": "contribution-20261101-puta",
    "term": "puta (noun / insult)",
    "speech": "puta",
    "category": "slang",
    "shared": true,
    "regions": [
      "es-EC",
      "es-BO",
      "es-MX",
      "es-VE",
      "es-PE",
      "es-CO",
      "es-CU"
    ],
    "register": "Vulgar / offensive gendered insult",
    "scope": "General Spanish reference; listed availability does not claim country-specific frequency or local endorsement.",
    "us": "whore; bitch (contextual insult)",
    "uk": "whore; bitch (contextual insult)",
    "note": "The source gloss is bitch; it can fit an insult in context, but is not universal. The noun can mean whore, while sex worker is neutral wording with a different register. Exclamations and intensifiers need separate translation; never replace puta mechanically inside a sentence.",
    "url": "https://dle.rae.es/puto",
    "sourceName": "RAE · Diccionario de la lengua española",
    "contributionId": "2026-11-01-user-vocabulary",
    "originalContribution": "Puta -bitch",
    "nativeSpeakerReviewed": false,
    "lookupAliases": [
      "puta"
    ],
    "lookupSenses": [
      {
        "id": "puta-noun",
        "us": "whore (vulgar noun)",
        "uk": "whore (vulgar noun)",
        "label": "Vulgar noun"
      },
      {
        "id": "puta-insult",
        "us": "bitch (possible contextual insult)",
        "uk": "bitch (possible contextual insult)",
        "label": "Insult · depends on context"
      }
    ],
    "searchAliases": []
  },
  {
    "id": "contribution-20261101-afeminado",
    "term": "afeminado / afeminada",
    "speech": "afeminado",
    "category": "literal",
    "shared": true,
    "regions": [
      "es-EC",
      "es-BO",
      "es-MX",
      "es-VE",
      "es-PE",
      "es-CO",
      "es-CU"
    ],
    "register": "Descriptive adjective; potentially offensive / derogatory",
    "scope": "General Spanish reference; listed availability does not claim country-specific frequency or local endorsement.",
    "us": "effeminate",
    "uk": "effeminate",
    "note": "The source gloss effeminate describes gender expression. It can be disparaging when applied to someone. This entry does not infer sexual orientation and does not treat gay as an automatic equivalent.",
    "url": "https://dle.rae.es/afeminado",
    "sourceName": "RAE · Diccionario de la lengua española",
    "contributionId": "2026-11-01-user-vocabulary",
    "originalContribution": "Afeminado-effeminate",
    "nativeSpeakerReviewed": false,
    "lookupAliases": [
      "afeminado",
      "afeminada"
    ],
    "lookupSenses": [
      {
        "id": "afeminado-expression",
        "us": "effeminate",
        "uk": "effeminate",
        "label": "Gender-expression description · potentially derogatory"
      }
    ],
    "searchAliases": []
  },
  {
    "id": "contribution-20261101-malparido",
    "term": "malparido / malparida",
    "speech": "malparido",
    "category": "slang",
    "regions": [
      "es-EC",
      "es-BO",
      "es-VE",
      "es-CO",
      "es-PE",
      "es-CU"
    ],
    "register": "Offensive / contemptuous insult",
    "scope": "ASALE contemptuous-person sense attested in Ecuador, Bolivia, Venezuela, Colombia, Peru and Cuba, among other countries.",
    "us": "bastard (insult); contemptible person",
    "uk": "bastard (insult); contemptible person",
    "note": "The source spells this mal parido; the dictionary headword is malparido. Bastard is a possible English insult, not a claim about parentage. Force depends on speaker and context. The literal participle of malparir is a separate grammatical reading.",
    "url": "https://www.asale.org/damer/malparido",
    "sourceName": "ASALE · Diccionario de americanismos",
    "contributionId": "2026-11-01-user-vocabulary",
    "originalContribution": "Mal parido-bastard",
    "nativeSpeakerReviewed": false,
    "lookupAliases": [
      "malparido",
      "malparida",
      "mal parido",
      "mal parida"
    ],
    "lookupSenses": [
      {
        "id": "malparido-insult",
        "us": "bastard (insult)",
        "uk": "bastard (insult)",
        "label": "Contemptuous insult"
      }
    ],
    "searchAliases": [
      "mal parido",
      "bastard"
    ]
  }
];
  const recordingEntries = [
    {id:'mamon-insult-counterpart',term:'mamón (insult)',speech:'mamón',category:'slang',regions:sharedRegions,shared:true,register:'Vulgar / offensive insult',scope:'General bilingual dictionary counterpart; Ecuadorian and other country-specific naturalness review pending. No city attestation is claimed.',us:'cocksucker (insult, not a literal sexual description)',uk:'cocksucker (insult, not a literal sexual description)',searchAliases:['cock sucker','cock-sucker'],note:'One possible Spanish insult counterpart in a bilingual dictionary, not a universal replacement. The English headword can also describe a person performing oral sex; that literal reading needs a separate translation. This entry covers contempt or abuse only. Mamón has other Spanish senses, so the complete sentence and intended meaning must be checked.',url:'https://www.wordreference.com/es/translation.asp?tranword=cocksucker',sourceName:'WordReference · English–Spanish',references:[{name:'Merriam-Webster · English meaning and register',url:'https://www.merriam-webster.com/dictionary/cocksucker'},{name:'Collins · U.S. and U.K. English senses',url:'https://www.collinsdictionary.com/dictionary/english/cocksucker'}],uncertainty:'Bilingual insult counterpart supported; regional suitability remains unverified. It is not a translation of the literal sexual act.'},
    {term:'me vale verga',category:'slang',regions:['es-EC','es-BO','es-MX'],register:'Strong vulgarity',scope:'ASALE records valerle verga for complete indifference in Ecuador, Bolivia and Mexico, among other countries.',us:"I don't give a fuck",uk:"I don't give a fuck",note:'Me identifies the person who does not care. This expression is different from saying something is worthless. Strong source register is retained, including when quoted in research.',url:'https://www.asale.org/damer/valer'},
    {term:'verga (literal)',speech:'verga',category:'literal',regions:sharedRegions,register:'Neutral literal senses',scope:'General Spanish dictionary senses; not a regional slang claim.',us:'yard (sailing) / long thin rod / crossbow bow',uk:'yard (sailing) / long thin rod / crossbow bow',note:'The sailing word names the spar holding a sail. These object senses do not imply a sexual meaning.',url:'https://dle.rae.es/verga'},
    {term:'verga (vulgar anatomy)',speech:'verga',category:'slang',regions:sharedRegions,register:'Vulgar anatomical usage',scope:'General Spanish anatomical meaning; Mexican vulgar register checked in DEM. Country-specific naturalness review pending.',us:'dick / cock; neutral clinical word: penis',uk:'dick / cock; neutral clinical word: penis',note:'This anatomical reading is separate from the sailing object and fixed expressions. In a clinical translation, penis preserves the organ but loses the vulgar register.',url:'https://dem.colmex.mx/Ver/verga',references:[{name:'RAE · literal and anatomical senses',url:'https://dle.rae.es/verga'}]},
    {term:'de la verga',category:'slang',regions:['es-MX'],register:'Vulgar',scope:'Mexico · DEM phrase attestation.',us:'fucking awful / in terrible shape',uk:'fucking awful / in a terrible state',note:'An adverse evaluation or condition, not anatomy. Select wording using the complete sentence.',url:'https://dem.colmex.mx/Ver/verga'},
    {term:'valer / importar verga',category:'slang',regions:['es-MX'],register:'Vulgar',scope:'Mexico · DEM phrase attestation.',us:'not matter / not be worth shit',uk:'not matter / not be worth shit',note:'The subject and situation decide between indifference and lack of value; these options are not interchangeable.',url:'https://dem.colmex.mx/Ver/verga'},
    {term:'ni verga / ni vergas',category:'slang',regions:['es-MX','es-BO'],register:'Vulgar',scope:'Mexico: nothing or emphatic refusal (DEM); Bolivia: nothing (ASALE).',us:'nothing (strong emphasis); Mexico also: no fucking way',uk:'nothing (strong emphasis); Mexico also: no fucking way',note:'The plural form and refusal reading here are Mexican. Do not transfer that refusal reading to Bolivia automatically.',url:'https://www.asale.org/damer/verga',references:[{name:'El Colegio de México · DEM',url:'https://dem.colmex.mx/Ver/verga'}]},
    {term:'¡verga!',category:'slang',regions:['es-MX','es-VE','es-BO'],register:'Vulgar exclamation',scope:'Mexico/Venezuela: surprise or rejection (RAE); Bolivia: surprise (ASALE).',us:'fuck! / holy shit! (reaction)',uk:'fuck! / bloody hell! (reaction)',note:'Tone decides the English reaction and its force. Bolivian surprise evidence does not establish every Mexican or Venezuelan use there.',url:'https://www.asale.org/damer/%C2%A1verga%21',references:[{name:'RAE · DLE',url:'https://dle.rae.es/verga'}]},
    {term:'cojón / cojones',category:'slang',regions:sharedRegions,register:'Vulgar / colloquial',scope:'General Spanish dictionary entry; country-specific naturalness review pending.',us:'ball / balls (anatomy); fuck! (exclamation)',uk:'bollock / bollocks (anatomy); bloody hell! (exclamation)',note:'Clinical wording is testicle/testicles. The plural also works as an emotional exclamation; the body-part reading is not automatic.',url:'https://dle.rae.es/coj%C3%B3n'},
    ...[
      ...[
        ["cabeza", "head"],
        ["cuello", "neck"],
        ["hombro", "shoulder"],
        ["brazo", "arm"],
        ["codo", "elbow"],
        ["antebrazo", "forearm"],
        ["muñeca", "wrist"],
        ["mano", "hand"],
        ["dedo de la mano", "finger"],
        ["tórax", "chest / thorax"],
        ["abdomen", "abdomen"],
        ["espalda", "back"],
        ["cadera", "hip"],
        ["muslo", "thigh"],
        ["rodilla", "knee"],
        ["pierna", "leg"],
        ["tobillo", "ankle"],
        ["pie", "foot"],
        ["talón", "heel"],
        ["ojo", "eye"],
        ["oído", "ear (hearing organ)"],
        ["nariz", "nose"],
        ["boca", "mouth"],
        ["lengua", "tongue"],
        ["diente", "tooth"],
        ["piel", "skin"],
        ["cráneo", "skull"],
        ["columna vertebral", "spine / backbone"],
        ["costilla", "rib"],
        ["fémur", "femur / thighbone"],
        ["tibia", "tibia / shinbone"],
        ["articulación", "joint"],
        ["músculo", "muscle"],
        ["tendón", "tendon"],
        ["ligamento", "ligament"],
        ["cartílago", "cartilage"],
        ["cerebro", "cerebrum"],
        ["encéfalo", "brain"],
        ["médula espinal", "spinal cord"],
        ["nervio", "nerve"],
        ["corazón", "heart"],
        ["arteria", "artery"],
        ["vena", "vein"],
        ["pulmón", "lung"],
        ["tráquea", "trachea / windpipe"],
        ["diafragma", "diaphragm"],
        ["esófago", "esophagus"],
        ["estómago", "stomach"],
        ["hígado", "liver"],
        ["páncreas", "pancreas"],
        ["intestino delgado", "small intestine"],
        ["intestino grueso", "large intestine"],
        ["riñón", "kidney"],
        ["vejiga", "bladder"],
        ["bazo", "spleen"],
        ["glándula tiroides", "thyroid gland"],
      ].map(([term, us]) => ({
        term, us, batch:'clinical-anatomy', uk:term === 'esófago' ? 'oesophagus' : us,
        sourceName:'UC Berkeley · Dictionary of Health Related Terms',
        url:'https://hia.berkeley.edu/wp-content/uploads/2014/03/dictionary-2011_english_pdf-version.pdf',
        note:({
          'muñeca':'In anatomy this is the wrist joint. In other contexts the same word can mean doll.',
          'médula espinal':'Spinal cord is nerve tissue. The spinal column is the surrounding bony structure.',
          'encéfalo':'Anatomical term for the whole brain, including the cerebrum, cerebellum and brainstem.',
          'cerebro':'In precise anatomy this is the cerebrum. In everyday Spanish it can refer to the brain more broadly.',
          'esófago':'The food passage. The nearby tráquea is the windpipe.',
          'tendón':'A tendon connects muscle to bone.',
          'ligamento':'At a joint, a ligament connects bones.',
          'tórax':'The chest region. Abdomen refers to the belly region below it.'
        })[term] || 'Standard anatomical term used in health care.'
      })),
      {term:'testículo',us:'testicle',note:'Clinical anatomical term. Cojón is a vulgar alternative, not the same register.',url:nci('testiculo')},
      {term:'escroto',us:'scrotum',note:'The sac containing the testicles; it is not a synonym for a testicle.',url:nci('escroto')},
      {term:'uretra',us:'urethra',note:'Carries urine out from the bladder. Do not confuse it with uréter (ureter).',url:nci('uretra')},
      {term:'vagina',us:'vagina',note:'The internal canal. Vulva names external structures; the two terms are not interchangeable.',url:nci('vagina')},
      {term:'vulva',us:'vulva',note:'External genital structures, including the labia and clitoris. Distinguish from the internal vagina.',url:nci('vulva')},
      {term:'labios mayores',us:'labia majora / outer labia',note:'Anatomical outer folds of the vulva. Here labios does not mean the lips of the mouth.',url:'https://www.cancer.org/es/cancer/tipos/cancer-de-vulva/si-usted-tiene-cancer-de-vulva.html'},
      {term:'labios menores',us:'labia minora / inner labia',note:'Anatomical inner folds of the vulva. Inner/outer identifies the structures, not their size in every person.',url:'https://www.cancer.org/es/cancer/tipos/cancer-de-vulva/si-usted-tiene-cancer-de-vulva.html'},
      {term:'glande del pene',us:'glans penis / head of the penis',note:'Names the head of the penis, not the entire organ.',url:'https://www.cun.es/diccionario-medico/terminos/glande'},
      {term:'histerectomía',us:'hysterectomy',note:'Surgery removing the uterus, wholly or partly. Do not infer removal of the ovaries from this word alone.',url:'https://medlineplus.gov/spanish/hysterectomy.html'}
    ].map(entry=>({...entry,uk:entry.uk || entry.us,category:'clinical',regions:entry.batch === 'clinical-anatomy' ? clinicalRegions : sharedRegions,register:'Clinical / neutral',scope:'Shared clinical Spanish terminology; not regional slang.'}))
  ];
  const vocabularyBatch = typeof HablaRegionalVocabulary !== 'undefined' ? HablaRegionalVocabulary
    : typeof module !== 'undefined' && typeof require === 'function' ? require('./regional-vocabulary.js') : [];
  const englishVulgarityPairs = [
    {term:'¡Mierda!',us:'Fuck! / Shit! (anger or frustration)',uk:'Fuck! / Shit! (anger or frustration)',aliases:['fuck!','shit!'],requireExclamation:true,url:'https://dle.rae.es/mierda',note:'An angry exclamation, not the sexual verb or a literal reference to excrement. The emotional force varies with the speaker.'},
    {term:'¡Vete a la mierda!',us:'Fuck off!',uk:'Fuck off!',aliases:['fuck off'],url:'https://dle.rae.es/mierda',note:'A forceful, insulting dismissal addressed to one person with informal tú. It is not a friendly instruction to leave.'},
    {term:'No me jodas.',us:"Don't fuck with me.",uk:"Don't fuck with me.",aliases:["don't fuck with me",'do not fuck with me'],url:'https://dle.rae.es/joder',note:'A vulgar rebuke meaning stop bothering or messing with me. This is not a literal sexual request.'},
    {term:'¿Qué carajo está pasando?',us:'What the fuck is going on?',uk:'What the fuck is going on?',aliases:['what the fuck is going on'],url:'https://dle.rae.es/carajo',note:'An angry or shocked question about what is happening. The English intensifier is retained as vulgar Spanish wording.'},
    {term:'¡Y una mierda!',us:'Not a fucking chance! (refusal)',uk:'Not a fucking chance! (refusal)',aliases:['not a fucking chance'],url:'https://dle.rae.es/mierda',note:'An emphatic vulgar refusal. Surprise and refusal are different uses; this pair is for rejecting a proposal.'},
    {term:'¡Jódete!',us:'Go fuck yourself!',uk:'Go fuck yourself!',aliases:['go fuck yourself'],url:'https://dle.rae.es/joder',note:'A hostile vulgar rebuke addressed to one person with informal tú. It does not describe a literal sexual act.'}
  ].map(entry=>({...entry,regions:sharedRegions,register:'Strong vulgarity',scope:'Shared Spanish editorial counterpart; country-specific naturalness review pending.',shared:true}));
  const englishPhraseKey = text => plain(text.trim()).replace(/[’]/g,"'").replace(/[.!?]+$/g,'').trim().replace(/\s+/g,' ');
  function translateEnglishVulgarity(text,{source='en-US',target='es-EC',purpose='everyday'}={}) {
    if(purpose==='academic'||!['en-US','en-GB'].includes(source)||!Object.hasOwn(dictionaryRegions,target))return null;
    const key=englishPhraseKey(text);
    const entry=englishVulgarityPairs.find(entry=>(!entry.requireExclamation||/!\s*$/.test(text))&&entry.aliases.some(alias=>englishPhraseKey(alias)===key));
    return entry?{text:entry.term,register:entry.register,note:entry.note,scope:entry.scope,url:entry.url}:null;
  }
  function translateIndifferenceExpression(text,{source='es-EC',target='en-US'}={}) {
    if(!['es-EC','es-BO','es-MX'].includes(source)||!['en-US','en-GB'].includes(target))return null;
    // Match a complete utterance, retaining outer quotes and punctuation. A
    // pasted opening quote alone is valid input, as in the reported recording.
    // Do not replace substrings, negations, or quoted phrases inside prose.
    const parts=text.trim().match(/^([“"'‘]?)([^“”"'‘’\n]+?)([”"'’]?)([.!?]*)$/u);
    if(!parts)return null;
    const [,open,body,close,after]=parts;
    if(open&&close&&({'“':'”','‘':'’','"':'"',"'":"'"}[open]!==close))return null;
    const punctuation=body.trim().match(/[.!?]+$/)?.[0]||'';
    const key=plain(body.trim().replace(/^[¡¿]/,'').replace(/[.!?]+$/,'')).trim().replace(/\s+/g,' ');
    const match=key.match(/^(?:(a mi) )?(me|te|nos) vale verga$/);
    if(!match||(match[1]&&match[2]!=='me'))return null;
    const subject={me:'I',te:'You',nos:'We'}[match[2]];
    return {text:`${open}${subject} don't give a fuck${punctuation}${close}${after}`,register:'Strong vulgarity',scope:'Indifference expression attested in Ecuador, Bolivia and Mexico by ASALE.',note:'The complete expression means not caring at all. Its vulgar register is retained in both everyday and research translation; it is not translated as anatomical worth.',url:'https://www.asale.org/damer/valer'};
  }
  const cityEvidence = {
    quito:['chulla'],
    monterrey:['huerco / huerca'],
    'mexico-city':['güey / wey','no mames'],
    bogota:['parce / parcero','gonorrea']
  };
  // Presentation taxonomy only: no sense, region or translation rule is added.
  // ASALE chinga/valer and DEM verga document these fixed expressions.
  const fixedExpressions = new Set(['en chinga','me vale verga','de la verga','valer / importar verga','ni verga / ni vergas']);
  const usageLabels = {
    idiom:'Idiom / fixed expression', exclamation:'Exclamation', familiar:'Familiar / everyday word',
    culture:'Cultural usage', vocabulary:'Informal / slang vocabulary',
    clinical:'Clinical terminology', literal:'Literal meaning', usage:'Contextual usage / expression'
  };
  function usageMetadata(entry) {
    const type = entry.usageType || (entry.category === 'clinical' ? 'clinical' : entry.category === 'literal' ? 'literal'
      : fixedExpressions.has(entry.term) ? 'idiom'
      : ['chuta','pucha','¡puta!','¡verga!'].includes(entry.term) ? 'exclamation'
      : entry.register === 'Familiar' ? 'familiar' : entry.term === 'chulla' ? 'culture'
      : entry.term.replace(/\s*\([^)]*\)/g,'').split(' / ').every(word=>!word.trim().includes(' ')) ? 'vocabulary' : 'usage');
    return {type,label:usageLabels[type],countries:entry.regions.map(code=>dictionaryRegions[code] || (['clinical-anatomy','scoped-dictionary'].includes(entry.batch) ? clinicalCountryNames.of(code.slice(3)) : undefined)),
      cities:Object.entries(cityEvidence).filter(([,terms])=>terms.includes(entry.term)).map(([city])=>({quito:'Quito',monterrey:'Monterrey, Nuevo León','mexico-city':'Mexico City',bogota:'Bogotá'}[city]))};
  }
  // Exact written forms only. Preserve accents, ñ, and distinctions such as
  // papa/papá. Search suggestions and example sentences are separate data.
  const lookupKey = value => value.normalize('NFC').toLowerCase().trim()
    .replace(/^[¡¿]+|[.!?,]+$/gu,'').replace(/\s+/gu,' ').replace(/’/gu,"'").trim();
  const entryForms = value => value.replace(/\s*\([^()]*\)\s*$/u,'').split(' / ');
  const lookupIndex = new Map();
  function indexSense(forms, glosses, entry) {
    for (const [language,keys,outputs] of [['es',forms,glosses],['en',glosses,forms]]) {
      for (const key of keys) {
        const indexKey = language+'|'+lookupKey(key);
        if (!lookupIndex.has(indexKey)) lookupIndex.set(indexKey,[]);
        lookupIndex.get(indexKey).push({outputs,entry});
      }
    }
  }
  // ASALE, Diccionario de americanismos, guagua I.1–4, II.1,
  // III.3 and IV.1; huahua I.1 and II.1. Each row has its own geography.
  const scopedEntries=[];
  for (const [word,gloss,plural,regions,scope,url] of [
    ['guagua','young child','young children',['es-EC','es-BO','es-CL'],'Ecuador, Bolivia and Chile'],
    ['guagua','nursing baby','nursing babies',['es-EC','es-CO','es-AR','es-PE','es-CL'],'Ecuador, southwestern Colombia, northwestern/western Argentina, rural Peru and Chile'],
    ['guagua','bus','buses',['es-CU','es-DO','es-PR','es-MX','es-GT'],'Cuba, Dominican Republic, Puerto Rico, northwestern Mexico and western Guatemala'],
    ['guagua','bus','buses',['es-ES'],'Spain · Canary Islands','https://www.academiacanarialengua.org/diccionario/entrada/guagua/'],
    ['guagua','person acting like a child','people acting like children',['es-BO','es-CL'],'Bolivia and Chile · joking description'],
    ['guagua','young animal','young animals',['es-EC','es-CL'],'Ecuador and Chile · animal offspring'],
    ['guagua','crescent-shaped grinding stone','crescent-shaped grinding stones',['es-BO'],'Bolivia · used with a batán'],
    ['guagua','child-shaped sweet bread','child-shaped sweet breads',['es-PE'],'Peru · food'],
    ['huahua','nursing baby','nursing babies',['es-EC','es-BO'],'Ecuador and Bolivia · infant'],
    ['huahua','child-shaped sweet bread','child-shaped sweet breads',['es-PE'],'Peru · food']
  ]) {
    const entry={term:word,us:gloss,uk:gloss,regions,scope,register:'Noun / Sustantivo',
      batch:'scoped-dictionary',usageType:'familiar',searchAliases:[word+'s'],searchNotes:false,
      note:scope,sourceName:url ? 'Academia Canaria de la Lengua' : 'ASALE · Diccionario de americanismos',url:url || asale(word)};
    scopedEntries.push(entry);
    indexSense([word],[gloss],entry);
    indexSense([word+'s'],[plural],entry);
  }
  const dictionaryEntries = [hungerIdiom,...attractionEntries,...slangEntries,...dictionaryExtras,...englishVulgarityPairs,...recordingEntries,...contributedEntries.filter(entry=>entry.term!=='verga (vulgar anatomy)'),...vocabularyBatch];
  for (const entry of dictionaryEntries) {
    if (!entry.url || entry.term.startsWith('guagua') || entry.requireExclamation) continue;
    const forms = entryForms(entry.term);
    for (const [variety,gloss] of [['us',entry.us],['uk',entry.uk]]) {
      // A combined gloss may describe different places or grammatical forms.
      // Admit only unqualified equivalents until its senses are individually scoped.
      if (!gloss || /[();:]/u.test(gloss)) continue;
      indexSense(forms,gloss.split(' / '),{...entry,variety});
    }
  }
  // Reuse the existing source-linked sentence examples instead of requiring
  // every dictionary example to be copied into a translator-only phrase list.
  // Match complete examples. A unique match from elsewhere can explain the
  // sentence, with its attribution kept separate from the selected country.
  function reviewedExample(text,{source='es-EC',target='en-US',purpose='everyday',allowOtherRegion=false}={}) {
    if(purpose==='academic')return null;
    const spanishToEnglish=source.startsWith('es-') && target.startsWith('en-');
    const englishToSpanish=source.startsWith('en-') && target.startsWith('es-');
    if(!spanishToEnglish&&!englishToSpanish)return null;
    const region=spanishToEnglish ? source : target;
    const sourceText=String(text||'').trim();
    // Ignore only optional sentence-final punctuation and repeated spaces.
    // Internal spelling, accents, word order and quotations stay significant.
    const sentenceKey=value=>String(value||'').normalize('NFC').toLocaleLowerCase('es')
      .replace(/[.!?¡¿]+$/u,'').replace(/\s+/gu,' ').trim();
    const key=sentenceKey(sourceText);
    if(!key)return null;
    const englishVariety=source==='en-GB' ? 'Uk' : 'Us';
    const matches=vocabularyBatch.filter(entry=>{
      if(entry.regionalSenseAttested!==true || !entry.exampleEs || !entry.exampleUs || !entry.exampleUk)return false;
      if(spanishToEnglish)return sentenceKey(entry.exampleEs)===key;
      return [entry['example'+englishVariety],...(entry['exampleAlternatives'+englishVariety] || [])]
        .some(example=>sentenceKey(example)===key);
    });
    // When more than one documented sense shares an example, do not guess.
    const localMatches=matches.filter(entry=>entry.regions?.includes(region));
    const candidates=localMatches.length || !spanishToEnglish || !allowOtherRegion ? localMatches : matches;
    if(candidates.length!==1)return null;
    const entry=candidates[0];
    const local=entry.regions.includes(region);
    const translated=spanishToEnglish
      ? (target==='en-GB' ? entry.exampleUk : entry.exampleUs) : entry.exampleEs;
    const counterpart=spanishToEnglish
      ? (target==='en-GB' ? entry.exampleUs : entry.exampleUk) : '';
    const alternatives=[];
    if(spanishToEnglish){
      const variety=target==='en-GB' ? 'Uk' : 'Us';
      for(const wording of entry['exampleAlternatives'+variety] || []){
        alternatives.push({
          text:wording,label:'Alternative wording / Otra redacción',url:entry.url,lang:target,
          note:'Editorial wording for the same dictionary-attested sense. ' + entry.scope
        });
      }
      if(counterpart && sentenceKey(counterpart)!==sentenceKey(translated)){
        alternatives.push({
          text:counterpart,lang:target==='en-GB'?'en-US':'en-GB',
          label:target==='en-GB'?'U.S. English example / Ejemplo de EE. UU.':'U.K. English example / Ejemplo británico',
          note:'Editorial translation of the same documented regional sense. ' + entry.scope,url:entry.url
        });
      }
      for(const contrast of vocabularyBatch.filter(row=>!local && row!==entry && row.regionalSenseAttested===true &&
        row.speech===entry.speech && row.regions?.includes(region))){
        alternatives.push({
          text:contrast[ target==='en-GB' ? 'uk' : 'us' ],
          label:'Different regional sense / Otro sentido regional',
          note:contrast.scope + ' This sense belongs to a different example. ' + contrast.exampleEs,
          url:contrast.url,comparisonOnly:true
        });
      }
    } else {
      for(const wording of entry.exampleAlternativesEs || []){
        alternatives.push({
          text:wording,label:'Descriptive wording / Redacción descriptiva',lang:target,
          note:'Editorial wording for the same dictionary-attested sense. ' + entry.scope,url:entry.url
        });
      }
    }
    return {
      text:translated,alternatives,local,
      literal:'Exact source-linked example / Ejemplo con fuente',
      note:[
        local ? '' : 'This exact sentence matches an editorial example of a sense documented in another country. / Esta frase coincide con un ejemplo editorial de un uso documentado en otro país.',
        entry.scope,entry.note,
        'The regional sense is dictionary-attested. The example translation is editorial and awaits native-speaker review.'
      ].filter(Boolean).join(' '),
      url:entry.url,term:entry.term,region:local ? region : entry.regions[0],exampleId:entry.id
    };
  }

  function regionalMeanings(text,source,target) {
    const spanishSource=source.startsWith('es-');
    const region=spanishSource ? source : target;
    const english=spanishSource ? target : source;
    const variety=english==='en-GB' ? 'uk' : 'us';
    const rows=lookupIndex.get((spanishSource ? 'es|' : 'en|')+lookupKey(text)) || [];
    const results=[];
    for (const {entry,outputs} of rows) {
      if (entry.variety && entry.variety!==variety) continue;
      const local=entry.regions.includes(region);
      if (!spanishSource && !local) continue;
      for (const output of outputs) results.push({text:output,local,comparisonOnly:!local,url:entry.url,
        label:(local ? '' : 'Other region / Otra región · ')+entry.register,
        note:[entry.scope,entry.note].filter(Boolean).join(' ')});
    }
    return results.sort((a,b)=>Number(b.local)-Number(a.local));
  }
  function dictionary({query='',region='es-EC',tone='all',target='all',category='all',usage='all'}={}) {
    const search=plain(query.trim());
    const english=region==='en-US'?'us':region==='en-GB'?'uk':null;
    return [...dictionaryEntries,...scopedEntries].filter(entry => {
      const caution=/vulgar|offensive|insult/i.test(entry.register);
      const regionMatches=english ? target==='all'||entry.regions.includes(target) : region==='all'||entry.regions.includes(region)||cityEvidence[region]?.includes(entry.term);
      // Contrast notes and literal learning aids must not become English equivalents.
      const searchable=plain([entry.term,...(english?[entry[english]]:[entry.us,entry.uk]),entry.scope,...(entry.batch === 'regional-vocabulary-116'||entry.searchNotes===false ? [] : [entry.note]),entry.register,...(entry.searchAliases||[]),...entry.regions.map(code=>dictionaryRegions[code])].join(' '));
      let usageMatches = usage === 'all' || usageMetadata(entry).type === usage;
      if (usage === 'metaphor') usageMatches = entry.figurative === true;
      if (usage === 'vulgar') usageMatches = /vulgar/i.test(entry.register);
      return regionMatches && usageMatches && (category==='all'||category===(entry.category||'slang')) && (tone==='all'||(tone==='caution'?caution:tone==='mild'&&!caution)) && (!search||searchable.includes(search));
    }).sort((a,b) => english ? Number(plain(b[english])===search)-Number(plain(a[english])===search) || a[english].localeCompare(b[english],'en') : (region==='all' ? Number(b.regions.includes('es-EC'))-Number(a.regions.includes('es-EC')) : 0) || a.term.localeCompare(b.term,'es')).map(entry => {
      const {pattern,aliases,requireExclamation,...publicEntry}=entry;
      publicEntry.usage = usageMetadata(entry);
      return JSON.parse(JSON.stringify(publicEntry));
    });
  }
  return {gestureExpression,dictionaryMeanings,reviewedExample,reviewedProverb,analyse,refine,workSense,prepare,residue,slang,chooseSlangMeaning,dictionary,translateEnglishVulgarity,translateIndifferenceExpression,wordMeanings,figurativeExpression,documentedVulgarInsult};
})();
if(typeof module!=='undefined' && module.exports)module.exports=HablaSpanishContext;

