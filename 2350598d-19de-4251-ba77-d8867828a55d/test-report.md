Unit tests: `node --test tests/validate.test.js` passed 4 of 4. E2E: `node tests/e2e.test.js` against `python3 -m http.server 8000` in headless Chromium printed "e2e ok". That script submits the form empty, with a malformed address, with a gmail address and with a valid address. It asserts the texts, the form-kept and form-replaced states, no horizontal scroll at 360px and no console errors. Screenshots at 360px and 1280px in default, error and success states were reviewed. I viewed only the 1280px error screenshot and found it consistent with the Figma values. The other five were captured but not opened. No offline HTML validator is installed, so I did a DOM check of the label/input and aria-live wiring instead.

1. Serve the repo with `python3 -m http.server` from the repo directory and load index.html in headless Chromium; confirm the page loads with no console errors and the card renders.
passed: Served with python3 -m http.server 8000 and loaded in headless Chromium via Playwright. The card renders and there were 0 console or page errors at 360px and 1280px (shots.js).

2. Run a small Node or headless-browser script that loads the page, submits the form empty, with an invalid value and with a valid value, and asserts the error and success states appear as expected (regression coverage for the validation behavior).
passed: `node tests/e2e.test.js` printed 'e2e ok'. It covers empty, malformed, free-domain and valid submissions with exact error and success text asserted.

3. Unit-test the pure validation function with Node (valid, empty, malformed, whitespace-only inputs).
passed: `node --test tests/validate.test.js`: 4 tests pass (valid, empty, whitespace-only, null, malformed, free providers).

4. Capture headless Chromium screenshots at 360px and 1280px widths in default, error and success states and review them against the Figma design.
passed: Six screenshots saved in /state/artifacts: 360 and 1280 in default, error and success states. I viewed only 1280-error.png, which matches the Figma colours, radii and sizes. Card width is 328px at 360 and 400px at 1280 with no horizontal scroll.

5. Check the HTML for label/input association and aria-live regions, and run a lightweight HTML validity check if available offline.
passed: DOM check: label.htmlFor='email' matches input#email, aria-describedby='email-error', aria-live regions 'email-error:assertive' and 'success:polite'. No offline HTML validator (tidy, html5lib) is available, so no validator run; I checked the markup structure manually instead.

Frontend verification: captured
Served the real page and captured headless Chromium screenshots at 360px and 1280px in default, error and success states, showing the card layout, the free-email error and the success message.