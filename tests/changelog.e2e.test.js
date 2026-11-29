// Browser test of changelog.html. Needs `playwright` (global or local):
//   node tests/changelog.e2e.test.js   (serves the repo itself; SHOTS=<dir> saves screenshots)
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
  const logs = [];
  const open = async (width, url = 'changelog.html') => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
    page.on('pageerror', e => logs.push(String(e)));
    await page.goto(base + url);
    return page;
  };
  const pressed = p => p.$$eval('.chip', c => c.map(x => x.textContent + ':' + x.getAttribute('aria-pressed')));
  const titles = p => p.$$eval('.cl-entry h3', e => e.map(x => x.textContent));
  const months = p => p.$$eval('.cl-month h2', e => e.map(x => x.textContent));

  let page = await open(1280);
  assert.strictEqual(await page.$eval('h1', e => e.textContent), "What's new in Orbit");
  assert.deepStrictEqual(await pressed(page), ['All:true', 'New:false', 'Improved:false', 'Fixed:false']);
  assert.strictEqual((await titles(page)).length, 6);
  assert.deepStrictEqual(await months(page), ['November 2026', 'October 2026']);
  assert.deepStrictEqual(await page.$$eval('#month-links a', a => a.map(x => x.getAttribute('href'))), ['#november-2026', '#october-2026']);
  assert.strictEqual(await page.getAttribute('.cl-subscribe', 'href'), 'join.html');
  assert.strictEqual(await page.$$eval('.site-nav a[aria-current=page]', a => a.length), 0);
  assert.strictEqual(await page.textContent('#changelog-status'), 'Showing 6 updates');
  // two columns on desktop
  const [sx, mx] = await page.evaluate(() => [document.querySelector('.cl-side').getBoundingClientRect().left, document.querySelector('.cl-main').getBoundingClientRect().left]);
  assert.ok(mx > sx + 200, 'month list beside entries');
  if (shots) await page.screenshot({ path: shots + '/changelog-all-1280.png', fullPage: true });

  // filter chips
  await page.click('.chip:text-is("Fixed")');
  assert.deepStrictEqual(await pressed(page), ['All:false', 'New:false', 'Improved:false', 'Fixed:true']);
  assert.deepStrictEqual(await titles(page), ['Export kept hidden columns', 'Due dates in other time zones']);
  assert.strictEqual(await page.textContent('#changelog-status'), 'Showing 2 updates');
  assert.ok(await page.$eval('.chip:text-is("Fixed")', e => e === document.activeElement), 'focus stays on chip');
  if (shots) await page.screenshot({ path: shots + '/changelog-fixed-1280.png', fullPage: true });
  await page.click('.chip:text-is("All")');
  assert.strictEqual((await titles(page)).length, 6);

  // keyboard: Space and Enter on chips, Enter on month link
  await page.focus('.chip:text-is("New")');
  await page.keyboard.press('Space');
  assert.deepStrictEqual(await titles(page), ['Smart triage for email requests', 'Release notes drafts']);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.deepStrictEqual(await pressed(page), ['All:false', 'New:false', 'Improved:true', 'Fixed:false']);
  await page.focus('#month-links a >> nth=1');
  await page.keyboard.press('Enter');
  assert.ok((await page.url()).endsWith('#october-2026'));
  await page.close();

  // mobile
  page = await open(390);
  assert.deepStrictEqual(await months(page), ['November 2026', 'October 2026']);
  const lefts = await page.$$eval('.cl-entry', e => e.map(x => Math.round(x.getBoundingClientRect().left)));
  assert.strictEqual(new Set(lefts).size, 1);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal scroll at 390');
  assert.ok(await page.$$eval('.chip', c => c.every(x => x.getBoundingClientRect().height >= 44)), 'chips are 44px tall');
  const [ml, el] = await page.evaluate(() => [document.querySelector('.cl-side').getBoundingClientRect().bottom, document.querySelector('.cl-main').getBoundingClientRect().top]);
  assert.ok(el >= ml, 'month list above entries on mobile');
  if (shots) await page.screenshot({ path: shots + '/changelog-all-390.png', fullPage: true });
  await page.click('.chip:text-is("Improved")');
  assert.strictEqual((await titles(page)).length, 2);
  if (shots) await page.screenshot({ path: shots + '/changelog-improved-390.png', fullPage: true });
  await page.close();

  // home page link
  page = await open(1280, 'index.html');
  assert.strictEqual(await page.getAttribute('a.text-link', 'href'), 'changelog.html');
  assert.ok(await page.evaluate(() => document.querySelector('a.text-link').getBoundingClientRect().top >= document.querySelector('.stats').getBoundingClientRect().bottom), 'link below stats');
  await page.click('a.text-link');
  assert.ok(page.url().endsWith('/changelog.html'));
  await page.close();

  assert.deepStrictEqual(logs, [], 'no console errors');
  await browser.close(); server.close();
  console.log('changelog e2e: ALL PASSED');
})().catch(e => { console.error(e); process.exit(1); });
