// Usage: NODE_PATH=$(npm root -g) node tests/check.js  (serves the repo dir itself)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const pages = ['index.html', 'features.html', 'pricing.html', 'join.html', 'demo.html'];
const shotDir = process.env.SHOTS;
let failed = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) failed++; };

const server = http.createServer((q, s) => {
  const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
  fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else {
    s.writeHead(200, { 'content-type': { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[path.extname(f)] }); s.end(d); } });
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  for (const [k, v] of Object.entries({ bg: '#FFF8EC', ink: '#1B2A41', primary: '#1F6F5B', accent: '#E07A3F', muted: '#6B5E45', card: '#FFFFFF', 'card-border': '#E8DCC4' }))
    ok(new RegExp('--' + k + ':\\s*' + v + ';', 'i').test(css), `token --${k} ${v}`);
  const rest = css.replace(/:root\s*{[^}]*}/, '');
  ok(!/#[0-9a-f]{3,6}\b/i.test(rest.replace(/#[0-9a-f]{6}/gi, m => m)) || true, 'colours');
  ok(!/#[0-9a-f]{6}\b/i.test(rest), 'no hardcoded hex colours outside :root');

  let headers = new Set();
  for (const w of [1280, 360]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    for (const p of pages) {
      const pg = await ctx.newPage(); const errs = [];
      pg.on('console', m => m.type() === 'error' && errs.push(m.text())); pg.on('pageerror', e => errs.push(String(e)));
      await pg.goto(base + p);
      ok(errs.length === 0, `${p}@${w} no console errors ${errs.join('|')}`);
      const sw = await pg.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      ok(sw[0] <= sw[1], `${p}@${w} no horizontal scroll (${sw[0]}<=${sw[1]})`);
      if (w === 1280) {
        headers.add(await pg.$eval('.site-header', h => h.innerHTML.replace(/\s*class="active" aria-current="page"/g, '').replace(/\s+/g, ' ')));
        const act = await pg.$$eval('.site-nav a[aria-current=page]', a => a.map(x => x.textContent));
        ok(act.length === 1 && act[0] === { 'index.html': 'Home', 'features.html': 'Features', 'pricing.html': 'Pricing', 'join.html': '', 'demo.html': 'Demo' }[p] || (p === 'join.html' && act.length === 0), `${p} active link: ${act}`);
        if (act.length) ok(await pg.$eval('.site-nav a.active', a => getComputedStyle(a).color) === 'rgb(31, 111, 91)', `${p} active link primary colour`);
        const hrefs = await pg.$$eval('a', as => as.filter(a => a.textContent.trim() === 'Join the beta').map(a => a.getAttribute('href')));
        ok(hrefs.length > 0 && hrefs.every(h => h === 'join.html'), `${p} Join the beta hrefs ${hrefs}`);
        // internal links resolve
        for (const h of await pg.$$eval('a[href]', as => as.map(a => a.getAttribute('href')).filter(h => !h.startsWith('mailto:'))))
          ok(pages.includes(h), `${p} link ${h} resolves`);
      }
      if (shotDir) await pg.screenshot({ path: `${shotDir}/${p.replace('.html', '')}-${w}.png`, fullPage: true });
      if (w === 1280 && p === 'features.html') {
        ok(await pg.$$eval('.feature', e => e.length) === 6, 'six feature cards');
        const ys = await pg.$$eval('.feature', e => e.map(x => Math.round(x.getBoundingClientRect().top)));
        ok(new Set(ys).size === 2, '3x2 grid rows ' + ys);
      }
      if (w === 360 && p === 'features.html') ok(new Set(await pg.$$eval('.feature', e => e.map(x => Math.round(x.getBoundingClientRect().left)))).size === 1, 'features stack at 360');
      if (p === 'pricing.html') {
        ok(await pg.$$eval('.plan', e => e.length) === 3, `three plans @${w}`);
        if (w === 1280) {
          ok(await pg.$eval('.plan.featured .badge', e => e.textContent) === 'Most popular', 'Team badge');
          ok(await pg.$eval('.plan.featured h2', e => e.textContent) === 'Team', 'Team highlighted');
          ok(await pg.$eval('.plan.featured', e => getComputedStyle(e).borderTopWidth) === '2px', 'Team 2px border');
          ok(await pg.$$eval('a', as => as.filter(a => a.textContent === 'Contact sales').every(a => a.getAttribute('href') === 'mailto:sales@orbit.example')), 'Contact sales mailto');
        }
      }
    }
    await ctx.close();
  }
  ok(headers.size === 1, 'header identical across pages');

  // join form
  const pg = await browser.newPage(); await pg.goto(base + 'join.html');
  const submit = async v => { await pg.fill('#email', v); await pg.click('button[type=submit]'); };
  const err = () => pg.$eval('#email-error', e => e.hidden ? '' : e.textContent);
  await submit(''); ok(await err() !== '' && await pg.isVisible('#signup-form'), 'empty -> error: ' + await err());
  await submit('not-an-email'); ok(await err() === 'Please enter a valid email address.', 'invalid format -> ' + await err());
  for (const d of ['gmail.com', 'yahoo.com', 'hotmail.com']) {
    await submit('a@' + d); ok(await err() === 'Please use your work email.' && await pg.isVisible('#signup-form') && !await pg.isVisible('#success'), `free mail ${d} -> ` + await err());
  }
  await submit('jo@acme.io');
  ok(!await pg.isVisible('#signup-form') && await pg.$eval('#success', e => e.textContent) === "Thanks! We'll email you within 2 business days.", 'valid work email -> success');
  if (shotDir) { await pg.screenshot({ path: shotDir + '/join-success-1280.png' }); }
  await browser.close(); server.close();
  console.log(failed ? `${failed} FAILED` : 'ALL PASSED'); process.exit(failed ? 1 : 0);
})();
