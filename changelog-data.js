(function (root) {
  'use strict';

  // One entry per line, newest first. Adding an update only needs a new line here.
  var CHANGELOG = [
    { month: 'November 2026', tag: 'New', title: 'Smart triage for email requests', text: 'Forward a shared inbox to a board and Orbit labels each request.', date: 'Nov 24' },
    { month: 'November 2026', tag: 'Improved', title: 'Faster board loading', text: 'Large boards open about twice as fast.', date: 'Nov 12' },
    { month: 'November 2026', tag: 'Fixed', title: 'Export kept hidden columns', text: 'CSV exports now leave out columns you hid.', date: 'Nov 3' },
    { month: 'October 2026', tag: 'New', title: 'Release notes drafts', text: 'Pick the shipped cards and Orbit drafts the notes.', date: 'Oct 20' },
    { month: 'October 2026', tag: 'Improved', title: 'Clearer audit log filters', text: 'Filter the log by person, card and date at once.', date: 'Oct 9' },
    { month: 'October 2026', tag: 'Fixed', title: 'Due dates in other time zones', text: 'Due dates no longer shift a day for distant teammates.', date: 'Oct 2' }
  ];
  var TAGS = ['All', 'New', 'Improved', 'Fixed'];

  function monthId(month) { return String(month).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  // Months keep the order they first appear in; months with no matching entry are dropped.
  function groupByMonth(entries, tag) {
    var groups = [];
    entries.forEach(function (e) {
      if (tag && tag !== 'All' && e.tag !== tag) return;
      var g = groups.filter(function (x) { return x.month === e.month; })[0];
      if (!g) { g = { month: e.month, id: monthId(e.month), entries: [] }; groups.push(g); }
      g.entries.push(e);
    });
    return groups;
  }

  var api = { CHANGELOG: CHANGELOG, TAGS: TAGS, monthId: monthId, groupByMonth: groupByMonth };
  root.CHANGELOG = CHANGELOG;
  root.ChangelogData = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
