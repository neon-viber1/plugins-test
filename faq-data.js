(function (root) {
  'use strict';

  // Exactly six questions, in this order (BR-WEB-11).
  var ITEMS = [
    { q: 'Is Orbit free during the beta?', a: 'Yes. Every beta team uses the Team plan free until the beta ends.' },
    { q: 'How many people can join a board?', a: 'Up to 50 people per board during the beta.' },
    { q: 'Can I import from Trello?', a: 'Yes. Import a Trello board as JSON from Settings, then Import.' },
    { q: 'Where is my data stored?', a: 'In the EU, in Frankfurt.' },
    { q: 'Can I export my data?', a: 'Yes. Export any board as CSV or JSON at any time.' },
    { q: 'How do I leave the beta?', a: 'Email beta@orbit.example and we delete your workspace within 30 days.' }
  ];

  function matches(item, query) {
    var q = String(query || '').trim().toLowerCase();
    if (!q) return true;
    return (item.q + ' ' + item.a).toLowerCase().indexOf(q) !== -1;
  }
  function countLabel(n) { return n + (n === 1 ? ' question' : ' questions'); }

  var api = { ITEMS: ITEMS, matches: matches, countLabel: countLabel };
  root.FAQ = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
