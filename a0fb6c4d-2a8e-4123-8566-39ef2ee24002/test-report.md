- `node --test tests/validate.test.js tests/demo.test.js` passes 11 of 11.
- `SHOTS=/state/artifacts node tests/demo.e2e.test.js` printed "demo e2e: ALL PASSED". It drives the real buttons in headless Chromium at 1280 and 390 wide and checks counts, document.activeElement, triage, reload, reset, tabs, the mobile menu, no external requests and no console errors.
- `node tests/check.js` printed "ALL PASSED", with all pages including demo.html.
- `node .github/site-check.mjs` reported 5 pages, 0 problems.
- `node tests/e2e.test.js` printed "e2e ok" after I updated its selector. On the stashed base it also printed "e2e ok", so the original signup test only broke because of my header change, and that is fixed.
- A bare `node --test tests/` fails because it also picks up the Playwright e2e scripts, which need a browser. I did not treat that as a result.

1. Open demo.html at the base revision, with the page just created, in headless Chromium and confirm what a visitor sees: the three columns, the counts, and whether any card is missing a button. Then compare with the table.
passed: I loaded the newly created demo.html in headless Chromium at 1280px before any interaction. The e2e test asserts three columns, To do/Doing/Done, with counts 3/1/1, the status '5 cards · 2 triaged', three 'Needs triage' tags, and buttons per card [1,1,1,2,1], so no card lacks a button. It compares equal to the table; screenshot demo-1280-before-triage.png. Base-revision caveat: the base has no demo.html, so I checked the page as just created.

2. Run the automated board tests (for example node --test) for the starting board, all move transitions, counts, focus target, and triage labels and priorities.
passed: `node --test tests/validate.test.js tests/demo.test.js` passed 11 of 11. The 7 demo tests cover the starting board, button labels per column, every move direction and counts, triage labels and priorities with sort order, repeated triage, triage after a move, and saved-board parse and fallback.

3. Run a headless Chromium script that clicks the real buttons on demo.html. It checks that document.activeElement is the moved card's first button and that the counts are updated.
passed: `node tests/demo.e2e.test.js` printed ALL PASSED. It clicks the real move buttons at 1280 and at 390. After each move it asserts document.activeElement is the moved card's first button in its new column, e.g. fix-flaky-export '← To do' in col-doing, and that the counts update.

4. Take headless Chromium screenshots at 1280px and 390px, before and after triage, and compare them against the Figma frames 9-2 and 9-93.
passed: Screenshots saved at 1280 and 390 wide, before and after triage: demo-1280-before-triage.png, demo-1280-after-triage.png, demo-390-before-triage.png, demo-390-after-triage.png, plus demo-390-menu-open.png. I compared them by eye against frames 9-2, 9-93 and 8-164: layout, 368px columns, tags, tabs, full-width buttons and the menu match. Figma was not compared pixel for pixel.

5. Run an HTML validity check and a link check, so the header links, including demo.html, resolve and there are no console errors on load.
passed: `node .github/site-check.mjs` reported 5 pages, 0 problems, covering lang, viewport, title, stylesheet and links including demo.html and menu.js. `node tests/check.js` printed ALL PASSED, with every header link resolving and the headers identical across the pages. The e2e tests recorded no console or page errors on load. No separate HTML validator (e.g. the W3C one) was run.

Frontend verification: captured
Served the real static pages and exercised demo.html in headless Chromium at 1280 and 390 wide. Screenshots show the board before and after triage, the mobile tabs and the open mobile menu.