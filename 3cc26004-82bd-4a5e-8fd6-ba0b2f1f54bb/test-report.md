Base check: python3 -m http.server returned 404 for /customers.html and no page contained a Customers link. node --test (5 files): 27 pass, 0 fail. node tests/customers.e2e.test.js with SHOTS at 1280 and 390: ALL PASSED. node tests/check.js: ALL PASSED. node tests/changelog.e2e.test.js: ALL PASSED. node tests/demo.e2e.test.js: first run failed because its header assertion didn't include Customers; I updated that expectation, and it now passes. Figma comparison not done (rate limited).

1. Check first: open the base revision's header and ask whether a Customers link or customers.html already exists (the expectation is that neither does). Confirm by serving the repo with python3 -m http.server and requesting /customers.html, then record the response the caller actually gets.
passed: At base, served with python3 -m http.server and curl localhost:8765/customers.html returned HTTP 404 (Error response page); grep -c customers over all html files gave 0 in each; no Customers link in any header.

2. node --test tests/validate.test.js tests/features-data.test.js tests/demo.test.js tests/changelog-data.test.js tests/customers-data.test.js
passed: node --test tests/validate.test.js tests/features-data.test.js tests/demo.test.js tests/changelog-data.test.js tests/customers-data.test.js: tests 27, pass 27, fail 0.

3. node tests/customers.e2e.test.js with SHOTS=<dir> in headless Chromium at 1280 and 390, saving screenshots of the page for the PR.
passed: SHOTS=/state/artifacts/shots node tests/customers.e2e.test.js printed 'customers e2e: ALL PASSED' at 1280 and 390; screenshots customers-all-1280/390.png and customers-healthcare-1280/390.png saved.

4. node tests/check.js (header identical across pages, no hex colours outside :root, links resolve, no overflow, no console errors)
passed: node tests/check.js printed ALL PASSED (header identical across 8 pages incl. customers.html, no hex outside :root, links resolve, no overflow at 1280/360, no console errors).

5. node tests/changelog.e2e.test.js and node tests/demo.e2e.test.js to confirm there are no regressions from the header change.
passed: node tests/changelog.e2e.test.js: ALL PASSED. node tests/demo.e2e.test.js: initially failed on its header-list assertion, which lacked Customers; after updating that expectation it printed 'demo e2e: ALL PASSED'.

Frontend verification: captured
Served the real static site in headless Chromium and captured customers.html at 1280 and 390, unfiltered and with the Healthcare filter, plus a mobile menu check. Not compared against Figma, which was rate limited.