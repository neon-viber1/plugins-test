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

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const logs = [], external = [];
  const open = async (width, url = 'customers.html') => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
    page.on('pageerror', e => logs.push(String(e)));
    page.on('request', r => { if (!r.url().startsWith(base)) external.push(r.url()); });
    await page.goto(base + url);
    return page;
  };
  const names = p => p.$$eval('.story h2', e => e.map(x => x.textContent));
  const pressed = p => p.$$eval('.chip', c => c.map(x => x.textContent + ':' + x.getAttribute('aria-pressed')));

  for (const w of [1280, 390]) {
    const page = await open(w);
    assert.deepStrictEqual(await page.$$eval('.site-nav a', a => a.map(x => x.textContent)), ['Home', 'Features', 'Demo', 'Customers', 'Pricing', 'Join the beta']);
    assert.strictEqual(await page.$eval('.site-nav a[aria-current=page]', a => a.textContent), 'Customers');
    assert.strictEqual(await page.$eval('h1', e => e.textContent), 'Teams shipping with Orbit');
    assert.deepStrictEqual(await page.$$eval('.avatar', a => a.map(x => x.getBoundingClientRect().width + 'x' + x.getBoundingClientRect().height)), ['44x44', '44x44', '44x44']);
    assert.strictEqual(await page.$eval('.story-metric', e => getComputedStyle(e).fontSize), w === 1280 ? '32px' : '28px');
    assert.strictEqual(await page.$eval('.story', e => Math.round(e.getBoundingClientRect().width)), w === 1280 ? 352 : 358);
    assert.strictEqual(await page.$eval('.story-quote', e => getComputedStyle(e).borderLeftWidth), '3px');
    assert.strictEqual(await page.$eval('.cu-band h2', e => e.textContent), 'Become a design partner');
    assert.deepStrictEqual(await names(page), ['Northwind Logistics', 'Fernhill Clinics', 'Bluepeak Studio']);
    assert.strictEqual(await page.textContent('#customers-status'), '3 stories');
    assert.strictEqual(await page.$$eval('img, svg image, script[src^=http]', e => e.length), 0);
    assert.strictEqual(await page.$$eval('.story blockquote cite', e => e.length), 3);
    assert.deepStrictEqual(await page.$$eval('.avatar', a => a.map(x => x.textContent)), ['NL', 'FC', 'BS']);
    assert.strictEqual(await page.getAttribute('.cu-apply', 'href'), 'join.html?ref=stories');
    assert.ok(!(await page.content()).includes('Quanta'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal scroll at ' + w);
    if (w === 1280) {
      const tops = await page.$$eval('.story', e => e.map(x => Math.round(x.getBoundingClientRect().top)));
      assert.strictEqual(new Set(tops).size, 1, 'three columns on desktop');
      assert.ok(!await page.isVisible('.menu-toggle'));
      assert.deepStrictEqual(await page.$$eval('.story', e => e.map(x => Math.round(x.getBoundingClientRect().width))), [352, 352, 352]);
      const gap = await page.$$eval('.story', e => Math.round(e[1].getBoundingClientRect().left - e[0].getBoundingClientRect().right));
      assert.strictEqual(gap, 48);
    } else {
      const lefts = await page.$$eval('.story', e => e.map(x => Math.round(x.getBoundingClientRect().left)));
      assert.strictEqual(new Set(lefts).size, 1, 'stories stack on mobile');
      assert.ok(await page.$$eval('.chip', c => c.every(x => x.getBoundingClientRect().height >= 44)));
      const tops = await page.$$eval('.chip', c => c.map(x => Math.round(x.getBoundingClientRect().top)));
      assert.strictEqual(new Set(tops).size, 1, 'chips stay on one line');
      const bw = await page.$eval('.cu-apply', e => [Math.round(e.getBoundingClientRect().width), Math.round(e.parentElement.getBoundingClientRect().width)]);
      assert.ok(bw[0] > bw[1] - 70, 'Apply to join is full width in the band');
      await page.click('.menu-toggle');
      assert.ok(await page.isVisible('.site-nav a >> text=Customers'), 'Customers in mobile menu');
      await page.click('.menu-toggle');
    }
    if (shots) await page.screenshot({ path: `${shots}/customers-all-${w}.png`, fullPage: true });

    // filters
    assert.deepStrictEqual(await pressed(page), ['All:true', 'Logistics:false', 'Healthcare:false', 'Design:false']);
    await page.click('.chip:text-is("Healthcare")');
    assert.deepStrictEqual(await names(page), ['Fernhill Clinics']);
    assert.strictEqual(await page.textContent('#customers-status'), '1 story');
    assert.deepStrictEqual(await pressed(page), ['All:false', 'Logistics:false', 'Healthcare:true', 'Design:false']);
    assert.strictEqual(await page.getAttribute('#customers-status', 'aria-live'), 'polite');
    if (shots) await page.screenshot({ path: `${shots}/customers-healthcare-${w}.png`, fullPage: true });
    await page.click('.chip:text-is("All")');
    assert.strictEqual((await names(page)).length, 3);
    await page.close();
  }

  // apply link keeps the join page working
  let page = await open(1280);
  await page.click('.cu-apply');
  assert.ok(page.url().endsWith('/join.html?ref=stories'));
  await page.fill('#email', 'jo@acme.io'); await page.click('button[type=submit]');
  assert.ok(await page.isVisible('#success'));
  await page.close();

  assert.deepStrictEqual(external, [], 'no external requests');
  assert.deepStrictEqual(logs, [], 'no console errors');
  await browser.close(); server.close();
  console.log('customers e2e: ALL PASSED');
})().catch(e => { console.error(e); process.exit(1); });
