Base (headless Chromium): the cards were not links, feature.html returned 404, and there was no Menu or Demo link at 360 or 1280. After the change: `node --test tests/validate.test.js tests/features-data.test.js` passed 11/11. `node tests/check.js` printed ALL PASSED (314 checks), covering all six detail pages, accordion, not-found states, mobile menu, sticky bar, header identity and overflow at 1280 and 360. `python3 -m http.server 8000` plus `node tests/e2e.test.js` printed "e2e ok" after the selector fix. `SHOTS=... node tests/check.js` passed and produced screenshots at 1280 and 360 for all pages, including all six detail pages and the open menu. Extra 390 wide screenshots were taken with a separate script. The 1280 detail page and the 390 open menu were viewed and looked correct.

1. At the base revision, load features.html and feature.html in headless Chromium at 360 and 1280 wide and record whether the cards are links, whether feature.html exists and whether a Menu button appears, to confirm the gap before any change.
passed: Base revision, headless Chromium at 360 and 1280: features.html had 0/6 cards as links, no Menu button and no Demo link; feature.html returned 404. Log: /state/artifacts/base-state.log

2. Run `node --test tests/validate.test.js tests/features-data.test.js` and confirm that both the existing email tests and the new data-integrity tests pass.
passed: node --test tests/validate.test.js tests/features-data.test.js: 11 pass, 0 fail

3. Run `node tests/check.js` (Playwright with headless Chromium, serving the repo) and confirm all checks pass, including the new detail-page, accordion, not-found, menu and sticky-bar checks at 1280 and 360 wide.
passed: node tests/check.js: ALL PASSED (314 PASS lines, 0 FAIL)

4. Run `python3 -m http.server 8000 &` then `node tests/e2e.test.js` to confirm the join form still passes.
passed: python3 -m http.server 8000 plus node tests/e2e.test.js printed 'e2e ok'. The test's bare 'button' selector was changed to '#signup-form button' because the header now has a Menu button.

5. Run `SHOTS=<dir> node tests/check.js` to produce screenshots of all pages, the six detail pages and the open mobile menu at 1280 and 390 wide, and review them against the Notion story and the Figma node descriptions.
passed: SHOTS=/state/artifacts/shots node tests/check.js passed (all pages, six detail pages, open menu at 1280 and 360). 390 wide shots (features, live-boards, audit-log, open menu) came from /state/artifacts/shots390.js. Reviewed the desktop and open-menu shots against the Notion story and Figma frame 8-2; the mobile Figma frames were not inspected.

Frontend verification: captured
Served the real site in headless Chromium and captured the Live boards detail page at 1280 (breadcrumb, board illustration, steps, accordion, related cards, CTA) and at 390 with the mobile menu open and the sticky Join bar visible.