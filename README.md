# Orbit beta signup card

Static pages (`index.html`, `features.html`, `feature.html`, `demo.html`, `customers.html`, `pricing.html`, `join.html`, `changelog.html`, `faq.html`) sharing one header and `styles.css`; `script.js` powers the signup card on `join.html` and `demo.js` the board on `demo.html`. No build step or dependencies.

- `feature.html?f=<slug>` shows one feature (for example `feature.html?f=live-boards`). Content lives in `features-data.js`; adding a feature means adding one entry there. `feature.js` renders it.
- `nav.js` powers the Menu button in the header below 640px (Escape and choosing a link close it).
- `demo.html` is the interactive demo board (ORBIT-SITE-REQ-22): move cards with buttons, run smart triage, reset. `demo.js` renders it and keeps the board in `localStorage`.
- `changelog.html` lists what shipped in the beta (ORBIT-SITE-REQ-23): month list, All/New/Improved/Fixed filter chips, Subscribe link to `join.html`. Entries live in `changelog-data.js`; adding an update means adding one line there. `changelog.js` renders it. It is linked from the home page ("See what's new"), not from the header.
- `customers.html` lists the approved customer stories (ORBIT-SITE-REQ-24, BR-WEB-1..9): industry filter chips (All/Logistics/Healthcare/Design), initials avatars (no logos or photos), Apply to join link to `join.html?ref=stories`. Stories live in `customers-data.js` and only customers who approved publication belong there; `customers.js` renders it. The Customers link sits between Demo and Pricing in the shared header on every page.
- `faq.html` is the FAQ (BR-WEB-10..15): six questions as `details` elements (all closed), a search box that filters on question and answer text with a polite live count and a "No questions match your search." message, and a "Still have questions?" link to `join.html?ref=faq`. Questions live in `faq-data.js`; `faq.js` renders it. Every page has a footer with an "FAQ" link; FAQ is not in the header.

Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000 (signup card at `/join.html`).

The page only validates the email and shows a message; nothing is sent anywhere.
Free addresses (`@gmail.com`, `@yahoo.com`, `@hotmail.com`) are rejected.

Sources: Notion "Orbit beta signup card — requirements" (ORBIT-REQ-7) and Figma "Orbit beta signup card" (node 1:2).

## Tests

- `node --test tests/validate.test.js tests/features-data.test.js tests/demo.test.js tests/changelog-data.test.js tests/customers-data.test.js tests/faq-data.test.js` — unit tests for `validateEmail`, the feature data, the demo board, changelog data and customer stories (moving, triage, counts, saved board).
- `node --test tests/tidewater-create.test.js` — unit tests for `tidewater-create.js`, which validates a new Tidewater equipment record (RULE-C-1 to C-5, high-value warning). It only validates; it does not save.
- `node --test tests/tidewater-loans.test.js` — unit tests for `tidewater-loans.js`, the loan and status rules for updating a Tidewater equipment record (RULE-U-1, RULE-U-2): status changes, check out, loan length and extensions. It only decides; it does not save.
- `node --test tests/tidewater-removal.test.js` — unit tests for `tidewater-removal.js`, which decides who may delete, retire or restore a Tidewater equipment record (RULE-D-1 to D-3). Today's date and the user's role are passed in; it only decides, it does not delete or save.
- `node --test tests/parcel-checks.test.js` — unit tests for `parcel-checks.js`, which checks a parcel's label (`PX-` followed by exactly 7 digits), its weight (40 g to 31250 g inclusive; only the label message is reported when both are wrong) and a status change (`received` → `sorted` → `in_transit` → `delivered`, or `in_transit` → `returned`). A refusal comes with an exact message. It only checks; it does not save or send, and no page uses it.
- `node tests/demo.e2e.test.js` — browser test of the demo page (needs Playwright; serves the repo itself).
- `node tests/changelog.e2e.test.js` — browser test of the changelog page and the home page link (needs Playwright; serves the repo itself; `SHOTS=<dir>` saves screenshots).
- `node tests/customers.e2e.test.js` — browser test of the customer stories page (needs Playwright; serves the repo itself; `SHOTS=<dir>` saves screenshots).
- `node tests/faq.e2e.test.js` — browser test of the FAQ page and the footer link on every page (needs Playwright; serves the repo itself; `SHOTS=<dir>` saves screenshots).
- `node tests/e2e.test.js` — browser test of the signup card (needs Playwright and the site served on port 8000).
- `node tests/check.js` — site-wide checks: header, tokens, links, grids, overflow, feature detail pages, mobile menu, join form (needs Playwright; serves the repo itself).
