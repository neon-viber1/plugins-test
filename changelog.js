(function () {
  'use strict';
  var D = window.ChangelogData;
  var chips = document.getElementById('chips');
  var list = document.getElementById('entries');
  var months = document.getElementById('month-links');
  var status = document.getElementById('changelog-status');
  var current = 'All';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function render() {
    var groups = D.groupByMonth(D.CHANGELOG, current);
    list.textContent = '';
    months.textContent = '';
    var count = 0;
    groups.forEach(function (g) {
      var a = el('a', null, g.month);
      a.href = '#' + g.id;
      months.appendChild(a);
      var section = el('section', 'cl-month');
      section.id = g.id;
      section.appendChild(el('h2', null, g.month));
      g.entries.forEach(function (e) {
        count++;
        var card = el('article', 'card cl-entry');
        var meta = el('div', 'cl-meta');
        meta.appendChild(el('span', 'cl-tag cl-tag-' + e.tag.toLowerCase(), e.tag));
        meta.appendChild(el('span', 'cl-date', e.date));
        card.appendChild(meta);
        card.appendChild(el('h3', null, e.title));
        card.appendChild(el('p', null, e.text));
        section.appendChild(card);
      });
      list.appendChild(section);
    });
    status.textContent = 'Showing ' + count + (count === 1 ? ' update' : ' updates');
  }

  D.TAGS.forEach(function (tag) {
    var b = el('button', 'chip', tag);
    b.type = 'button';
    b.setAttribute('aria-pressed', tag === current ? 'true' : 'false');
    b.addEventListener('click', function () {
      current = tag;
      Array.prototype.forEach.call(chips.children, function (c) {
        c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
      });
      render();
    });
    chips.appendChild(b);
  });
  render();
})();
