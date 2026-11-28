Ran `NODE_PATH=/usr/local/lib/node_modules SHOTS=/state/artifacts/shots node tests/check.js`, which starts its own static server and uses the preinstalled headless Chromium. All 76 assertions passed, with no console errors on any page at 1280px or 360px. The assertions cover the header, active link, hrefs, tokens, card counts, overflow and the join form. Screenshots of every page at both widths were captured and the pricing and 360px home shots were viewed. I did not compare the screenshots pixel by pixel against the Figma frames. Fonts fall back to system sans-serif because Inter is not installed in the worker. HTML validity was checked only for tag balance (no tidy/vnu available) and passed; the 76 assertions also cover internal links. The base repo was confirmed empty first.

1. First, check what the base repo contains and whether any of the four pages already exist (expected: nothing).
passed: At base, `git ls-files` printed nothing and `ls -la` showed only .git, so none of the four pages existed.

2. Serve the directory with python3 -m http.server and open each page in headless Chromium. Check for console errors and take screenshots at 1280px and 360px widths.
passed: The Node check script served the repo over local HTTP, opened all 4 pages in headless Chromium at 1280px and 360px and found no console or page errors. Screenshots are in /state/artifacts/shots. Used a Node static server instead of python3 -m http.server.

3. Run the automated check script for header consistency, active link, join/mailto hrefs, token values and the card counts.
passed: tests/check.js passed on the seven token hex values, no hardcoded hex outside :root, identical header on all pages, one active link per page in the primary colour, every Join the beta href equal to join.html, the Contact sales mailto link, 6 feature cards in 2 rows, and 3 plans with the Team badge and 2px border. Log: /state/artifacts/check.log, 76 PASS, ALL PASSED.

4. In headless Chromium at 360px, assert document.documentElement.scrollWidth <= innerWidth on all four pages.
passed: At a 360px viewport the check asserted documentElement.scrollWidth <= innerWidth on index, features, pricing and join. All passed.

5. Exercise the join form in headless Chromium: an empty value, an invalid format, a free-mail address and a valid work email, and confirm the expected error or success messages.
passed: On join.html in Chromium: an empty value showed an error and kept the form; 'not-an-email' showed 'Please enter a valid email address.'; a@gmail.com, a@yahoo.com and a@hotmail.com each showed 'Please use your work email.' and kept the form; jo@acme.io replaced the form with "Thanks! We'll email you within 2 business days."

6. Check HTML validity with a local validator if one is available, and check that all internal links resolve.
passed: No local HTML validator was available (tidy and vnu not found). Checked tag balance with Python html.parser: all four files balanced (/state/artifacts/html-validity.log). Every internal href on every page resolved to one of the four pages in tests/check.js.

Frontend verification: captured
Served the real pages locally, exercised them in headless Chromium and captured screenshots of all four pages at 1280px and 360px. Also captured the join success state.