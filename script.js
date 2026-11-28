(function (root) {
  'use strict';

  var FREE_DOMAINS = ['@gmail.com', '@yahoo.com', '@hotmail.com'];
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Returns an error message, or '' when the address is acceptable.
  function validateEmail(value) {
    var email = String(value == null ? '' : value).trim().toLowerCase();
    if (email === '') return 'Please enter your work email.';
    if (!EMAIL_PATTERN.test(email)) return 'Please enter a valid email address.';
    for (var i = 0; i < FREE_DOMAINS.length; i++) {
      if (email.slice(-FREE_DOMAINS[i].length) === FREE_DOMAINS[i]) {
        return 'Please use your work email.';
      }
    }
    return '';
  }

  root.validateEmail = validateEmail;
  if (typeof module !== 'undefined' && module.exports) module.exports = { validateEmail: validateEmail };

  if (typeof document === 'undefined') return;
  var form = document.getElementById('signup-form');
  if (!form) return;
  var input = document.getElementById('email');
  var errorEl = document.getElementById('email-error');
  var success = document.getElementById('success');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var message = validateEmail(input.value);
    errorEl.textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
})(typeof window !== 'undefined' ? window : globalThis);
