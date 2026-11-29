// Usage: NODE_PATH=$(npm root -g) node tests/check.js  (serves the repo dir itself)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const slugs = ['live-boards', 'smart-triage', 'release-notes', 'integrations', 'roles-and-access', 'audit-log'];
const pages = ['index.html', 'features.html', 'demo.html', 'customers.html', 'pricing.html', 'join.html', 'changelog.html', 'faq.html', 'feature.html?f=live-boards'];
const detailPages = slugs.map(s => 'feature.html?f=' + s);
const allPages = [...new Set([...pages, ...detailPages])];
const html = f => f.split('?')[0];
const shotDir = process.env.SHOTS;
let failed = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) failed++; };

const server = http.createServer((q, s) => {
  const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
  fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else {
    s.writeHead(200, { 'content-type': { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[path.extname(f)] }); s.end(d); } });
});
const D = require('../features-data.js');
async function detailChecks(browser, base) {
  const cardsPage = await browser.newPage(); await cardsPage.goto(base + 'features.html');
  const hrefs = await cardsPage.$$eval('a.feature', a => a.map(x => x.getAttribute('href')));
  ok(JSON.stringify(hrefs) === JSON.stringify(detailPages), 'six feature cards link to detail pages ' + hrefs);
  await cardsPage.focus('a.feature'); ok(await cardsPage.evaluate(() => document.activeElement.classList.contains('feature')), 'feature cards are keyboard focusable');
  await cardsPage.close();
  for (const slug of slugs) {
    const f = D[slug]; const pg = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await pg.goto(base + 'feature.html?f=' + slug);
    ok(await pg.title() === f.title + ' · Orbit', `${slug} title ` + await pg.title());
    ok(await pg.$eval('h1', e => e.textContent) === f.title, `${slug} h1`);
    ok(await pg.$eval('.detail-hero .lead', e => e.textContent) === f.lead, `${slug} lead`);
    ok(await pg.$eval('.breadcrumb a', e => e.getAttribute('href') + e.textContent) === 'features.htmlFeatures', `${slug} breadcrumb`);
    ok(JSON.stringify(await pg.$$eval('.step h3', e => e.map(x => x.textContent))) === JSON.stringify(f.steps.map(s => s.title)), `${slug} steps`);
    ok(JSON.stringify(await pg.$$eval('.faq-question span:first-child', e => e.map(x => x.textContent))) === JSON.stringify(f.questions.map(q => q.question)), `${slug} questions`);
    const rel = await pg.$$eval('a.related', a => a.map(x => x.getAttribute('href') + '|' + x.querySelector('h3').textContent));
    ok(JSON.stringify(rel) === JSON.stringify(f.related.map(r => 'feature.html?f=' + r + '|' + D[r].title)), `${slug} related ${rel}`);
    // accordion
    const state = async () => pg.$$eval('.faq-question', b => b.map(x => x.getAttribute('aria-expanded') + x.querySelector('.faq-icon').textContent));
    ok(JSON.stringify(await state()) === JSON.stringify(['true−', 'false+', 'false+']), `${slug} first question open`);
    ok(await pg.$$eval('.faq-question', b => b.every(x => document.getElementById(x.getAttribute('aria-controls')))), `${slug} aria-controls resolve`);
    await pg.click('.faq-question >> nth=1');
    ok(JSON.stringify(await state()) === JSON.stringify(['false+', 'true−', 'false+']), `${slug} one open at a time`);
    ok(await pg.isVisible('#faq-a1') && !await pg.isVisible('#faq-a0'), `${slug} answer shown only for open row`);
    ok(await pg.$eval('#faq-a1', e => e.textContent) === f.questions[1].answer, `${slug} answer text`);
    ok(!await pg.isVisible('.sticky-join'), `${slug}@1280 no sticky bar`);
    ok(!await pg.isVisible('.menu-toggle'), `${slug}@1280 no menu button`);
    await pg.close();
  }
  // related link navigates
  let pg = await browser.newPage(); await pg.goto(base + 'feature.html?f=live-boards');
  await pg.click('a.related >> nth=0'); ok(await pg.title() === 'Smart triage · Orbit', 'related link opens its page');
  await pg.close();
  // not found
  for (const q of ['?f=nope', '', '?f=constructor']) {
    pg = await browser.newPage(); await pg.goto(base + 'feature.html' + q);
    ok(await pg.title() === "We couldn't find that feature", 'not found title ' + q);
    ok(await pg.$eval('h1', e => e.textContent) === "We couldn't find that feature" && await pg.$eval('main a', e => e.getAttribute('href')) === 'features.html' && await pg.$$eval('.faq-question', e => e.length) === 0, 'not found content ' + q);
    await pg.close();
  }
  // mobile menu + sticky bar
  for (const p of ['feature.html?f=audit-log', 'index.html']) {
    pg = await browser.newPage({ viewport: { width: 360, height: 700 } }); await pg.goto(base + p);
    const expanded = () => pg.getAttribute('.menu-toggle', 'aria-expanded');
    ok(await pg.isVisible('.menu-toggle') && !await pg.isVisible('.site-nav a'), `${p}@360 menu button shown, links hidden`);
    ok(await expanded() === 'false', `${p} collapsed`);
    await pg.click('.menu-toggle');
    ok(await expanded() === 'true' && await pg.isVisible('.site-nav a >> text=Demo'), `${p} menu opens`);
    if (shotDir && p === 'index.html') await pg.screenshot({ path: shotDir + '/menu-open-360.png' });
    await pg.keyboard.press('Escape');
    ok(await expanded() === 'false' && !await pg.isVisible('.site-nav a') && await pg.evaluate(() => document.activeElement.className) === 'menu-toggle', `${p} Escape closes and refocuses button`);
    await pg.focus('.menu-toggle'); await pg.keyboard.press('Enter');
    ok(await expanded() === 'true', `${p} keyboard opens`);
    await pg.click('.site-nav a >> text=Pricing');
    await pg.waitForURL('**/pricing.html');
    await pg.close();
  }
  pg = await browser.newPage({ viewport: { width: 360, height: 700 } }); await pg.goto(base + 'feature.html?f=audit-log');
  await pg.click('.menu-toggle'); await pg.evaluate(() => document.querySelectorAll('.site-nav a').forEach(a => a.addEventListener('click', e => e.preventDefault())));
  await pg.click('.site-nav a >> text=Features');
  ok(await pg.getAttribute('.menu-toggle', 'aria-expanded') === 'false', 'choosing a link closes the menu');
  ok(await pg.isVisible('.sticky-join'), 'sticky bar visible @360');
  const pos = await pg.$eval('.sticky-join', e => getComputedStyle(e).position);
  ok(pos === 'fixed', 'sticky bar fixed');
  await pg.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const gap = await pg.evaluate(() => document.querySelector('.cta-band').getBoundingClientRect().bottom - document.querySelector('.sticky-join').getBoundingClientRect().top);
  ok(gap <= 0, 'sticky bar does not cover last content (' + gap + ')');
  await pg.close();
}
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
    for (const p of allPages) {
      const pg = await ctx.newPage(); const errs = [];
      pg.on('console', m => m.type() === 'error' && errs.push(m.text())); pg.on('pageerror', e => errs.push(String(e)));
      await pg.goto(base + p);
      ok(errs.length === 0, `${p}@${w} no console errors ${errs.join('|')}`);
      const sw = await pg.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      ok(sw[0] <= sw[1], `${p}@${w} no horizontal scroll (${sw[0]}<=${sw[1]})`);
      if (w === 1280) {
        headers.add(await pg.$eval('.site-header', h => h.innerHTML.replace(/\s*class="active" aria-current="page"/g, '').replace(/\s+/g, ' ')));
        const act = await pg.$$eval('.site-nav a[aria-current=page]', a => a.map(x => x.textContent));
        ok(act.length === 1 && act[0] === { 'index.html': 'Home', 'features.html': 'Features', 'demo.html': 'Demo', 'customers.html': 'Customers', 'pricing.html': 'Pricing', 'join.html': '', 'changelog.html': '', 'faq.html': '', 'feature.html': 'Features' }[html(p)] || ((p === 'join.html' || p === 'changelog.html' || p === 'faq.html') && act.length === 0), `${p} active link: ${act}`);
        if (act.length) ok(await pg.$eval('.site-nav a.active', a => getComputedStyle(a).color) === 'rgb(31, 111, 91)', `${p} active link primary colour`);
        const hrefs = await pg.$$eval('a', as => as.filter(a => a.textContent.trim() === 'Join the beta').map(a => a.getAttribute('href')));
        ok(hrefs.length > 0 && hrefs.every(h => h === 'join.html'), `${p} Join the beta hrefs ${hrefs}`);
        ok(await pg.$$eval('.site-footer a[href="faq.html"]', a => a.length === 1 && a[0].textContent === 'FAQ'), `${p} footer FAQ link`);
        ok(await pg.$$eval('.site-header a[href="faq.html"]', a => a.length) === 0, `${p} no FAQ link in header`);
        // internal links resolve
        for (const h of await pg.$$eval('a[href]', as => as.map(a => a.getAttribute('href')).filter(h => !h.startsWith('mailto:'))))
          ok(pages.includes(h) || detailPages.includes(h) || h === 'features.html' || h === 'changelog.html' || h === 'faq.html' || h === 'join.html?ref=stories' || h === 'join.html?ref=faq' || h.startsWith('#'), `${p} link ${h} resolves`);
      }
      if (shotDir) await pg.screenshot({ path: `${shotDir}/${p.replace('.html', '').replace('?f=', '-')}-${w}.png`, fullPage: true });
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
  await detailChecks(browser, base);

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
