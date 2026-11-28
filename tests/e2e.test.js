// Browser regression test. Needs `playwright` (global or local) and a static server:
//   python3 -m http.server 8000 & node tests/e2e.test.js [baseUrl]
const assert = require('node:assert');
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright')); }
const url = process.argv[2] || 'http://localhost:8000/join.html';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 360, height: 700 } });
  const logs = [];
  page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
  page.on('pageerror', e => logs.push(String(e)));
  await page.goto(url);
  assert.strictEqual(await page.textContent('h1'), 'Join the Orbit beta');
  assert.strictEqual(await page.textContent('label'), 'Work email');
  assert.strictEqual(await page.textContent('button[type=submit]'), 'Request an invite');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal scroll');

  const err = () => page.textContent('#email-error');
  await page.click('button[type=submit]');
  assert.strictEqual(await err(), 'Please enter your work email.');
  await page.fill('#email', 'nope');
  await page.click('button[type=submit]');
  assert.strictEqual(await err(), 'Please enter a valid email address.');
  await page.fill('#email', 'me@gmail.com');
  await page.click('button[type=submit]');
  assert.strictEqual(await err(), 'Please use your work email.');
  assert.ok(await page.isVisible('#signup-form'));
  assert.ok(!(await page.isVisible('#success')));
  await page.fill('#email', 'me@acme.io');
  await page.click('button[type=submit]');
  assert.strictEqual(await err(), '');
  assert.ok(!(await page.isVisible('#signup-form')));
  assert.strictEqual(await page.textContent('#success'), "Thanks! We'll email you within 2 business days.");
  assert.deepStrictEqual(logs, []);
  await browser.close();
  console.log('e2e ok');
})().catch(e => { console.error(e); process.exit(1); });
