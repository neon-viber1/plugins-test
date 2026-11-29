// Browser test of demo.html. Needs `playwright` (global or local):
//   node tests/demo.e2e.test.js   (serves the repo itself)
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
  const url = 'http://127.0.0.1:' + server.address().port + '/demo.html';
  const browser = await chromium.launch();
  const logs = [];
  const open = async (width) => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
    page.on('pageerror', e => logs.push(String(e)));
    page.on('request', r => assert.ok(r.url().startsWith('http://127.0.0.1'), 'no external requests: ' + r.url()));
    await page.goto(url);
    return page;
  };
  const counts = p => p.$$eval('.column .count', e => e.map(x => x.textContent));
  const focus = p => p.evaluate(() => document.activeElement.getAttribute('data-card') + '|' + document.activeElement.textContent + '|' + document.activeElement.closest('.column').id);

  // ---- desktop
  let page = await open(1280);
  assert.deepStrictEqual(await page.$$eval('.column h2', e => e.map(x => x.textContent)), ['To do', 'Doing', 'Done']);
  assert.deepStrictEqual(await counts(page), ['3', '1', '1']);
  assert.strictEqual(await page.textContent('#demo-status'), '5 cards · 2 triaged');
  assert.strictEqual(await page.$$eval('.tag-needs', e => e.length), 3);
  assert.deepStrictEqual(await page.$$eval('.demo-card', cs => cs.map(c => c.querySelectorAll('button').length)), [1, 1, 1, 2, 1]);
  assert.strictEqual(await page.getAttribute('.site-nav a[aria-current=page]', 'href'), 'demo.html');
  if (shots) await page.screenshot({ path: shots + '/demo-1280-before-triage.png', fullPage: true });

  // moves with the real buttons, keyboard focus follows
  await page.click('button[data-card=fix-flaky-export]');
  assert.strictEqual(await focus(page), 'fix-flaky-export|Move to Doing →|col-doing'.replace('Move to Doing →', '← To do'));
  assert.deepStrictEqual(await counts(page), ['2', '2', '1']);
  await page.click('button[data-card=fix-flaky-export][data-to=done]');
  assert.strictEqual(await focus(page), 'fix-flaky-export|← Back to Doing|col-done');
  assert.deepStrictEqual(await counts(page), ['2', '1', '2']);
  await page.keyboard.press('Enter'); // activates the focused button
  assert.strictEqual(await focus(page), 'fix-flaky-export|← To do|col-doing');
  await page.click('button[data-card=fix-flaky-export][data-to=todo]');
  assert.strictEqual(await focus(page), 'fix-flaky-export|Move to Doing →|col-todo');
  assert.deepStrictEqual(await counts(page), ['3', '1', '1']);
  assert.match(await page.textContent('#live'), /Moved Fix flaky export to To do/);

  // triage
  await page.click('#triage-btn');
  assert.strictEqual(await page.textContent('#triage-btn'), 'Triaging…');
  assert.ok(await page.isDisabled('#triage-btn'));
  await page.waitForFunction(() => document.getElementById('live').textContent.startsWith('Smart triage'));
  assert.strictEqual(await page.textContent('#live'), 'Smart triage labelled 3 cards and sorted To do by priority.');
  assert.strictEqual(await page.textContent('#triage-btn'), 'Run smart triage');
  assert.deepStrictEqual(await page.$$eval('#col-todo .card-title', e => e.map(x => x.textContent)), ['Fix flaky export', 'Dark mode for boards', 'Update onboarding copy']);
  assert.deepStrictEqual(await page.$$eval('#col-todo .tags', e => e.map(x => x.textContent)), ['BugHigh priority', 'FeatureMedium priority', 'ChoreLow priority']);
  assert.strictEqual(await page.textContent('#demo-status'), '5 cards · 5 triaged');
  assert.strictEqual(await page.$$eval('.tag-needs', e => e.length), 0);
  if (shots) await page.screenshot({ path: shots + '/demo-1280-after-triage.png', fullPage: true });
  await page.click('#triage-btn');
  await page.waitForFunction(() => document.getElementById('live').textContent.startsWith('Everything'));

  // reload keeps the board; reset clears it
  await page.click('button[data-card=slack-digest][data-to=done]');
  await page.reload();
  assert.deepStrictEqual(await counts(page), ['3', '0', '2']);
  assert.strictEqual(await page.textContent('#demo-status'), '5 cards · 5 triaged');
  await page.click('#reset-btn');
  assert.deepStrictEqual(await counts(page), ['3', '1', '1']);
  assert.strictEqual(await page.evaluate(() => localStorage.getItem('orbit-demo-board')), null);
  await page.evaluate(() => localStorage.setItem('orbit-demo-board', '{broken'));
  await page.reload();
  assert.deepStrictEqual(await counts(page), ['3', '1', '1']);
  await page.context().close();

  // ---- mobile
  page = await open(390);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal scroll');
  assert.ok(await page.isVisible('.menu-toggle'));
  assert.ok(!await page.isVisible('.site-nav'));
  assert.deepStrictEqual(await page.$$eval('[role=tab]', e => e.map(x => x.textContent)), ['To do3', 'Doing1', 'Done1']);
  assert.deepStrictEqual(await page.$$eval('.column', e => e.map(x => !x.hidden)), [true, false, false]);
  if (shots) await page.screenshot({ path: shots + '/demo-390-before-triage.png', fullPage: true });
  await page.focus('#tab-todo');
  await page.keyboard.press('ArrowRight');
  assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'tab-doing');
  assert.deepStrictEqual(await page.$$eval('.column', e => e.map(x => !x.hidden)), [false, true, false]);
  await page.keyboard.press('ArrowLeft');
  await page.click('button[data-card=fix-flaky-export]');
  assert.strictEqual(await page.getAttribute('#tab-doing', 'aria-selected'), 'true');
  assert.strictEqual(await focus(page), 'fix-flaky-export|← To do|col-doing');
  assert.deepStrictEqual(await page.$$eval('[role=tab] .tab-count', e => e.map(x => x.textContent)), ['2', '2', '1']);
  const w = await page.$eval('#triage-btn', b => b.getBoundingClientRect().width);
  assert.ok(w >= 357, 'toolbar button full width ' + w);
  await page.click('#triage-btn');
  await page.waitForFunction(() => document.getElementById('live').textContent.startsWith('Smart triage'));
  await page.click('#tab-todo');
  if (shots) await page.screenshot({ path: shots + '/demo-390-after-triage.png', fullPage: true });

  // mobile menu
  await page.click('.menu-toggle');
  assert.strictEqual(await page.getAttribute('.menu-toggle', 'aria-expanded'), 'true');
  assert.deepStrictEqual(await page.$$eval('.site-nav a:not(.btn)', e => e.map(x => x.textContent)), ['Home', 'Features', 'Demo', 'Customers', 'Pricing']);
  if (shots) await page.screenshot({ path: shots + '/demo-390-menu-open.png' });
  await page.keyboard.press('Escape');
  assert.ok(!await page.isVisible('.site-nav'));
  assert.strictEqual(await page.evaluate(() => document.activeElement.className), 'menu-toggle');
  await page.click('.menu-toggle');
  await page.click('.site-nav a[href="pricing.html"]', { noWaitAfter: true });
  await page.waitForURL('**/pricing.html');

  // reset during the triage delay cancels the pending triage
  await page.goto(url);
  await page.click('#reset-btn');
  await page.click('#triage-btn');
  await page.click('#reset-btn');
  await page.waitForTimeout(900);
  assert.strictEqual(await page.textContent('#triage-btn'), 'Run smart triage');
  assert.ok(await page.isEnabled('#triage-btn'));
  assert.ok((await page.textContent('#live')).startsWith('Demo reset'), 'live region keeps reset message');
  assert.strictEqual(await page.evaluate(() => localStorage.length), 0, 'nothing saved');

  assert.deepStrictEqual(logs, [], 'console errors');
  await browser.close(); server.close();
  console.log('demo e2e: ALL PASSED');
})().catch(e => { console.error(e); process.exit(1); });
