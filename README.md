# Orbit beta signup card

Four static pages (`index.html`, `features.html`, `pricing.html`, `join.html`) sharing one header and `styles.css`; `script.js` powers the signup card on `join.html`. No build step or dependencies.

Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000 (signup card at `/join.html`).

The page only validates the email and shows a message; nothing is sent anywhere.
Free addresses (`@gmail.com`, `@yahoo.com`, `@hotmail.com`) are rejected.

Sources: Notion "Orbit beta signup card — requirements" (ORBIT-REQ-7) and Figma "Orbit beta signup card" (node 1:2).

## Tests

- `node --test tests/validate.test.js` — unit tests for `validateEmail`.
- `node tests/e2e.test.js` — browser test of the signup card (needs Playwright and the site served on port 8000).
- `node tests/check.js` — site-wide checks: header, tokens, links, grids, overflow, join form (needs Playwright; serves the repo itself).
