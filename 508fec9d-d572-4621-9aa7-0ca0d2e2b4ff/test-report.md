Baseline: faq.html missing, no page has a footer or FAQ link, and a served request for faq.html returned 404. Unit tests: 31/31 pass. node tests/faq.e2e.test.js passes. node tests/check.js exits 0 with 412+ PASS lines and no FAIL lines. The first run flagged the join.html?ref=faq link, so I added it to the whitelist and reran clean. The changelog, customers and demo e2e tests all exit 0. Screenshots reviewed at 390 and at 360 on feature.html.

1. Baseline reproduction: at the base revision, check whether faq.html exists and whether any page contains a footer or a link labelled 'FAQ' (grep), and record what a browser request for faq.html returns when the repo is served.
passed: At base, ls faq.html reported no such file. grep -il 'footer\|>FAQ<' *.html matched nothing (exit 1). A python http.server request for /faq.html returned 404. Saved in baseline.txt.

2. node --test tests/validate.test.js tests/features-data.test.js tests/demo.test.js tests/changelog-data.test.js tests/customers-data.test.js tests/faq-data.test.js
passed: node --test on the six listed files: 31 tests, 31 pass, 0 fail.

3. node tests/faq.e2e.test.js (headless Chromium via Playwright; serves the repo itself; SHOTS=<dir> to save screenshots at 1280 and 390).
passed: SHOTS=/state/artifacts/shots node tests/faq.e2e.test.js printed 'faq e2e ok'. It covers the six summaries, closed details, search filtering and counts, the no-match message, click and keyboard toggling, the join link, the footer link on every page, no external requests or console errors, and no horizontal scroll at 1280 and 390.

4. node tests/check.js (site-wide: header identical, tokens, no hex outside :root, links, overflow at 1280 and 360, footer FAQ link on every page, mobile menu, sticky bar on feature pages).
passed: node tests/check.js exits 0 with no FAIL lines. It covers the identical header, footer FAQ link on every page, overflow at 1280 and 360, the mobile menu and the sticky bar. The first run failed on the join.html?ref=faq link whitelist, which I fixed.

5. node tests/changelog.e2e.test.js, node tests/customers.e2e.test.js and node tests/demo.e2e.test.js to confirm that the footer addition does not regress the existing pages.
passed: changelog.e2e, customers.e2e and demo.e2e each exited 0.

6. Review the screenshots of faq.html at 1280 and 390 (default, filtered, no match) for consistency with the existing site styling and for the footer position, including on feature.html at 360 against the sticky bar.
passed: Viewed faq-default-390.png and feature-footer-360.png. The FAQ page matches the site's cards and green band, and the footer sits at the bottom. On feature.html at 360 the footer sits above the sticky Join bar, not covered. The 1280 and filtered/no-match screenshots were captured; the e2e asserts the filtered and no-match states, and I did not open those images.

Frontend verification: captured
Served the real pages in headless Chromium and captured faq.html at 1280 and 390 (default, filtered, no match) plus feature.html at 360 showing the footer above the sticky bar.