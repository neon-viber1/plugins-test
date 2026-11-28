(function () {
  'use strict';
  var data = window.FEATURES;
  var slug = new URLSearchParams(location.search).get('f');
  var feature = slug && Object.prototype.hasOwnProperty.call(data, slug) ? data[slug] : null;
  var root = document.getElementById('feature-root');

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function link(href, className, text) {
    var a = el('a', className, text);
    a.setAttribute('href', href);
    return a;
  }

  if (!feature) {
    var message = "We couldn't find that feature";
    document.title = message;
    root.classList.add('not-found');
    root.appendChild(el('h1', null, message));
    root.appendChild(link('features.html', 'btn btn-outline', 'Back to Features'));
    return;
  }

  document.title = feature.title + ' · Orbit';

  var crumbs = el('nav', 'breadcrumb');
  crumbs.setAttribute('aria-label', 'Breadcrumb');
  crumbs.appendChild(link('features.html', null, 'Features'));
  crumbs.appendChild(el('span', null, '/'));
  var current = el('span', null, feature.title);
  current.setAttribute('aria-current', 'page');
  crumbs.appendChild(current);
  root.appendChild(crumbs);

  // Hero with a board illustration drawn in CSS
  var hero = el('section', 'detail-hero');
  var text = el('div', 'hero-text');
  text.appendChild(el('span', 'badge', 'Feature'));
  text.appendChild(el('h1', null, feature.title));
  text.appendChild(el('p', 'lead', feature.lead));
  hero.appendChild(text);
  var art = el('div', 'board-art');
  art.setAttribute('aria-hidden', 'true');
  [['To do', 3, 'col-todo'], ['Doing', 2, 'col-doing'], ['Done', 1, 'col-done']].forEach(function (c) {
    var col = el('div', 'board-col ' + c[2]);
    col.appendChild(el('span', 'board-label', c[0]));
    for (var i = 0; i < c[1]; i++) col.appendChild(el('span', 'board-card'));
    art.appendChild(col);
  });
  hero.appendChild(art);
  root.appendChild(hero);

  // Steps
  var how = el('section', 'detail-section');
  how.appendChild(el('h2', null, 'How it works'));
  var steps = el('ol', 'steps');
  feature.steps.forEach(function (s, i) {
    var li = el('li', 'card step');
    li.appendChild(el('span', 'step-number', String(i + 1)));
    li.appendChild(el('h3', null, s.title));
    li.appendChild(el('p', null, s.text));
    steps.appendChild(li);
  });
  how.appendChild(steps);
  root.appendChild(how);

  // Questions accordion
  var faq = el('section', 'detail-section');
  faq.appendChild(el('h2', null, 'Questions'));
  var rows = [];
  function open(index) {
    rows.forEach(function (r, i) {
      var isOpen = i === index;
      r.button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      r.icon.textContent = isOpen ? '−' : '+';
      r.panel.hidden = !isOpen;
    });
  }
  feature.questions.forEach(function (q, i) {
    var row = el('div', 'faq-row');
    var button = el('button', 'faq-question');
    button.type = 'button';
    button.id = 'faq-q' + i;
    button.setAttribute('aria-controls', 'faq-a' + i);
    button.appendChild(el('span', null, q.question));
    var icon = el('span', 'faq-icon');
    icon.setAttribute('aria-hidden', 'true');
    button.appendChild(icon);
    var panel = el('div', 'faq-answer', q.answer);
    panel.id = 'faq-a' + i;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', button.id);
    row.appendChild(button);
    row.appendChild(panel);
    faq.appendChild(row);
    rows.push({ button: button, icon: icon, panel: panel });
    button.addEventListener('click', function () {
      open(button.getAttribute('aria-expanded') === 'true' ? -1 : i);
    });
  });
  open(0);
  root.appendChild(faq);

  // Related features
  var rel = el('section', 'detail-section');
  rel.appendChild(el('h2', null, 'Related features'));
  var relRow = el('div', 'related-row');
  feature.related.forEach(function (s) {
    var f = data[s];
    if (!f) return;
    var a = link('feature.html?f=' + encodeURIComponent(s), 'card related');
    a.appendChild(el('h3', null, f.title));
    a.appendChild(el('p', null, f.lead));
    a.appendChild(el('span', 'more', 'Learn more →'));
    relRow.appendChild(a);
  });
  rel.appendChild(relRow);
  root.appendChild(rel);

  // Call to action
  var cta = el('section', 'cta-band');
  cta.appendChild(el('h2', null, 'Try ' + feature.title + ' in the beta'));
  cta.appendChild(link('join.html', 'btn', 'Join the beta'));
  root.appendChild(cta);

  // Sticky bar for small screens
  var bar = el('div', 'sticky-join');
  bar.appendChild(link('join.html', 'btn btn-primary', 'Join the beta'));
  document.body.appendChild(bar);
  document.body.classList.add('has-sticky-join');
})();
