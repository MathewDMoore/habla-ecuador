/* Original Habla micro-lessons, inspired by user-supplied teaching examples.
 * No third-party footage, presenter likeness, recording or transcript is bundled.
 */
(function(root){
'use strict';
const spanish=[
{
  "id": "cold-plans",
  "title": "¡Achachay! · Hace frío y cambiamos de plan",
  "explanation": "Spend 5–10 minutes making plans with a friend. |¡Achachay!| expresses feeling cold in Ecuador, Peru and southwestern Colombia, according to ASALE. This source does not establish a specific city or a Bolivian use. English |Brr!| expresses cold; |burr| is a different word. Say |Tengo frío| for how you feel and |Hace frío| for the weather. Link |vamos allá| smoothly, with the stress on the last syllable of |allá|. First give your own answer, then hear a model and try another situation.",
  "examples": [
    [
      "¡Achachay! Está haciendo frío. ¿Entramos a una cafetería?",
      "Brr! It's getting cold. Shall we go into a café?"
    ],
    [
      "Sí, pero prefiero una que esté cerca.",
      "Yes, but I'd prefer one nearby."
    ],
    [
      "Hay una a dos cuadras.",
      "There's one two blocks away."
    ],
    [
      "Perfecto. Vamos allá y después seguimos caminando.",
      "Perfect. Let's go there and then carry on walking."
    ]
  ],
  "situations": [
    {
      "scene": "Tu amigo tiene frío. Propón un lugar y explica por qué. Pista: Podemos ir a… porque… Si resulta fácil, ofrece dos opciones. / Your friend feels cold. Suggest a place and explain why. Offer two options if you can.",
      "phrase": "Podemos ir a una cafetería porque hace frío.",
      "meaning": "We can go to a café because it's cold."
    },
    {
      "scene": "La cafetería está cerrada. Sugiere otro lugar y explica tu elección. Pista: Prefiero… porque… / The café is closed. Suggest somewhere else and explain your choice.",
      "phrase": "Podemos ir a otra cafetería porque esta está cerrada.",
      "meaning": "We can go to another café because this one is closed."
    },
    {
      "scene": "Tu amigo solo tiene veinte minutos. Adapta el plan. Si puedes, añade una condición con si. / Your friend only has twenty minutes. Adapt the plan. Add a condition with si if you can.",
      "phrase": "Si solo tenemos veinte minutos, podemos ir a una cafetería cercana.",
      "meaning": "If we only have twenty minutes, we can go to a nearby café."
    },
    {
      "scene": "Ya salió el sol. Decide si siguen dentro o vuelven a caminar. Da una razón. / The sun has come out. Decide whether to stay inside or walk again. Give a reason.",
      "phrase": "Prefiero seguir caminando porque ya salió el sol.",
      "meaning": "I'd rather carry on walking because the sun has come out."
    }
  ],
  "sources": [
    {
      "label": "ASALE · ¡achachay!",
      "url": "https://www.asale.org/damer/%C2%A1achachay%21"
    },
    {
      "label": "Cambridge · brrr",
      "url": "https://dictionary.cambridge.org/dictionary/english/brrr"
    }
  ]
},
 {id:'solo-patterns',title:'Solo · solo si · solo por · solo con',
  explanation:'Use |solo| to mean “only” or “just” when it limits something. |Solo si| introduces a condition (“only if”). |Solo por| can introduce a reason or the thing someone came for (“just for”). |Solo con| points to a required resource or condition (“only with”). |Solo| also means “alone” as an adjective. In a condition, |si| has no accent. |Sí| with an accent means “yes”. Normally write |solo| without an accent.',
  examples:[['Solo necesito unos minutos.','I only need a few minutes.'],['Salgo contigo solo si deja de llover.','I will go out with you only if it stops raining.'],['Vine solo por la música.','I came just for the music.'],['Solo con paciencia vamos a aprender.','Only with patience are we going to learn.'],['Hoy quiero estar solo.','Today I want to be alone.']],
  situations:[{scene:'Tu amiga pregunta cuánto tiempo necesitas. Solo necesitas unos minutos.',phrase:'Solo necesito unos minutos.',meaning:'I only need a few minutes.'},{scene:'Te invitan a salir, pero afuera está lloviendo. Acepta con una condición.',phrase:'Salgo contigo solo si deja de llover.',meaning:'I will go out with you only if it stops raining.'},{scene:'Fuiste al festival para escuchar música y por ninguna otra razón.',phrase:'Vine solo por la música.',meaning:'I came just for the music.'},{scene:'Explícale a un amigo qué se necesita para aprender algo difícil.',phrase:'Solo con paciencia vamos a aprender.',meaning:'Only with patience are we going to learn.'}],
  checks:[
   {prompt:'_____ necesito unos minutos.',answer:'solo',options:['solo','solo si','solo por','solo con'],note:'Solo limits the amount of time. / Solo limita el tiempo.'},
   {prompt:'Salgo contigo _____ deja de llover.',answer:'solo si',options:['solo','solo si','solo por','solo con'],note:'Solo si introduces a condition. / Solo si introduce una condición.'},
   {prompt:'Vine _____ la música.',answer:'solo por',options:['solo','solo si','solo por','solo con'],note:'Solo por points to the reason for coming. / Solo por expresa el motivo.'},
   {prompt:'_____ paciencia vamos a aprender.',answer:'solo con',options:['solo','solo si','solo por','solo con'],note:'Solo con indicates what is needed. / Solo con indica lo necesario.'}
  ]},
 {id:'already-still',title:'Ya · todavía · todavía no',
  explanation:'Start with the situation: finished, continuing, or not finished yet. In these examples, |ya| marks completion, |todavía| marks something continuing, and |todavía no| means not yet. These words have other uses too.',
  examples:[['Ya terminé.','I already finished.'],['Todavía estoy trabajando.','I am still working.'],['Todavía no he terminado.','I have not finished yet.']],
  situations:[{scene:'A friend asks if you are ready. Your work is finished.',phrase:'Ya terminé.',meaning:'I already finished.'},{scene:'Your friend is ready to leave, but you are continuing to work.',phrase:'Todavía estoy trabajando.',meaning:'I am still working.'},{scene:'Someone asks if you have eaten. You have not eaten yet.',phrase:'Todavía no he comido.',meaning:'I have not eaten yet.'}]},
 {id:'por-para',title:'Por · para: follow the meaning',
  explanation:'For these situations, |para| points to a recipient, destination or purpose. |Por| can give a cause or describe a route through a place. English “for” does not choose the Spanish word for you. This is a starting point for using |por| and |para.|',
  examples:[['Este café es para Ana.','This coffee is for Ana.'],['Voy para Quito.','I am heading to Quito.'],['Estudio para aprender.','I study in order to learn.'],['Gracias por tu ayuda.','Thank you for your help.'],['Camino por el parque.','I walk through the park.']],
  situations:[{scene:'You bought a coffee for Ana. Tell the server who will receive it.',phrase:'Este café es para Ana.',meaning:'This coffee is for Ana.'},{scene:'A friend helped you. Thank them for their help.',phrase:'Gracias por tu ayuda.',meaning:'Thank you for your help.'},{scene:'Describe your route: you walk through the park.',phrase:'Camino por el parque.',meaning:'I walk through the park.'}]},
 {id:'future',title:'Future plans: voy a · comeré',
  explanation:'For a plan, use |voy a| and the basic verb. For example, |voy a comer.| Spanish also has future endings. For example, |comeré.| Both can refer to the future. The choice depends on context. Learn the whole pattern, then change the activity.',
  examples:[['Voy a comer.','I am going to eat.'],['Voy a beber agua.','I am going to drink water.'],['Comeré más tarde.','I will eat later.']],
  situations:[{scene:'You have a plan to eat soon. Tell your friend what you are going to do.',phrase:'Voy a comer.',meaning:'I am going to eat.'},{scene:'You have your water bottle ready. Say you are going to drink water.',phrase:'Voy a beber agua.',meaning:'I am going to drink water.'},{scene:'You are busy now. Say that you will eat later.',phrase:'Comeré más tarde.',meaning:'I will eat later.'}]},
 {
  id:'everyday-comparisons',title:'Mejor, peor, mayor, menor',inspiration:'My Daily Spanish',
  explanation:'Use |mejor| and |peor| to say better and worse. For age, |mayor| can mean older and |menor| can mean younger. When you’re talking about physical size, |más grande| and |más pequeño| are natural choices. Use |que| before the thing or person you’re comparing with.',
  examples:[
   ['El pan de hoy está mejor que el de ayer.','Today’s bread is better than yesterday’s.'],
   ['El tráfico está peor que ayer.','Traffic is worse than it was yesterday.'],
   ['Mi hermana es dos años mayor que yo.','My sister is two years older than me.'],
   ['Mi primo es un año menor que yo.','My cousin is one year younger than me.'],
   ['Esta mochila es más grande que la mía.','This backpack is bigger than mine.'],
   ['Busco una mesa más pequeña.','I’m looking for a smaller table.']
  ],
  situations:[
   {scene:'Your old phone had a bad camera. Tell a friend the new camera is better.',phrase:'La cámara nueva es mejor.',meaning:'The new camera is better.'},
   {scene:'The bus took even longer today. Compare today’s traffic with yesterday’s.',phrase:'El tráfico está peor que ayer.',meaning:'Traffic is worse than it was yesterday.'},
   {scene:'Tell someone your sister is two years older than you.',phrase:'Mi hermana es dos años mayor que yo.',meaning:'My sister is two years older than me.'},
   {scene:'Tell a friend your cousin is one year younger than you.',phrase:'Mi primo es un año menor que yo.',meaning:'My cousin is one year younger than me.'}
  ],
  checks:[
   {prompt:'La cámara nueva toma mejores fotos. Es _____ que la anterior.',answer:'mejor',options:['peor','mejor','mayor','menor'],note:'Mejor compares quality. / Mejor compara la calidad.'},
   {prompt:'Ayer el viaje fue malo. Hoy fue aún _____ (even worse).',answer:'peor',options:['mayor','menor','peor','mejor'],note:'Peor means worse here. / Aquí, peor compara negativamente.'},
   {prompt:'Mi hermana tiene 30 años y yo 28. Ella es _____ que yo.',answer:'mayor',options:['mayor','menor','mejor','peor'],note:'Mayor refers to the older person. / Mayor indica quién tiene más años.'},
   {prompt:'Mi primo tiene 19 años y yo 20. Él es _____ que yo.',answer:'menor',options:['mejor','peor','mayor','menor'],note:'Menor refers to the younger person. / Menor indica quién tiene menos años.'}
  ]
 },
 {
  id:'how-often',title:'¿Con qué frecuencia? · How often?',inspiration:'My Daily Spanish',
  explanation:'In Spanish, |nunca| and |siempre| mark the two ends of the scale. |Rara vez| and |raramente| mean rarely. |Ocasionalmente| means occasionally, and |frecuentemente| means often, like |a menudo.| These expressions describe habits without assigning exact percentages. In a question about experience, |¿alguna vez…?| means “have you ever…?”',
  examples:[
   ['Nunca tomo café por la noche.','I never drink coffee at night.'],
   ['Rara vez salgo los lunes.','I rarely go out on Mondays.'],
   ['A veces voy al mercado a pie.','Sometimes I walk to the market.'],
   ['De vez en cuando cocino con mis amigos.','Every now and then I cook with my friends.'],
   ['A menudo escucho música mientras cocino.','I often listen to music while I cook.'],
   ['Normalmente almuerzo en casa.','I usually eat lunch at home.'],
   ['Casi siempre llego temprano.','I almost always arrive early.'],
   ['Siempre llevo agua.','I always carry water.'],
   ['¿Alguna vez has visitado Cuenca?','Have you ever visited Cuenca?']
  ],
  situations:[
   {scene:'You never drink coffee at night. Tell a friend who offers you a cup.',phrase:'Nunca tomo café por la noche.',meaning:'I never drink coffee at night.'},
   {scene:'You cook with friends every now and then. Describe that habit.',phrase:'De vez en cuando cocino con mis amigos.',meaning:'Every now and then I cook with my friends.'},
   {scene:'Say that you often listen to music while cooking.',phrase:'A menudo escucho música mientras cocino.',meaning:'I often listen to music while I cook.'},
   {scene:'Ask a friend if they have ever been to Cuenca.',phrase:'¿Alguna vez has visitado Cuenca?',meaning:'Have you ever visited Cuenca?'}
  ],
  checks:[
   {prompt:'_____ tomo café por la noche. (Never.)',answer:'Nunca',options:['Siempre','A veces','Nunca','A menudo'],note:'Nunca means never. / Nunca indica que no ocurre en ninguna ocasión.'},
   {prompt:'_____ cocino con mis amigos. (Every now and then.)',answer:'De vez en cuando',options:['De vez en cuando','Nunca','Siempre','Casi siempre'],note:'De vez en cuando describes an occasional habit. / De vez en cuando indica un hábito ocasional.'},
   {prompt:'_____ escucho música mientras cocino. (Often.)',answer:'A menudo',options:['Nunca','A menudo','Siempre','Rara vez'],note:'A menudo means often. / A menudo significa con frecuencia.'},
   {prompt:'¿_____ has visitado Cuenca? (Have you ever…?)',answer:'Alguna vez',options:['Siempre','Normalmente','A menudo','Alguna vez'],note:'Alguna vez asks whether it happened at least once. / Alguna vez pregunta si ocurrió al menos una vez.'}
  ]
 },
 {
  id:'everyday-actions',title:'Acciones de todos los días · Everyday actions',inspiration:'My Daily Spanish',
  explanation:'Learn the verb with what it acts on. You can |levantar pesas, arrastrar| a heavy chair, |subir| or |bajar| the volume, |poner| an alarm and |guardar| your shoes. Practice the whole phrase so the right verb comes to mind in context.',
  examples:[
   ['Levanto pesas los martes.','I lift weights on Tuesdays.'],
   ['Arrastra la silla hasta la pared.','Drag the chair over to the wall.'],
   ['¿Puedes subir un poquito el volumen?','Can you turn the volume up a little?'],
   ['Voy a bajar el volumen para que puedas dormir.','I’ll turn the volume down so you can sleep.'],
   ['Tengo que poner la alarma para las seis.','I have to set the alarm for six.'],
   ['Voy a guardar los zapatos en el clóset.','I’m going to put my shoes away in the closet.']
  ],
  situations:[
   {scene:'You can’t hear the song. Ask a friend to turn it up a little.',phrase:'¿Puedes subir un poquito el volumen?',meaning:'Can you turn the volume up a little?'},
   {scene:'Someone is trying to sleep. Offer to turn the volume down.',phrase:'Voy a bajar el volumen.',meaning:'I’ll turn the volume down.'},
   {scene:'You need to wake up at six. Say what you have to do.',phrase:'Tengo que poner la alarma para las seis.',meaning:'I have to set the alarm for six.'},
   {scene:'Your shoes are by the door. Say where you’ll put them away.',phrase:'Voy a guardar los zapatos en el clóset.',meaning:'I’m going to put my shoes away in the closet.'}
  ],
  checks:[
   {prompt:'No oigo la canción. ¿Puedes _____ el volumen?',answer:'subir',options:['bajar','guardar','subir','poner'],note:'Subir el volumen means turn it up. / Subir el volumen hace que se oiga más fuerte.'},
   {prompt:'El bebé duerme. Voy a _____ el volumen.',answer:'bajar',options:['bajar','subir','guardar','poner'],note:'Bajar el volumen means turn it down. / Bajar el volumen hace que se oiga más bajo.'},
   {prompt:'Tengo que levantarme a las seis. Voy a _____ la alarma.',answer:'poner',options:['guardar','bajar','subir','poner'],note:'Poner la alarma means set the alarm. / Poner la alarma significa programarla.'},
   {prompt:'Voy a _____ los zapatos en el clóset. (Put the shoes away.)',answer:'guardar',options:['subir','guardar','poner','bajar'],note:'Guardar means put away for later. / Guardar es dejar algo en su sitio para usarlo después.'}
  ]
 },
 {
  id:'llevar-traer-tenses',title:'Llevar y traer · Yesterday, today, tomorrow',inspiration:'My Daily Spanish',
  explanation:'In these examples, use |llevar| for taking something to another place and |traer| for bringing it here. For I, practice |llevé, llevo, llevaré| and |traje, traigo, traeré.| The past form |traje| has no written accent. You can usually leave out |yo| when the subject is clear.',
  examples:[
   ['Ayer llevé pan a la reunión.','Yesterday I took bread to the meeting.'],
   ['Hoy llevo fruta al trabajo.','Today I’m taking fruit to work.'],
   ['Mañana llevaré café a la oficina.','Tomorrow I’ll take coffee to the office.'],
   ['Ayer traje pan a casa.','Yesterday I brought bread home.'],
   ['Siempre traigo mis llaves cuando vengo aquí.','I always bring my keys when I come here.'],
   ['Mañana traeré café para todos.','Tomorrow I’ll bring coffee for everyone.']
  ],
  situations:[
   {scene:'You took bread to yesterday’s meeting. Tell a coworker.',phrase:'Ayer llevé pan a la reunión.',meaning:'Yesterday I took bread to the meeting.'},
   {scene:'You’re at home. Say that you brought bread home yesterday.',phrase:'Ayer traje pan a casa.',meaning:'Yesterday I brought bread home.'},
   {scene:'You’re leaving home for work with fruit. Say what you’re taking.',phrase:'Hoy llevo fruta al trabajo.',meaning:'Today I’m taking fruit to work.'},
   {scene:'You’re at the office. Tell your coworkers you’ll bring coffee here tomorrow.',phrase:'Mañana traeré café para todos.',meaning:'Tomorrow I’ll bring coffee for everyone.'}
  ],
  checks:[
   {prompt:'Ayer _____ pan a la reunión. (I took.)',answer:'llevé',options:['llevaré','llevé','traje','traigo'],note:'Llevé is the completed past form of llevo. / Llevé está en pretérito.'},
   {prompt:'Ayer _____ pan a casa. (I brought.)',answer:'traje',options:['llevé','traigo','traeré','traje'],note:'Traje is the completed past form of traigo. / Traje está en pretérito.'},
   {prompt:'Hoy _____ fruta al trabajo. (I’m taking.)',answer:'llevo',options:['llevo','llevé','traeré','traigo'],note:'Llevo is present tense and the fruit goes to work. / Llevo está en presente y la fruta va al trabajo.'},
   {prompt:'Mañana _____ café para todos. (I’ll bring it here.)',answer:'traeré',options:['traje','llevaré','traeré','traigo'],note:'Traeré puts the action in the future. / Traeré está en futuro.'}
  ]
 },
 {
  id:'cooking-actions',title:'En la cocina · Cooking actions',inspiration:'My Daily Spanish',
  explanation:'Describe what you do in order. |Sacar la tabla| means to get the cutting board out. |Pelar| removes the skin, |cortar| cuts something and |picar| usually means to chop it into small pieces. Use |primero, después| and |al final| to connect the steps.',
  examples:[
   ['Primero saco la tabla y el cuchillo.','First I get out the cutting board and the knife.'],
   ['Pelo una zanahoria con el pelador.','I peel a carrot with the peeler.'],
   ['Después pico media cebolla.','Then I chop half an onion.'],
   ['Corto la manzana en rodajas.','I slice the apple.'],
   ['Pico los champiñones para la sopa.','I chop the mushrooms for the soup.'],
   ['Al final, agrego la zanahoria a la sopa.','At the end, I add the carrot to the soup.']
  ],
  situations:[
   {scene:'You’re getting ready to cook. Say what you get out first.',phrase:'Primero saco la tabla y el cuchillo.',meaning:'First I get out the cutting board and the knife.'},
   {scene:'Explain how you remove the skin from a carrot.',phrase:'Pelo una zanahoria con el pelador.',meaning:'I peel a carrot with the peeler.'},
   {scene:'You want apple slices for a snack. Say what you do.',phrase:'Corto la manzana en rodajas.',meaning:'I slice the apple.'},
   {scene:'You’re making soup. Say that you chop the mushrooms.',phrase:'Pico los champiñones para la sopa.',meaning:'I chop the mushrooms for the soup.'}
  ],
  checks:[
   {prompt:'Primero _____ la tabla del cajón. (I get it out.)',answer:'saco',options:['corto','pico','pelo','saco'],note:'Saco means I take out. / Saco indica que la tabla sale del cajón.'},
   {prompt:'_____ la zanahoria con el pelador. (I peel it.)',answer:'Pelo',options:['Pelo','Saco','Pico','Agrego'],note:'Pelar removes the outer layer. / Pelar es quitar la cáscara o la piel.'},
   {prompt:'_____ la manzana en rodajas. (I cut it into slices.)',answer:'Corto',options:['Pelo','Corto','Saco','Agrego'],note:'Cortar en rodajas means to slice. / En rodajas indica la forma de los cortes.'},
   {prompt:'_____ los champiñones. (I chop them into small bits.)',answer:'Pico',options:['Agrego','Saco','Pico','Pelo'],note:'Picar is to chop into small pieces. / Picar es cortar en pedacitos.'}
  ]
 },
{
  "id": "time-context",
  "title": "Tiempo · hora · vez",
  "explanation": "Choose by meaning. |Tiempo| is available time or duration; |hora| gives a clock time or scheduled moment; |vez| counts an occurrence. |Es hora de| introduces an action whose time has arrived. Shared Spanish; no country-exclusive claim.",
  "examples": [
    [
      "Tengo tiempo mañana.",
      "I have time tomorrow."
    ],
    [
      "¿A qué hora empieza la clase?",
      "What time does the class start?"
    ],
    [
      "Es hora de levantarse.",
      "It's time to get up."
    ],
    [
      "¿Cuántas veces llamaste?",
      "How many times did you call?"
    ]
  ],
  "situations": [
    {
      "scene": "Tienes tiempo libre mañana. Díselo a una amistad. / You have free time tomorrow. Tell a friend.",
      "phrase": "Tengo tiempo mañana.",
      "meaning": "I have time tomorrow."
    },
    {
      "scene": "Pregunta a qué hora empieza la clase. / Ask when class starts.",
      "phrase": "¿A qué hora empieza la clase?",
      "meaning": "What time does the class start?"
    },
    {
      "scene": "Sonó la alarma. Di que ya toca levantarse. / The alarm went off. Say it is time to get up.",
      "phrase": "Es hora de levantarse.",
      "meaning": "It's time to get up."
    },
    {
      "scene": "Pregunta cuántas llamadas hizo alguien en una ocasión. / Ask how often someone called on one occasion.",
      "phrase": "¿Cuántas veces llamaste?",
      "meaning": "How many times did you call?"
    }
  ],
  "checks": [
    {
      "prompt": "Tengo _____ mañana. (Free time.)",
      "answer": "tiempo",
      "options": [
        "tiempo",
        "hora",
        "veces"
      ],
      "note": "Available time / Tiempo disponible."
    },
    {
      "prompt": "¿A qué _____ empieza la clase?",
      "answer": "hora",
      "options": [
        "tiempo",
        "hora",
        "veces"
      ],
      "note": "Clock time / Hora del reloj."
    },
    {
      "prompt": "Es _____ de levantarse.",
      "answer": "hora",
      "options": [
        "tiempo",
        "hora",
        "veces"
      ],
      "note": "Time for an action / Momento de actuar."
    },
    {
      "prompt": "¿Cuántas _____ llamaste?",
      "answer": "veces",
      "options": [
        "tiempo",
        "hora",
        "veces"
      ],
      "note": "Count occurrences / Contar ocasiones."
    }
  ],
  "sources": [
    {
      "label": "RAE / ASALE · 1",
      "url": "https://temporalweb.asale.org/diccionario-estudiante/tiempo"
    },
    {
      "label": "RAE / ASALE · 2",
      "url": "https://temporalweb.asale.org/dpd/hora"
    },
    {
      "label": "RAE / ASALE · 3",
      "url": "https://temporalweb.asale.org/dpd/vez"
    }
  ]
},
{
  "id": "who-prepositions",
  "title": "¿De quién? · ¿Con quién? · ¿Para quién? · ¿Por quién?",
  "explanation": "Use |de quién| for possession or source, |con quién| for company, |para quién| for the intended recipient, and |por quién| for a cause or passive agent. English “for whom” can be ambiguous. Ask for context instead of guessing. Interrogative |quién| and |quiénes| take an accent.",
  "examples": [
    [
      "¿De quién son estas llaves?",
      "Whose keys are these?"
    ],
    [
      "¿Con quién vas a almorzar?",
      "Who are you having lunch with?"
    ],
    [
      "¿Para quién es este mensaje?",
      "Who is this message for?"
    ],
    [
      "¿Por quién fue escrito?",
      "Who was it written by?"
    ]
  ],
  "situations": [
    {
      "scene": "Averigua de quién son unas llaves. / Find the owner of some keys.",
      "phrase": "¿De quién son estas llaves?",
      "meaning": "Whose keys are these?"
    },
    {
      "scene": "Pregunta quién acompañará a tu amistad al almuerzo. / Ask who will accompany your friend at lunch.",
      "phrase": "¿Con quién vas a almorzar?",
      "meaning": "Who are you having lunch with?"
    },
    {
      "scene": "Pregunta quién debe recibir un mensaje. / Ask who should receive a message.",
      "phrase": "¿Para quién es este mensaje?",
      "meaning": "Who is this message for?"
    },
    {
      "scene": "Pregunta por el autor de un texto (usa la pasiva). / Ask who wrote a text (use a passive question).",
      "phrase": "¿Por quién fue escrito?",
      "meaning": "Who was it written by?"
    }
  ],
  "checks": [
    {
      "prompt": "¿_____ son estas llaves?",
      "answer": "De quién",
      "options": [
        "De quién",
        "Con quién",
        "Para quién",
        "Por quién"
      ],
      "note": "Possession / Posesión."
    },
    {
      "prompt": "¿_____ vas a almorzar?",
      "answer": "Con quién",
      "options": [
        "De quién",
        "Con quién",
        "Para quién",
        "Por quién"
      ],
      "note": "Company / Compañía."
    },
    {
      "prompt": "¿_____ es este mensaje?",
      "answer": "Para quién",
      "options": [
        "De quién",
        "Con quién",
        "Para quién",
        "Por quién"
      ],
      "note": "Intended recipient / Destinatario."
    },
    {
      "prompt": "¿_____ fue escrito?",
      "answer": "Por quién",
      "options": [
        "De quién",
        "Con quién",
        "Para quién",
        "Por quién"
      ],
      "note": "Passive agent / Agente de la pasiva."
    }
  ],
  "sources": [
    {
      "label": "RAE / ASALE · 1",
      "url": "https://temporalweb.asale.org/dpd/qui%C3%A9n"
    },
    {
      "label": "RAE / ASALE · 2",
      "url": "https://temporalweb.asale.org/diccionario-estudiante/por"
    },
    {
      "label": "RAE / ASALE · 3",
      "url": "https://temporalweb.asale.org/diccionario-estudiante/para"
    }
  ]
},
{
  "id": "ir-irse",
  "title": "Ir · irse: destino y salida",
  "explanation": "|Ir| focuses on movement; |irse| often emphasizes starting to leave. A destination is also possible with |irse|. Compare |voy, vas, va, vamos, van| with |me voy, te vas, se va, nos vamos, se van|. Past: |fui, fuiste, fue, fuimos, fueron| and |me fui, te fuiste, se fue, nos fuimos, se fueron|. These forms support Ecuador-first practice; other address systems exist.",
  "examples": [
    [
      "Voy a la biblioteca.",
      "I'm going to the library."
    ],
    [
      "Ya me voy de la biblioteca.",
      "I'm leaving the library now."
    ],
    [
      "Nos vamos a Quito.",
      "We're leaving for Quito."
    ],
    [
      "Se fueron ayer.",
      "They left yesterday."
    ]
  ],
  "situations": [
    {
      "scene": "Dile a una amistad adónde vas. / Tell a friend where you are going.",
      "phrase": "Voy a la biblioteca.",
      "meaning": "I'm going to the library."
    },
    {
      "scene": "Estás a punto de salir de la biblioteca. Avísale a alguien. / You are about to leave the library. Tell someone.",
      "phrase": "Ya me voy de la biblioteca.",
      "meaning": "I'm leaving the library now."
    },
    {
      "scene": "Tú y una amistad salen hacia Quito. / You and a friend are departing for Quito.",
      "phrase": "Nos vamos a Quito.",
      "meaning": "We're leaving for Quito."
    },
    {
      "scene": "Explica que unas personas se fueron ayer. / Explain that some people departed yesterday.",
      "phrase": "Se fueron ayer.",
      "meaning": "They left yesterday."
    }
  ],
  "checks": [
    {
      "prompt": "_____ a la biblioteca. (Going.)",
      "answer": "Voy",
      "options": [
        "Voy",
        "Me voy",
        "Nos vamos",
        "Se fueron"
      ],
      "note": "Destination / Destino."
    },
    {
      "prompt": "_____ de la biblioteca ahora.",
      "answer": "Me voy",
      "options": [
        "Voy",
        "Me voy",
        "Nos vamos",
        "Se fueron"
      ],
      "note": "Departure / Salida."
    },
    {
      "prompt": "_____ a Quito. (Departing together.)",
      "answer": "Nos vamos",
      "options": [
        "Voy",
        "Me voy",
        "Nos vamos",
        "Se fueron"
      ],
      "note": "Irse can name a destination / Irse admite destino."
    },
    {
      "prompt": "_____ ayer. (They left.)",
      "answer": "Se fueron",
      "options": [
        "Voy",
        "Me voy",
        "Nos vamos",
        "Se fueron"
      ],
      "note": "Past departure / Salida pasada."
    }
  ],
  "sources": [
    {
      "label": "RAE / ASALE · 1",
      "url": "https://temporalweb.asale.org/diccionario-estudiante/ir"
    }
  ]
},
{
  "id": "future-when",
  "title": "Cuando… · antes y después",
  "explanation": "When an event has yet to occur, the temporal clause with |cuando| normally uses the subjunctive: |cuando termine|. A completed event can use the indicative: |cuando terminó|. Compare the intended time, not just the English verb.",
  "examples": [
    [
      "Cuando termine la reunión, te llamaré.",
      "When the meeting ends, I'll call you."
    ],
    [
      "Cuando terminó la reunión, te llamé.",
      "When the meeting ended, I called you."
    ],
    [
      "Cuando llegues, avísame.",
      "Let me know when you arrive."
    ]
  ],
  "situations": [
    {
      "scene": "Promete llamar cuando termine una reunión. / Promise to call when a meeting ends.",
      "phrase": "Cuando termine la reunión, te llamaré.",
      "meaning": "When the meeting ends, I'll call you."
    },
    {
      "scene": "Describe una llamada que hiciste tras una reunión ayer. / Describe a call you made after a meeting yesterday.",
      "phrase": "Cuando terminó la reunión, te llamé.",
      "meaning": "When the meeting ended, I called you."
    },
    {
      "scene": "Pide un mensaje cuando llegue una amistad. / Ask for a message after a friend's future arrival.",
      "phrase": "Cuando llegues, avísame.",
      "meaning": "Let me know when you arrive."
    }
  ],
  "checks": [
    {
      "prompt": "Cuando _____ la reunión, te llamaré.",
      "answer": "termine",
      "options": [
        "termine",
        "terminó",
        "llegues"
      ],
      "note": "Future temporal clause / Subordinada temporal futura."
    },
    {
      "prompt": "Cuando _____ la reunión, te llamé.",
      "answer": "terminó",
      "options": [
        "termine",
        "terminó",
        "llegues"
      ],
      "note": "Completed past / Pasado terminado."
    },
    {
      "prompt": "Cuando _____, avísame.",
      "answer": "llegues",
      "options": [
        "termine",
        "terminó",
        "llegues"
      ],
      "note": "Future arrival / Llegada futura."
    }
  ],
  "sources": [
    {
      "label": "RAE / ASALE · 1",
      "url": "https://apps2.rae.es/BRAE_DB_PDF/TOMO_LXII/CCXXVI/Eberenz_289_385.pdf"
    }
  ]
}
];
const english=[
{
  "id": "cold-plans",
  "title": "Brr! · It is cold and we change our plans",
  "explanation": "Practica durante 5–10 minutos con una amistad. |Brr!| expresa sensación de frío; |burr| es otra palabra. Usa |I am cold| para lo que sientes y |It is cold| para el tiempo. En Ecuador, Perú y el suroeste de Colombia, ASALE documenta achachay para expresar frío. Da tu propia respuesta, escucha un modelo y cambia el plan según la situación. En |Let’s go there|, une las palabras con naturalidad.",
  "examples": [
    [
      "Brr! It's getting cold. Shall we go into a café?",
      "¡Achachay! Está haciendo frío. ¿Entramos a una cafetería?"
    ],
    [
      "Yes, but I'd prefer one nearby.",
      "Sí, pero prefiero una que esté cerca."
    ],
    [
      "There's one two blocks away.",
      "Hay una a dos cuadras."
    ],
    [
      "Perfect. Let's go there and then carry on walking.",
      "Perfecto. Vamos allá y después seguimos caminando."
    ]
  ],
  "situations": [
    {
      "scene": "Tu amigo tiene frío. Propón un lugar y explica por qué. Pista: Podemos ir a… porque… Si resulta fácil, ofrece dos opciones. / Your friend feels cold. Suggest a place and explain why. Offer two options if you can.",
      "phrase": "We can go to a café because it's cold.",
      "meaning": "Podemos ir a una cafetería porque hace frío."
    },
    {
      "scene": "La cafetería está cerrada. Sugiere otro lugar y explica tu elección. Pista: Prefiero… porque… / The café is closed. Suggest somewhere else and explain your choice.",
      "phrase": "We can go to another café because this one is closed.",
      "meaning": "Podemos ir a otra cafetería porque esta está cerrada."
    },
    {
      "scene": "Tu amigo solo tiene veinte minutos. Adapta el plan. Si puedes, añade una condición con si. / Your friend only has twenty minutes. Adapt the plan. Add a condition with si if you can.",
      "phrase": "If we only have twenty minutes, we can go to a nearby café.",
      "meaning": "Si solo tenemos veinte minutos, podemos ir a una cafetería cercana."
    },
    {
      "scene": "Ya salió el sol. Decide si siguen dentro o vuelven a caminar. Da una razón. / The sun has come out. Decide whether to stay inside or walk again. Give a reason.",
      "phrase": "I'd rather carry on walking because the sun has come out.",
      "meaning": "Prefiero seguir caminando porque ya salió el sol."
    }
  ],
  "sources": [
    {
      "label": "ASALE · ¡achachay!",
      "url": "https://www.asale.org/damer/%C2%A1achachay%21"
    },
    {
      "label": "Cambridge · brrr",
      "url": "https://dictionary.cambridge.org/dictionary/english/brrr"
    }
  ]
},
 {id:'only-patterns',title:'Only · only if · just for · only with',
  explanation:'La palabra |only| limita una cantidad o una acción. |Only if| introduce una condición, |just for| indica el motivo y |only with| indica lo que hace falta. Fíjate en el orden de las palabras. Por ejemplo, |only with patience can we improve.| En español, estas expresiones suelen corresponder a solo, solo si, solo por y solo con. Traduce el sentido completo.',
  examples:[['I only need a few minutes.','Solo necesito unos minutos.'],['I will join you only if it stops raining.','Te acompaño solo si deja de llover.'],['I came just for the music.','Vine solo por la música.'],['Only with patience can we improve.','Solo con paciencia podemos mejorar.']],
  situations:[{scene:'Solo necesitas unos minutos. Díselo a tu amigo en inglés.',phrase:'I only need a few minutes.',meaning:'Solo necesito unos minutos.'},{scene:'Está lloviendo. Dile a tu amiga que irás con ella únicamente si deja de llover.',phrase:'I will join you only if it stops raining.',meaning:'Te acompaño solo si deja de llover.'},{scene:'Fuiste al festival únicamente por la música. Explícalo en inglés.',phrase:'I came just for the music.',meaning:'Vine solo por la música.'},{scene:'Explica en inglés que la paciencia es necesaria para mejorar.',phrase:'Only with patience can we improve.',meaning:'Solo con paciencia podemos mejorar.'}],
  checks:[
   {prompt:'I _____ need a few minutes.',answer:'only',options:['only','only if','just for','only with'],note:'Only limits how much time is needed. / Only limita el tiempo.'},
   {prompt:'I will join you _____ it stops raining.',answer:'only if',options:['only','only if','just for','only with'],note:'Only if gives a condition. / Only if expresa una condición.'},
   {prompt:'I came _____ the music.',answer:'just for',options:['only','only if','just for','only with'],note:'Just for identifies the reason. / Just for indica el motivo.'},
   {prompt:'_____ patience can we improve.',answer:'only with',options:['only','only if','just for','only with'],note:'Only with introduces what is necessary. / Only with indica lo necesario.'}
  ]},
 {id:'already-still',title:'Already · still · not yet',
  explanation:'Piensa en la situación: algo ya terminó, continúa o todavía no ha ocurrido. |Already| indica que algo ya pasó. |Still| indica que continúa. |Not yet| significa todavía no. Aprende las expresiones completas.',
  examples:[["I've already eaten.",'Ya he comido.'],["I'm still eating.",'Todavía estoy comiendo.'],["I haven't eaten yet.",'Todavía no he comido.']],
  situations:[{scene:'Te ofrecen comida, pero ya comiste. Explica por qué no necesitas comer.',phrase:"I've already eaten.",meaning:'Ya he comido.'},{scene:'Tu amistad quiere salir, pero sigues comiendo. Explica qué pasa.',phrase:"I'm still eating.",meaning:'Todavía estoy comiendo.'},{scene:'Te preguntan si ya comiste. Todavía no lo has hecho.',phrase:"I haven't eaten yet.",meaning:'Todavía no he comido.'}]},
 {id:'purpose',title:'For · to: destinatario y propósito',
  explanation:'Para indicar quién recibe algo, usa |for.| Por ejemplo, |this is for Ana.| Para expresar un propósito con una acción, usa |to| y el verbo. Por ejemplo, |to learn.| No traduzcas cada por o para con la misma palabra. Fíjate en lo que quieres comunicar.',
  examples:[['This coffee is for Ana.','Este café es para Ana.'],['I study to learn English.','Estudio para aprender inglés.'],['Thank you for your help.','Gracias por tu ayuda.']],
  situations:[{scene:'Compraste un café para Ana. Indica quién lo recibirá.',phrase:'This coffee is for Ana.',meaning:'Este café es para Ana.'},{scene:'Explica tu propósito al estudiar: aprender inglés.',phrase:'I study to learn English.',meaning:'Estudio para aprender inglés.'},{scene:'Una amistad te ayudó. Dale las gracias por su ayuda.',phrase:'Thank you for your help.',meaning:'Gracias por tu ayuda.'}]},
 {id:'future',title:'Planes: going to · will',
  explanation:'Para comunicar un plan, practica |I am going to| y un verbo. |Will| también sirve para hablar del futuro, por ejemplo al tomar una decisión en ese momento. Estas formas tienen más usos. Practica el contexto además de la estructura.',
  examples:[["I'm going to eat.",'Voy a comer.'],["I'm going to drink some water.",'Voy a beber agua.'],["I'll have tea, please.",'Tomaré té, por favor.']],
  situations:[{scene:'Ya tienes un plan para comer pronto. Cuenta qué vas a hacer.',phrase:"I'm going to eat.",meaning:'Voy a comer.'},{scene:'Tienes tu botella lista. Di que vas a beber agua.',phrase:"I'm going to drink some water.",meaning:'Voy a beber agua.'},{scene:'Te ofrecen café o té. Decides pedir té en ese momento.',phrase:"I'll have tea, please.",meaning:'Tomaré té, por favor.'}]},
{
  "id": "time-context",
  "title": "Time · hour · times",
  "explanation": "En inglés, |time| puede expresar duración, una hora del reloj o una ocasión. |Hour| es una unidad de sesenta minutos; |times| cuenta repeticiones. Pregunta |What time…?| por la hora. No traduzcas cada palabra por separado.",
  "examples": [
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
    ]
  ],
  "situations": [
    {
      "scene": "Tienes tiempo libre mañana. Díselo a una amistad. / You have free time tomorrow. Tell a friend.",
      "phrase": "I have time tomorrow.",
      "meaning": "Tengo tiempo mañana."
    },
    {
      "scene": "Pregunta a qué hora empieza la clase. / Ask when class starts.",
      "phrase": "What time does the class start?",
      "meaning": "¿A qué hora empieza la clase?"
    },
    {
      "scene": "Sonó la alarma. Di que ya toca levantarse. / The alarm went off. Say it is time to get up.",
      "phrase": "It's time to get up.",
      "meaning": "Es hora de levantarse."
    },
    {
      "scene": "Pregunta cuántas llamadas hizo alguien en una ocasión. / Ask how often someone called on one occasion.",
      "phrase": "How many times did you call?",
      "meaning": "¿Cuántas veces llamaste?"
    }
  ],
  "checks": [
    {
      "prompt": "I have _____ tomorrow.",
      "answer": "time",
      "options": [
        "time",
        "hour",
        "times",
        "What time"
      ],
      "note": "Available time / Tiempo disponible."
    },
    {
      "prompt": "_____ does the class start?",
      "answer": "What time",
      "options": [
        "time",
        "hour",
        "times",
        "What time"
      ],
      "note": "Clock time / Hora del reloj."
    },
    {
      "prompt": "It's _____ to get up.",
      "answer": "time",
      "options": [
        "time",
        "hour",
        "times",
        "What time"
      ],
      "note": "Time for an action / Momento de actuar."
    },
    {
      "prompt": "How many _____ did you call?",
      "answer": "times",
      "options": [
        "time",
        "hour",
        "times",
        "What time"
      ],
      "note": "Count occurrences / Contar ocasiones."
    }
  ],
  "sources": [
    {
      "label": "RAE / ASALE · 1",
      "url": "https://temporalweb.asale.org/diccionario-estudiante/tiempo"
    },
    {
      "label": "RAE / ASALE · 2",
      "url": "https://temporalweb.asale.org/dpd/hora"
    },
    {
      "label": "RAE / ASALE · 3",
      "url": "https://temporalweb.asale.org/dpd/vez"
    }
  ]
},
{
  "id": "who-prepositions",
  "title": "Whose · who with · who for · who by",
  "explanation": "|Whose| pregunta por posesión; en conversación son naturales preguntas como |Who are you having lunch with?|; |With whom…?| tiene un registro más formal. |Who is this for?| pregunta por destinatario. |Who wrote it?| es una alternativa activa a una pregunta pasiva por el autor.",
  "examples": [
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
      "Who was it written by?",
      "¿Por quién fue escrito?"
    ]
  ],
  "situations": [
    {
      "scene": "Averigua de quién son unas llaves. / Find the owner of some keys.",
      "phrase": "Whose keys are these?",
      "meaning": "¿De quién son estas llaves?"
    },
    {
      "scene": "Pregunta quién acompañará a tu amistad al almuerzo. / Ask who will accompany your friend at lunch.",
      "phrase": "Who are you having lunch with?",
      "meaning": "¿Con quién vas a almorzar?"
    },
    {
      "scene": "Pregunta quién debe recibir un mensaje. / Ask who should receive a message.",
      "phrase": "Who is this message for?",
      "meaning": "¿Para quién es este mensaje?"
    },
    {
      "scene": "Pregunta por el autor de un texto (usa la pasiva). / Ask who wrote a text (use a passive question).",
      "phrase": "Who was it written by?",
      "meaning": "¿Por quién fue escrito?"
    }
  ],
  "checks": [
    {
      "prompt": "_____ keys are these?",
      "answer": "Whose",
      "options": [
        "Whose",
        "with",
        "for",
        "by"
      ],
      "note": "Possession / Posesión."
    },
    {
      "prompt": "Who are you having lunch _____?",
      "answer": "with",
      "options": [
        "Whose",
        "with",
        "for",
        "by"
      ],
      "note": "Company / Compañía."
    },
    {
      "prompt": "Who is this message _____? (Intended recipient.)",
      "answer": "for",
      "options": [
        "Whose",
        "with",
        "for",
        "by"
      ],
      "note": "Intended recipient / Destinatario."
    },
    {
      "prompt": "Who was it written _____?",
      "answer": "by",
      "options": [
        "Whose",
        "with",
        "for",
        "by"
      ],
      "note": "Passive agent / Agente de la pasiva."
    }
  ],
  "sources": [
    {
      "label": "RAE / ASALE · 1",
      "url": "https://temporalweb.asale.org/dpd/qui%C3%A9n"
    },
    {
      "label": "RAE / ASALE · 2",
      "url": "https://temporalweb.asale.org/diccionario-estudiante/por"
    },
    {
      "label": "RAE / ASALE · 3",
      "url": "https://temporalweb.asale.org/diccionario-estudiante/para"
    }
  ]
},
{
  "id": "ir-irse",
  "title": "Go · leave · head to",
  "explanation": "|Go| expresa movimiento; |leave| destaca la salida. |Head to| indica hacia dónde vas; se usa también |leave for| al salir hacia un destino. |Left| es el pasado de leave. Distingue |go to| de |leave for| según el contexto.",
  "examples": [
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
  ],
  "situations": [
    {
      "scene": "Dile a una amistad adónde vas. / Tell a friend where you are going.",
      "phrase": "I'm going to the library.",
      "meaning": "Voy a la biblioteca."
    },
    {
      "scene": "Estás a punto de salir de la biblioteca. Avísale a alguien. / You are about to leave the library. Tell someone.",
      "phrase": "I'm leaving the library now.",
      "meaning": "Ya me voy de la biblioteca."
    },
    {
      "scene": "Tú y una amistad salen hacia Quito. / You and a friend are departing for Quito.",
      "phrase": "We're leaving for Quito.",
      "meaning": "Nos vamos a Quito."
    },
    {
      "scene": "Explica que unas personas se fueron ayer. / Explain that some people departed yesterday.",
      "phrase": "They left yesterday.",
      "meaning": "Se fueron ayer."
    }
  ],
  "checks": [
    {
      "prompt": "I'm _____ to the library. (Going.)",
      "answer": "going",
      "options": [
        "going",
        "leaving",
        "leaving for",
        "left"
      ],
      "note": "Destination / Destino."
    },
    {
      "prompt": "I'm _____ the library now.",
      "answer": "leaving",
      "options": [
        "going",
        "leaving",
        "leaving for",
        "left"
      ],
      "note": "Departure / Salida."
    },
    {
      "prompt": "We're _____ Quito. (Departing.)",
      "answer": "leaving for",
      "options": [
        "going",
        "leaving",
        "leaving for",
        "left"
      ],
      "note": "Irse can name a destination / Irse admite destino."
    },
    {
      "prompt": "They _____ yesterday.",
      "answer": "left",
      "options": [
        "going",
        "leaving",
        "leaving for",
        "left"
      ],
      "note": "Past departure / Salida pasada."
    }
  ],
  "sources": [
    {
      "label": "RAE / ASALE · 1",
      "url": "https://temporalweb.asale.org/diccionario-estudiante/ir"
    }
  ]
},
{
  "id": "future-when",
  "title": "When… · past and future",
  "explanation": "En inglés, una subordinada temporal futura con |when| normalmente usa presente: |when the meeting ends|, aunque la oración principal lleve |will|. Para un hecho pasado, usa el pasado correspondiente.",
  "examples": [
    [
      "When the meeting ends, I'll call you.",
      "Cuando termine la reunión, te llamaré."
    ],
    [
      "When the meeting ended, I called you.",
      "Cuando terminó la reunión, te llamé."
    ],
    [
      "Let me know when you arrive.",
      "Cuando llegues, avísame."
    ]
  ],
  "situations": [
    {
      "scene": "Promete llamar cuando termine una reunión. / Promise to call when a meeting ends.",
      "phrase": "When the meeting ends, I'll call you.",
      "meaning": "Cuando termine la reunión, te llamaré."
    },
    {
      "scene": "Describe una llamada que hiciste tras una reunión ayer. / Describe a call you made after a meeting yesterday.",
      "phrase": "When the meeting ended, I called you.",
      "meaning": "Cuando terminó la reunión, te llamé."
    },
    {
      "scene": "Pide un mensaje cuando llegue una amistad. / Ask for a message after a friend's future arrival.",
      "phrase": "Let me know when you arrive.",
      "meaning": "Cuando llegues, avísame."
    }
  ],
  "checks": [
    {
      "prompt": "When the meeting _____, I'll call you.",
      "answer": "ends",
      "options": [
        "ends",
        "ended",
        "arrive"
      ],
      "note": "Future temporal clause / Subordinada temporal futura."
    },
    {
      "prompt": "When the meeting _____, I called you.",
      "answer": "ended",
      "options": [
        "ends",
        "ended",
        "arrive"
      ],
      "note": "Completed past / Pasado terminado."
    },
    {
      "prompt": "Let me know when you _____.",
      "answer": "arrive",
      "options": [
        "ends",
        "ended",
        "arrive"
      ],
      "note": "Future arrival / Llegada futura."
    }
  ],
  "sources": [
    {
      "label": "RAE / ASALE · 1",
      "url": "https://apps2.rae.es/BRAE_DB_PDF/TOMO_LXII/CCXXVI/Eberenz_289_385.pdf"
    }
  ]
}
];
const catalog={'es-EC':spanish,'en-US':english,'en-GB':english};
// Text between pairs of | characters is in the language being studied.
function explanationPassages(text,locale,englishLocale){
 const support=locale==='es-EC'?englishLocale:'es-EC';
 return text.split('|').map((text,index)=>({text,lang:index%2?locale:support}));
}
let locale='es-EC',selected={},situation=0,recall=false;
function leave(){const host=document.getElementById('quick-lessons');if(host){root.cancelDictionaryPractice(host);root.stopSpeechPlayback();}}
function setLearningLanguage(next){
 const host=document.getElementById('quick-lessons');if(!host)return;
 next=catalog[next]?next:'es-EC';
 if(host.dataset.learningLanguage===next)return;
 leave();locale=next;situation=0;recall=false;host.dataset.learningLanguage=next;render();
 if(!host.dataset.bound){host.dataset.bound='true';host.addEventListener('toggle',()=>{if(!host.open)leave();});}
}
function render(){
 const host=document.getElementById('quick-lessons'),content=document.getElementById('quick-lessons-content');if(!host||!content)return;
 const items=catalog[locale],item=items.find(i=>i.id===selected[locale])||items[0],cue=item.situations[situation],esc=root.escapeHtml;
 selected[locale]=item.id;
 const support=locale==='es-EC'?'en':'es-EC';
 const explanation=()=>explanationPassages(item.explanation,locale,typeof englishVariant!=='undefined'&&englishVariant==='uk'?'en-GB':'en-US');
 content.innerHTML=`<label>Choose a short lesson<select id="quick-lesson-select">${items.map(i=>`<option value="${i.id}" ${i.id===item.id?'selected':''} data-ui-content>${esc(i.title)}</option>`).join('')}</select></label>
 <p id="quick-explanation" lang="${support}" data-ui-content>${explanation().map(({text,lang},index)=>index%2?`<span lang="${lang}">${esc(text)}</span>`:esc(text)).join('')}</p>
 <button type="button" id="quick-explanation-hear" class="secondary-button">🔊 Hear explanation</button>
 <div class="quick-lesson-examples">${item.examples.map(([phrase,meaning])=>`<div><strong lang="${locale}" data-ui-content>${esc(phrase)}</strong><p lang="${support}" data-ui-content>${esc(meaning)}</p><button type="button" class="secondary-button" data-quick-hear="${esc(phrase)}">🔊 Hear example</button></div>`).join('')}</div>
 <h3>Use it in a situation</h3><p lang="${support}" data-ui-content>${esc(cue.scene)}</p>
 <button type="button" id="quick-recall" class="secondary-button" aria-pressed="${recall}">${recall?'Show me the phrase':'Try without reading'}</button>
 <div id="quick-lesson-model" ${recall?'hidden':''}><article class="expression-card" data-practice-text="${esc(cue.phrase)}" data-practice-lang="${locale}"><p lang="${locale}" data-ui-content><strong>${esc(cue.phrase)}</strong></p><p lang="${support}" data-ui-content>${esc(cue.meaning)}</p></article></div>
 ${item.checks?(()=>{const check=item.checks[situation%item.checks.length];return `<section class="quick-grammar-check" aria-labelledby="quick-grammar-check-title"><h3 id="quick-grammar-check-title">Fill in the blank / Completa la frase</h3><p id="quick-grammar-prompt" lang="${locale}" data-ui-content>${esc(check.prompt)}</p><div id="quick-grammar-choices" role="group" aria-label="Choose the missing expression / Elige la expresión que falta">${check.options.map(choice=>`<button type="button" class="quick-grammar-choice" data-quick-answer="${esc(choice)}" aria-pressed="false" lang="${locale}">${esc(choice)}</button>`).join('')}</div><p id="quick-grammar-feedback" role="status" aria-live="polite"></p></section>`;})():''}
 <p>Different replies can work. Speaking feedback below compares recognized words with this model; it does not judge whether another reply communicates your meaning.</p>
 <button type="button" id="quick-next" class="primary-button">Try another situation →</button>
 <p>Original Habla lesson · device voices</p>
 ${item.sources?`<p>${item.sources.map(source=>`<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.label)}</a>`).join(' · ')}</p>`:''}
 ${item.inspiration?`<p>Inspired by ${esc(item.inspiration)}.</p>`:''}`;
 content.querySelector('#quick-lesson-select').addEventListener('change',event=>{leave();selected[locale]=event.target.value;situation=0;recall=false;render();});
 content.querySelector('#quick-explanation-hear').addEventListener('click',event=>{root.cancelDictionaryPractice();root.say(explanation(),undefined,event.currentTarget);});
 content.querySelectorAll('[data-quick-hear]').forEach(button=>button.addEventListener('click',()=>{root.cancelDictionaryPractice();root.say(button.dataset.quickHear,locale,button);}));
 content.querySelector('#quick-recall').addEventListener('click',()=>{
  leave();recall=!recall;
  content.querySelector('#quick-lesson-model').hidden=recall;
  content.querySelector('.quick-lesson-examples').hidden=recall;
  const button=content.querySelector('#quick-recall');button.setAttribute('aria-pressed',String(recall));button.textContent=recall?'Show me the phrase':'Try without reading';
 });
 if(item.checks){
  const check=item.checks[situation%item.checks.length],feedback=content.querySelector('#quick-grammar-feedback');
  content.querySelectorAll('[data-quick-answer]').forEach(button=>button.addEventListener('click',()=>{
   const correct=button.dataset.quickAnswer===check.answer;
   content.querySelectorAll('[data-quick-answer]').forEach(choice=>{choice.setAttribute('aria-pressed',String(choice===button));choice.classList.toggle('is-correct',correct&&choice===button);choice.classList.toggle('is-incorrect',!correct&&choice===button);});
   feedback.dataset.correct=String(correct);
   feedback.textContent=correct?'✓ Correct / ¡Correcto! '+check.note:'Try again / Inténtalo de nuevo. Revisa el significado de cada expresión.';
  }));
 }
 content.querySelector('#quick-next').addEventListener('click',()=>{leave();situation=(situation+1)%item.situations.length;render();});
 root.bindDictionaryPractice(host);content.querySelector('.dictionary-practice').open=true;
 content.querySelector('.quick-lesson-examples').hidden=recall;
}
const api={catalog,setLearningLanguage,leave,isProtected:()=>Boolean(document.getElementById('quick-lessons')?.open&&document.getElementById('quick-lessons')?.closest('.view')?.classList.contains('active'))};
if(typeof module==='object'&&module.exports)module.exports=api;else root.HablaQuickLessons=api;
})(typeof window==='object'?window:globalThis);
