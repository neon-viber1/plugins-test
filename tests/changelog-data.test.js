const test = require('node:test');
const assert = require('node:assert');
const C = require('../changelog-data.js');

test('six entries, newest first', () => {
  assert.strictEqual(C.CHANGELOG.length, 6);
  assert.deepStrictEqual(C.CHANGELOG.map(e => e.title), ['Smart triage for email requests', 'Faster board loading', 'Export kept hidden columns', 'Release notes drafts', 'Clearer audit log filters', 'Due dates in other time zones']);
  assert.deepStrictEqual(C.CHANGELOG.map(e => e.tag), ['New', 'Improved', 'Fixed', 'New', 'Improved', 'Fixed']);
});

test('groupByMonth keeps month order and supports All', () => {
  const g = C.groupByMonth(C.CHANGELOG, 'All');
  assert.deepStrictEqual(g.map(x => x.month), ['November 2026', 'October 2026']);
  assert.deepStrictEqual(g.map(x => x.id), ['november-2026', 'october-2026']);
  assert.deepStrictEqual(g.map(x => x.entries.length), [3, 3]);
  assert.deepStrictEqual(C.groupByMonth(C.CHANGELOG), g);
});

test('groupByMonth filters by each tag', () => {
  for (const tag of ['New', 'Improved', 'Fixed']) {
    const g = C.groupByMonth(C.CHANGELOG, tag);
    assert.strictEqual(g.length, 2);
    g.forEach(m => { assert.strictEqual(m.entries.length, 1); assert.strictEqual(m.entries[0].tag, tag); });
  }
});

test('months with no matching entries are dropped', () => {
  const data = [{ month: 'B 1', tag: 'New' }, { month: 'A 2', tag: 'Fixed' }];
  assert.deepStrictEqual(C.groupByMonth(data, 'Fixed').map(m => m.month), ['A 2']);
  assert.deepStrictEqual(C.groupByMonth(data, 'Improved'), []);
});
