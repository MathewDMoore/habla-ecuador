const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const playwright = require(process.env.HABLA_PLAYWRIGHT_MODULE || 'playwright');

const root = path.resolve(__dirname, '..');
const origin = 'https://mathewdmoore.github.io';
const base = origin + '/habla-ecuador/';
const sourceSentence = 'Me puse el llucho para salir';
const hat = 'I put on the wool hat with earflaps before going out.';
const hatUS = 'Before heading out, I put on the wool hat with earflaps.';
const hatUK = 'Before I went out, I put on the woollen hat with earflaps.';

async function run(browser, width, native) {
  const context = await browser.newContext({
    viewport: {width, height: 844}, isMobile: true, hasTouch: true, serviceWorkers: 'block'
  });
  const page = await context.newPage();
  const errors = [], providerCalls = [];
  page.on('pageerror', error => errors.push(error.message));
  await context.addInitScript(() => {
    if (window === window.top) localStorage.setItem('habla-tutorial-seen-v2', '1');
  });
  if (native) {
    await context.addInitScript(() => {
      window.webkit = {messageHandlers: {hablaSpeech: {postMessage() {}}}};
    });
    await context.addInitScript({path: path.join(root, 'ios/HablaEcuador/NativeSpeech.js')});
  }
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'api.mymemory.translated.net') {
      const source = url.searchParams.get('q');
      providerCalls.push(source);
      const translations = {
        'El ascensor está al final del pasillo.': [
          'The elevator is at the end of the hallway.',
          'You’ll find the elevator at the end of the hallway.'
        ],
        'The elevator is at the end of the hallway.': [
          'El ascensor está al final del pasillo.',
          'Encontrarás el ascensor al final del pasillo.'
        ],
        'sentón': ['The provider has no verified meaning.']
      };
      const [primary, alternative] = translations[source] || ['Unrelated test response.'];
      return route.fulfill({json: {responseData: {translatedText: primary}, matches: alternative ? [
        {segment: source, translation: alternative, match: 1},
        {segment: source, translation: primary.toUpperCase() + '!', match: 1},
        {segment: source.replace('está', 'esta'), translation: 'Wrong source variant.', match: 1}
      ].slice(0, source.includes('está') ? 3 : 2) : []}});
    }
    if (url.origin !== origin || !url.href.startsWith(base)) return route.abort();
    const file = path.resolve(root, decodeURIComponent(url.pathname.slice('/habla-ecuador/'.length)));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return route.abort();
    return route.fulfill({path: file});
  });

  try {
    await page.goto(base + (native ? 'translator.html' : 'index.html?start=translate'));
    if (native) await page.locator('#native-translation-workspace').waitFor();
    const input = page.locator('#translator-input');
    const draft = page.locator('#natural-result');
    const panel = page.locator('#inline-translation-alternatives');
    const summary = panel.locator(':scope > summary');
    const cards = panel.locator('.full-reader-alternative-card');
    const card = text => cards.filter({has: page.getByText(text, {exact: true})});
    const translate = async (source, target, text, expected) => {
      await input.fill('');
      await page.locator('#source-language-select').selectOption(source);
      await page.locator('#target-language-select').selectOption(target);
      await input.fill(text);
      await page.waitForFunction(({text, expected}) =>
        document.querySelector('#translator-input').value === text &&
        document.querySelector('#natural-result').textContent === expected &&
        document.querySelector('#natural-result').isContentEditable,
      {text, expected});
      assert.equal(await input.inputValue(), text);
      await summary.waitFor({state: 'visible'});
      assert.equal(await panel.evaluate(el => el.previousElementSibling?.id === 'natural-result' &&
        !el.closest('.native-translation-tools')), true, 'alternatives immediately follow the draft');
      const bounds = await summary.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width + 1, 'summary fits viewport');
      if (await panel.getAttribute('open') === null) await summary.tap();
    };

    await translate('es-EC', 'en-US', sourceSentence, hat);
    await card(hatUS).waitFor();
    const contrast = card('naked / without clothes');
    await contrast.waitFor();
    assert.match(await contrast.textContent(), /Ecuador: a person without clothes/);
    assert.equal(await contrast.getByRole('button', {name: 'Use this / Usar esta'}).count(), 0);
    assert.match(await card(hatUS).textContent(), /Bolivia/);
    assert.ok(await card(hatUS).getByRole('link', {name: 'Source / Fuente'}).isVisible());

    await translate('es-BO', 'en-GB', sourceSentence, hat);
    await card(hatUK).waitFor();
    assert.equal(await card(hatUK).locator('summary').getAttribute('lang'), 'en-GB');
    assert.equal(await contrast.count(), 0);
    assert.equal(await card(hatUS).count(), 0);
    await page.locator('#swap-button').tap();
    assert.equal(await input.inputValue(), hat);
    assert.equal(await draft.textContent(), sourceSentence);
    await card('Antes de salir, me puse el gorro de lana con orejeras.').waitFor();
    await page.locator('#swap-button').tap();
    await card(hatUK).waitFor();

    await translate('es-EC', 'en-US', 'El ascensor está al final del pasillo.', 'The elevator is at the end of the hallway.');
    await card('You’ll find the elevator at the end of the hallway.').waitFor();
    await card('The lift is at the end of the hallway.').waitFor();
    assert.equal(await cards.getByText('Wrong source variant.').count(), 0);
    assert.equal(await cards.count(), 2, 'punctuation and casing changes do not create an alternative');
    await translate('es-EC', 'en-GB', 'El ascensor está al final del pasillo.', 'The lift is at the end of the hallway.');
    await card('You’ll find the lift at the end of the hallway.').waitFor();
    assert.equal(providerCalls.filter(text => text.startsWith('El ascensor')).length, 1);
    await translate('en-US', 'es-EC', 'The elevator is at the end of the hallway.', 'El ascensor está al final del pasillo.');
    await card('Encontrarás el ascensor al final del pasillo.').waitFor();

    await translate('es-EC', 'en-US', 'sentón', 'The provider has no verified meaning.');
    assert.equal(await cards.count(), 0);
    assert.match(await panel.textContent(), /validate the pack under Offline translation/);
    const statusBeforeOffline = await page.evaluate(() => hablaAlternativeState());
    assert.equal(statusBeforeOffline.reason, 'pack');
    assert.equal(statusBeforeOffline.online, true);
    assert.equal(await draft.textContent(), 'The provider has no verified meaning.');

    const callsBeforeOffline = providerCalls.length;
    await context.setOffline(true);
    await summary.tap();
    await summary.tap();
    await panel.getByText(/Reconnect to validate the pack/).waitFor({state:'visible'});
    const offlineState = await page.evaluate(() => hablaAlternativeState());
    assert.equal(offlineState.reason, 'pack');
    assert.equal(offlineState.online, false);
    assert.equal(await page.evaluate(() => navigator.onLine), false);
    await page.evaluate(() => {
      Object.defineProperty(HablaOffline, 'ready', {configurable: true, value: true});
      HablaOffline.shouldUse = () => true;
      window.localCalls = [];
      HablaOffline.translate = async (_, way) => way === 'en-ec' ? 'El jardín necesita agua.' : 'The garden needs water.';
      HablaOffline.alternatives = async (text, way) => {
        window.localCalls.push([text, way]);
        return way === 'en-ec' ? ['Hay que regar el jardín.'] : ['The garden needs watering.'];
      };
    });
    await translate('es-EC', 'en-US', 'Gracias', 'Thank you.');
    await card('Thanks!').waitFor();
    assert.equal(await cards.getByText(/^(TY|TYSM)[.!]?$/i).count(), 0);
    await translate('en-GB', 'es-BO', 'Thank you.', 'Gracias.');
    await card('Muchas gracias.').waitFor();
    await translate('es-EC', 'en-US', 'El concierto estuvo bacán', 'The concert was awesome.');
    await card('The concert was fantastic.').waitFor();
    await translate('es-BO', 'en-GB', 'El concierto estuvo bacana', 'The concert was brilliant.');
    await card('The concert was great.').waitFor();
    await translate('es-BO', 'en-US', 'acostarse', 'to go to bed');
    await card('to lie down').waitFor();
    await translate('es-EC', 'en-US', 'dar bola', 'pay attention to someone');
    await card('give someone a free ride').waitFor();
    assert.match(await card('give someone a free ride').textContent(), /Cuba/);

    await translate('es-EC', 'en-US', sourceSentence, hat);
    await card(hatUS).waitFor();
    for (const region of ['es-EC', 'es-BO', 'es-EC']) {
      await translate('en-GB', region, 'The garden needs water.', 'El jardín necesita agua.');
      await card('Hay que regar el jardín.').waitFor();
    }
    assert.deepEqual(await page.evaluate(() => window.localCalls.filter(([text]) => text === 'The garden needs water.')),
      [['The garden needs water.', 'en-ec'], ['The garden needs water.', 'en-ec']]);
    await translate('es-BO', 'en-GB', 'El jardín necesita agua.', 'The garden needs water.');
    await card('The garden needs watering.').waitFor();
    assert.equal(providerCalls.length, callsBeforeOffline);
    assert.deepEqual(errors, []);
    console.log(`Rendered alternatives passed at ${width}px (${native ? 'iPhone companion bridge' : 'web'})`);
  } finally {
    await context.close();
  }
}

(async () => {
  const engine = process.env.HABLA_BROWSER_ENGINE || 'chromium';
  const browser = await playwright[engine].launch(engine === 'chromium' ? {args: ['--no-sandbox']} : {});
  try {
    await run(browser, 320, false);
    await run(browser, 390, true);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
