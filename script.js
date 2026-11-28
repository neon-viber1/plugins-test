(function () {
  var form = document.getElementById('signup-form');
  var input = document.getElementById('email');
  var error = document.getElementById('email-error');
  var success = document.getElementById('signup-success');
  var FREE = ['@gmail.com', '@yahoo.com', '@hotmail.com'];

  function validate(value) {
    var v = value.trim().toLowerCase();
    if (!v || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      return 'Please enter a valid email address.';
    }
    for (var i = 0; i < FREE.length; i++) {
      if (v.slice(-FREE[i].length) === FREE[i]) return 'Please use your work email.';
    }
    return '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = validate(input.value);
    if (msg) {
      error.textContent = msg;
      error.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      return;
    }
    form.hidden = true;
    success.hidden = false;
  });
})();
