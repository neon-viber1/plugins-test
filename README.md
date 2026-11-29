# Orbit beta signup card

Static pages (`index.html`, `features.html`, `feature.html`, `demo.html`, `pricing.html`, `join.html`, `changelog.html`) sharing one header and `styles.css`; `script.js` powers the signup card on `join.html` and `demo.js` the board on `demo.html`. No build step or dependencies.

- `feature.html?f=<slug>` shows one feature (for example `feature.html?f=live-boards`). Content lives in `features-data.js`; adding a feature means adding one entry there. `feature.js` renders it.
- `nav.js` powers the Menu button in the header below 640px (Escape and choosing a link close it).
- `demo.html` is the interactive demo board (ORBIT-SITE-REQ-22): move cards with buttons, run smart triage, reset. `demo.js` renders it and keeps the board in `localStorage`.
- `changelog.html` lists what shipped in the beta (ORBIT-SITE-REQ-23): month list, All/New/Improved/Fixed filter chips, Subscribe link to `join.html`. Entries live in `changelog-data.js`; adding an update means adding one line there. `changelog.js` renders it. It is linked from the home page ("See what's new"), not from the header.

Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000 (signup card at `/join.html`).

The page only validates the email and shows a message; nothing is sent anywhere.
Free addresses (`@gmail.com`, `@yahoo.com`, `@hotmail.com`) are rejected.

Sources: Notion "Orbit beta signup card — requirements" (ORBIT-REQ-7) and Figma "Orbit beta signup card" (node 1:2).

## Tests

- `node --test tests/validate.test.js tests/features-data.test.js tests/demo.test.js tests/changelog-data.test.js` — unit tests for `validateEmail`, the feature data and the demo board and changelog data (moving, triage, counts, saved board).
- `node tests/demo.e2e.test.js` — browser test of the demo page (needs Playwright; serves the repo itself).
- `node tests/changelog.e2e.test.js` — browser test of the changelog page and the home page link (needs Playwright; serves the repo itself; `SHOTS=<dir>` saves screenshots).
- `node tests/e2e.test.js` — browser test of the signup card (needs Playwright and the site served on port 8000).
- `node tests/check.js` — site-wide checks: header, tokens, links, grids, overflow, feature detail pages, mobile menu, join form (needs Playwright; serves the repo itself).
