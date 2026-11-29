(function () {
  'use strict';
  var D = window.CustomersData;
  var chips = document.getElementById('chips');
  var list = document.getElementById('stories');
  var status = document.getElementById('customers-status');
  var current = 'All';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function render() {
    var shown = D.filterStories(D.STORIES, current);
    list.textContent = '';
    shown.forEach(function (s) {
      var card = el('article', 'card story');
      var head = el('div', 'story-head');
      var avatar = el('span', 'avatar', D.initials(s.company));
      avatar.setAttribute('aria-hidden', 'true');
      head.appendChild(avatar);
      var who = el('div', 'story-who');
      who.appendChild(el('h2', null, s.company));
      who.appendChild(el('p', 'story-meta', s.industry + ' · ' + s.size + ' people'));
      head.appendChild(who);
      card.appendChild(head);
      card.appendChild(el('p', 'story-metric', s.metric));
      card.appendChild(el('p', 'story-result', s.result));
      var bq = el('blockquote', 'story-quote');
      bq.appendChild(el('p', null, '“' + s.quote + '”'));
      var foot = el('footer', null);
      foot.appendChild(document.createTextNode('— '));
      foot.appendChild(el('cite', null, s.person));
      foot.appendChild(document.createTextNode(', ' + s.role));
      bq.appendChild(foot);
      card.appendChild(bq);
      list.appendChild(card);
    });
    status.textContent = D.countLabel(shown.length);
  }

  D.INDUSTRIES.forEach(function (name) {
    var b = el('button', 'chip', name);
    b.type = 'button';
    b.setAttribute('aria-pressed', name === current ? 'true' : 'false');
    b.addEventListener('click', function () {
      current = name;
      Array.prototype.forEach.call(chips.children, function (c) {
        c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
      });
      render();
    });
    chips.appendChild(b);
  });
  render();
})();
