// Collapses the header links into a Menu button below 640px.
(function () {
  'use strict';
  var header = document.querySelector('.site-header');
  var toggle = header && header.querySelector('.menu-toggle');
  var nav = header && header.querySelector('.site-nav');
  if (!toggle || !nav) return;
  var label = toggle.querySelector('.menu-label');
  var icon = toggle.querySelector('.menu-icon');
  header.classList.add('has-menu');

  function setOpen(open, returnFocus) {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Close' : 'Menu';
    icon.textContent = open ? '✕' : '☰';
    if (!open && returnFocus) toggle.focus();
  }

  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setOpen(false, true);
  });
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setOpen(false);
  });
})();
