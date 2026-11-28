# Orbit beta signup card

A static page: `index.html`, `styles.css`, `script.js`. No build step or dependencies.

Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000.

The page only validates the email and shows a message; nothing is sent anywhere.
Free addresses (`@gmail.com`, `@yahoo.com`, `@hotmail.com`) are rejected.

Sources: Notion "Orbit beta signup card — requirements" (ORBIT-REQ-7) and Figma "Orbit beta signup card" (node 1:2).

## Tests

- `node --test tests/validate.test.js` — unit tests for `validateEmail`.
- `node tests/e2e.test.js` — browser test (needs Playwright and the page served on port 8000).
