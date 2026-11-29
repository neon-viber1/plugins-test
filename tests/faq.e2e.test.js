// Browser test of customers.html. Needs `playwright` (global or local):
//   node tests/customers.e2e.test.js   (serves the repo itself; SHOTS=<dir> saves screenshots)
const assert = require('node:assert');
const http = require('http'), fs = require('fs'), path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright')); }
const root = path.join(__dirname, '..');
const shots = process.env.SHOTS;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const server = http.createServer((q, s) => {
  const f = path.join(root, q.url.split('?')[0]);
  fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': types[path.extname(f)] }); s.end(d); } });
});

const PAGES = ['index.html', 'features.html', 'feature.html?f=live-boards', 'demo.html', 'customers.html', 'pricing.html', 'join.html', 'changelog.html', 'faq.html'];
const QS = ['Is Orbit free during the beta?', 'How many people can join a board?', 'Can I import from Trello?', 'Where is my data stored?', 'Can I export my data?', 'How do I leave the beta?'];

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const logs = [], external = [];
  const open = async (width, url = 'faq.html') => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
    page.on('pageerror', e => logs.push(String(e)));
    page.on('request', r => { if (!r.url().startsWith(base)) external.push(r.url()); });
    await page.goto(base + url);
    return page;
  };
  const visible = p => p.$$eval('details', d => d.filter(x => !x.hidden).map(x => x.querySelector('summary').textContent));
  const status = p => p.textContent('#faq-status');

  for (const w of [1280, 390]) {
    const page = await open(w);
    assert.strictEqual(await page.$eval('h1', e => e.textContent), 'Frequently asked questions');
    assert.deepStrictEqual(await visible(page), QS);
    assert.ok(await page.$$eval('details', d => d.every(x => !x.open)), 'all closed');
    assert.strictEqual(await status(page), '6 questions');
    assert.strictEqual(await page.getAttribute('#faq-status', 'aria-live'), 'polite');
    assert.strictEqual(await page.$eval('label[for=faq-search]', e => e.textContent), 'Search questions');
    assert.strictEqual(await page.$$eval('.site-nav a[href="faq.html"]', e => e.length), 0, 'no FAQ in header');
    assert.strictEqual(await page.getAttribute('.faq-more a', 'href'), 'join.html?ref=faq');
    assert.strictEqual(await page.$eval('.faq-more h2', e => e.textContent), 'Still have questions?');
    assert.strictEqual(await page.$$eval('script[src^=http], iframe, img', e => e.length), 0);
    assert.ok(!await page.isVisible('#faq-empty'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal scroll at ' + w);
    if (shots) await page.screenshot({ path: `${shots}/faq-default-${w}.png`, fullPage: true });

    await page.fill('#faq-search', 'TRELLO');
    assert.deepStrictEqual(await visible(page), [QS[2]]);
    assert.strictEqual(await status(page), '1 question');
    if (shots) await page.screenshot({ path: `${shots}/faq-filtered-${w}.png`, fullPage: true });
    await page.fill('#faq-search', 'Frankfurt');
    assert.deepStrictEqual(await visible(page), [QS[3]]);
    await page.fill('#faq-search', 'zzzz');
    assert.deepStrictEqual(await visible(page), []);
    assert.strictEqual(await status(page), '0 questions');
    assert.strictEqual(await page.textContent('#faq-empty'), 'No questions match your search.');
    assert.ok(await page.isVisible('#faq-empty'));
    if (shots) await page.screenshot({ path: `${shots}/faq-nomatch-${w}.png`, fullPage: true });
    await page.fill('#faq-search', '');
    assert.strictEqual(await status(page), '6 questions');
    assert.ok(!await page.isVisible('#faq-empty'));

    // toggling by click and keyboard
    await page.click('summary >> nth=0');
    assert.ok(await page.$eval('details', d => d.open));
    await page.click('summary >> nth=0');
    assert.ok(!await page.$eval('details', d => d.open));
    await page.focus('summary >> nth=1');
    await page.keyboard.press('Enter');
    assert.ok(await page.$eval('details:nth-child(2)', d => d.open), 'Enter opens');
    assert.notStrictEqual(await page.$eval('summary >> nth=1', e => getComputedStyle(e).outlineStyle), 'none', 'visible focus');
    await page.keyboard.press('Space');
    assert.ok(!await page.$eval('details:nth-child(2)', d => d.open), 'Space closes');

    // closing link
    await page.click('.faq-more a');
    assert.ok(page.url().endsWith('join.html?ref=faq'));
    assert.ok(await page.isVisible('#signup-form'));
    await page.context().close();
  }

  // footer on every page
  for (const p of PAGES) {
    const page = await open(1280, p);
    const n = await page.$$eval('.site-footer a[href="faq.html"]', a => a.map(x => x.textContent));
    assert.deepStrictEqual(n, ['FAQ'], p);
    assert.strictEqual(await page.$$eval('.site-header a[href="faq.html"]', a => a.length), 0, p + ' header');
    if (p !== 'faq.html') {
      await page.click('.site-footer a');
      assert.ok(page.url().endsWith('/faq.html'), 'footer navigates from ' + p);
      assert.strictEqual(await page.$eval('h1', e => e.textContent), 'Frequently asked questions');
    }
    await page.context().close();
  }
  // footer not covered by the sticky bar on mobile
  const fp = await open(360, 'feature.html?f=live-boards');
  await fp.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const r = await fp.evaluate(() => [document.querySelector('.site-footer a').getBoundingClientRect().bottom, document.querySelector('.sticky-join').getBoundingClientRect().top]);
  assert.ok(r[0] <= r[1], 'footer link above sticky bar ' + r);
  if (shots) await fp.screenshot({ path: `${shots}/feature-footer-360.png` });

  assert.deepStrictEqual(external, [], 'no external requests');
  assert.deepStrictEqual(logs, [], 'no console errors');
  await browser.close();
  server.close();
  console.log('faq e2e ok');
})().catch(e => { console.error(e); process.exit(1); });
