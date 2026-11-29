All five required checks ran and passed. Unit tests: 22 passed, 0 failed. tests/changelog.e2e.test.js passed, covering chips, keyboard use, hidden months, link targets, home link, 1280 and 390 widths and no console errors. tests/demo.e2e.test.js passed. tests/check.js printed ALL PASSED with changelog.html included. Screenshots at 1280 and 390 were captured and reviewed against the desktop Figma frame.

1. First check (question to confirm or refute): at the base revision, serve the repo with python3 -m http.server and check whether changelog.html returns 404 and whether index.html lacks a link to changelog.html.
passed: Base revision served with python3 -m http.server: curl localhost:8123/changelog.html returned 404; index.html contained 0 matches for 'changelog' or "what's new". Both parts of the question confirmed.

2. node --test tests/validate.test.js tests/features-data.test.js tests/demo.test.js tests/changelog-data.test.js
passed: node --test tests/validate.test.js tests/features-data.test.js tests/demo.test.js tests/changelog-data.test.js: 22 tests, 22 pass, 0 fail.

3. node tests/changelog.e2e.test.js (headless Chromium via Playwright)
passed: node tests/changelog.e2e.test.js printed 'changelog e2e: ALL PASSED' in headless Chromium.

4. node tests/demo.e2e.test.js and node tests/check.js, to confirm the shared header, tokens, links and overflow checks pass across all pages including changelog.html
passed: node tests/demo.e2e.test.js printed 'demo e2e: ALL PASSED'. node tests/check.js printed ALL PASSED with no FAIL lines, including 16 changelog lines (header identical across pages, tokens, links, no overflow, no console errors).

5. Run the Playwright script with SHOTS set to capture changelog.html screenshots at 1280 and 390 (all chips, a filtered state that hides a month) for the PR, and review them against the layout described in the story.
passed: SHOTS=/state/artifacts node tests/changelog.e2e.test.js saved changelog-all-1280.png, changelog-fixed-1280.png, changelog-all-390.png and changelog-improved-390.png. I viewed the 1280 all-entries and 390 Improved-filter shots. They match the desktop frame (month list beside 880px entries, tag colours, right-aligned dates), the filtered state hides no sections wrongly, and the 390 layout is single column. The mobile frame was unreadable, so that layout is inferred.

Frontend verification: captured
Served the real static site and captured changelog.html screenshots at 1280 and 390 (unfiltered and filtered), exercised through the Playwright e2e test.