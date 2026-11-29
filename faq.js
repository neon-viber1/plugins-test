(function () {
  'use strict';
  var F = window.FAQ;
  var list = document.getElementById('faq-list');
  var search = document.getElementById('faq-search');
  var status = document.getElementById('faq-status');
  var empty = document.getElementById('faq-empty');

  var rows = F.ITEMS.map(function (item) {
    var d = document.createElement('details');
    d.className = 'faq-item';
    var s = document.createElement('summary');
    s.textContent = item.q;
    var p = document.createElement('p');
    p.textContent = item.a;
    d.appendChild(s);
    d.appendChild(p);
    list.appendChild(d);
    return { item: item, node: d };
  });

  function update() {
    var n = 0;
    rows.forEach(function (r) {
      var show = F.matches(r.item, search.value);
      r.node.hidden = !show;
      if (show) n++;
    });
    status.textContent = F.countLabel(n);
    empty.hidden = n !== 0;
  }
  search.addEventListener('input', update);
  update();
})();
