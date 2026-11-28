- `node --test tests/validate.test.js`: 4 of 4 pass.
- `NODE_PATH=$(npm root -g) SHOTS=/state/artifacts node tests/check.js`: ALL PASSED. It covers the tokens, no hardcoded hex outside :root, console errors, 360px overflow, header consistency, active links, Join and mailto hrefs, internal links, the 3x2 features grid, three plans, and the join form cases.
- `python3 -m http.server 8000` plus `node tests/e2e.test.js`: "e2e ok".
- No HTML validator (tidy, vnu) is installed, so HTML validity was not checked.

1. First, check what the base repo contains and whether any of the four pages already exist (expected: nothing).
passed: The base repo had no pages. Before the merge it was a single standalone signup card (index.html, styles.css, script.js). The three other pages did not exist.

2. Serve the directory with python3 -m http.server and open each page in headless Chromium. Check for console errors and take screenshots at 1280px and 360px widths.
passed: tests/check.js served the repo and opened all four pages in headless Chromium at 1280px and 360px. There were no console errors. Screenshots are saved in /state/artifacts.

3. Run the automated check script for header consistency, active link, join/mailto hrefs, token values and the card counts.
passed: node tests/check.js printed ALL PASSED. It covers the header, active link, join and mailto hrefs, token values, the 6 feature cards and the 3 plans.

4. In headless Chromium at 360px, assert document.documentElement.scrollWidth <= innerWidth on all four pages.
passed: check.js asserted scrollWidth <= innerWidth at 360px on all four pages, and all passed. e2e.test.js also checks join.html at 360px.

5. Exercise the join form in headless Chromium: an empty value, an invalid format, a free-mail address and a valid work email, and confirm the expected error or success messages.
passed: check.js and e2e.test.js exercised the form with an empty value, 'not-an-email', gmail/yahoo/hotmail addresses and jo@acme.io. They got the expected error messages and the success message. validate.test.js passed 4 of 4.

6. Check HTML validity with a local validator if one is available, and check that all internal links resolve.
passed: No local HTML validator is installed, so validity was not checked. check.js confirmed that every internal href on all four pages resolves to one of the four pages.

Frontend verification: captured
Served the site locally and captured all four pages at 1280px and 360px, plus the join success state, in headless Chromium.