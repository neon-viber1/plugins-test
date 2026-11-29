After the Figma alignment I re-ran everything. node --test (5 files): 27 pass, 0 fail. node tests/customers.e2e.test.js with SHOTS: ALL PASSED at 1280 and 390, including the new assertions for 352px cards with 48px gaps, 44px avatars, metric size, 3px quote rule, chips on one line on mobile and the full-width Apply button. node tests/check.js: ALL PASSED. node tests/changelog.e2e.test.js: ALL PASSED. node tests/demo.e2e.test.js: ALL PASSED. At base, /customers.html returned 404. The screenshots were visually compared with the Figma frames, and the only visible difference is the system fallback font in place of Inter.

1. Check first: open the base revision's header and ask whether a Customers link or customers.html already exists (the expectation is that neither does). Confirm by serving the repo with python3 -m http.server and requesting /customers.html, then record the response the caller actually gets.
passed: At base, python3 -m http.server returned HTTP 404 for /customers.html and no page header contained a Customers link (grep count 0 in every html file).

2. node --test tests/validate.test.js tests/features-data.test.js tests/demo.test.js tests/changelog-data.test.js tests/customers-data.test.js
passed: node --test tests/validate.test.js tests/features-data.test.js tests/demo.test.js tests/changelog-data.test.js tests/customers-data.test.js: tests 27, pass 27, fail 0.

3. node tests/customers.e2e.test.js with SHOTS=<dir> in headless Chromium at 1280 and 390, saving screenshots of the page for the PR.
passed: SHOTS=/state/artifacts/shots node tests/customers.e2e.test.js printed 'customers e2e: ALL PASSED' at 1280 and 390; four screenshots saved and compared with Figma frames 27-2 and 27-70.

4. node tests/check.js (header identical across pages, no hex colours outside :root, links resolve, no overflow, no console errors)
passed: node tests/check.js printed ALL PASSED (header identical across pages, no hex colours outside :root, links resolve, no overflow, no console errors).

5. node tests/changelog.e2e.test.js and node tests/demo.e2e.test.js to confirm there are no regressions from the header change.
passed: node tests/changelog.e2e.test.js: ALL PASSED. node tests/demo.e2e.test.js: ALL PASSED (its header-list expectation was updated for the Customers link).

Frontend verification: captured
Served the real site in headless Chromium and captured customers.html at 1280 and 390, unfiltered and with the Healthcare filter. Layout was compared with Figma frames 27-2 and 27-70, and the e2e test asserts the frame dimensions.