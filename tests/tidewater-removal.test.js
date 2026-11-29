const test = require('node:test');
const assert = require('node:assert');
const T = require('../tidewater-removal.js');
const { MESSAGES: M } = T;
const LM = 'Lab manager';
const TODAY = '2026-11-29';

const item = (assetTag, name, status, loansToDate) => ({ assetTag, name, status, loansToDate });
const S = {
  'TW-0107': item('TW-0107', 'Dry bag 20L', 'Available', 4),
  'TW-0202': item('TW-0202', 'Secchi disk', 'On loan', 1),
  'TW-0042': item('TW-0042', 'Handheld GPS unit', 'Available', 9),
  'TW-0180': item('TW-0180', 'Side-scan sonar unit', 'Available', 3),
  'TW-0043': item('TW-0043', 'Multi-parameter water probe', 'On loan', 6),
  'TW-0300': item('TW-0300', 'Rugged field laptop', 'On loan', 5),
  'TW-0201': item('TW-0201', 'Secchi disk', 'Available', 0),
  'TW-0150': item('TW-0150', 'Field tablet 10 inch', 'In repair', 7),
  'TW-0181': item('TW-0181', 'Anchor line 50 m', 'Available', 22),
  'TW-0044': Object.assign(item('TW-0044', 'Handheld GPS unit', 'On loan', 14), { dueOn: '2026-11-20' }),
  'TW-0108': item('TW-0108', 'Life jacket adult L', 'Retired', 11),
  'TW-0151': item('TW-0151', 'Field tablet 10 inch', 'Available', 0)
};

test('RULE-D-1 on loan items (including overdue) cannot be deleted or retired', () => {
  for (const t of ['TW-0202', 'TW-0043', 'TW-0300', 'TW-0044']) {
    assert.strictEqual(T.removalOptions(S[t], LM).action, null, t);
    for (const a of ['Delete', 'Retire']) {
      const r = T.checkRemoval(S[t], LM, a, t);
      assert.strictEqual(r.allowed, false, t + a);
      assert.strictEqual(r.confirmEnabled, false);
      assert.strictEqual(r.message, M.onLoan);
    }
  }
});

test('RULE-D-1 never lent items can be deleted', () => {
  for (const t of ['TW-0201', 'TW-0151']) {
    assert.strictEqual(T.removalOptions(S[t], LM).action, 'Delete', t);
    assert.strictEqual(T.checkRemoval(S[t], LM, 'Delete', t).confirmEnabled, true);
  }
});

test('RULE-D-1 items with loan history can only be retired', () => {
  for (const t of ['TW-0107', 'TW-0042', 'TW-0180', 'TW-0150', 'TW-0181']) {
    assert.strictEqual(T.removalOptions(S[t], LM).action, 'Retire', t);
    assert.strictEqual(T.checkRemoval(S[t], LM, 'Retire', t).confirmEnabled, true, t);
    const d = T.checkRemoval(S[t], LM, 'Delete', t);
    assert.strictEqual(d.allowed, false);
    assert.strictEqual(d.message, M.historyOnly);
    assert.strictEqual(M.historyOnly, 'This item has loan history and can only be retired.');
  }
});

test('RULE-D-1 retired item offers no removal action', () => {
  assert.strictEqual(T.removalOptions(S['TW-0108'], LM).action, null);
  assert.strictEqual(T.checkRemoval(S['TW-0108'], LM, 'Retire', 'TW-0108').allowed, false);
  assert.strictEqual(T.checkRemoval(S['TW-0108'], LM, 'Delete', 'TW-0108').allowed, false);
});

test('missing loan count is treated as history', () => {
  assert.strictEqual(T.removalOptions({ assetTag: 'TW-1', name: 'x', status: 'Available' }, LM).action, 'Retire');
});

test('RULE-D-2 only a lab manager may act', () => {
  for (const role of ['Viewer', 'Borrower', undefined, 'lab manager']) {
    for (const t of Object.keys(S)) {
      assert.deepStrictEqual(
        [T.removalOptions(S[t], role).action, T.removalOptions(S[t], role).status, T.removalOptions(S[t], role).message],
        [null, 403, 'Only a lab manager can do that.'], t);
      const r = T.checkRemoval(S[t], role, 'Retire', t);
      assert.strictEqual(r.status, 403);
      assert.strictEqual(r.confirmEnabled, false);
    }
    const rr = T.checkRestore(S['TW-0108'], role, TODAY, []);
    assert.strictEqual(rr.allowed, false);
    assert.strictEqual(rr.status, 403);
    assert.strictEqual(rr.message, M.forbidden);
  }
});

test('typed confirmation must equal the asset tag exactly', () => {
  const c = typed => T.checkRemoval(S['TW-0107'], LM, 'Retire', typed).confirmEnabled;
  assert.strictEqual(c('TW-0107'), true);
  for (const t of ['tw-0107', 'TW-0107 ', ' TW-0107', '', 'TW-0108', undefined, null]) assert.strictEqual(c(t), false, String(t));
});

test('confirmation prompt text', () => {
  assert.strictEqual(T.confirmationPrompt(S['TW-0107'], 'Retire'), 'Type TW-0107 to retire Dry bag 20L.');
  assert.strictEqual(T.confirmationPrompt(S['TW-0201'], 'Delete'), 'Type TW-0201 to delete Secchi disk.');
  assert.strictEqual(T.checkRemoval(S['TW-0107'], LM, 'Retire', '').prompt, 'Type TW-0107 to retire Dry bag 20L.');
});

const deleted = on => Object.assign({}, S['TW-0201'], { deletedOn: on });

test('RULE-D-3 deleted item restores up to and including 30 days', () => {
  const day = (on, today) => T.checkRestore(deleted(on), LM, today, ['TW-0107']);
  assert.strictEqual(day('2026-11-01', TODAY).daysSinceDeleted, 28);
  assert.strictEqual(day('2026-11-01', TODAY).allowed, true);
  const d29 = day('2026-10-31', TODAY);
  assert.strictEqual(d29.daysSinceDeleted, 29);
  assert.strictEqual(d29.allowed, true);
  const d30 = day('2026-10-30', TODAY);
  assert.strictEqual(d30.daysSinceDeleted, 30);
  assert.strictEqual(d30.allowed, true);
  const d31 = day('2026-10-29', TODAY);
  assert.strictEqual(d31.daysSinceDeleted, 31);
  assert.strictEqual(d31.allowed, false);
  assert.strictEqual(d31.message, M.expired);
  assert.strictEqual(day('2026-11-29', TODAY).daysSinceDeleted, 0);
});

test('RULE-D-3 month, year and leap boundaries; Date arguments', () => {
  assert.strictEqual(T.checkRestore(deleted('2026-12-15'), LM, '2027-01-14', []).daysSinceDeleted, 30);
  assert.strictEqual(T.checkRestore(deleted('2026-12-15'), LM, '2027-01-15', []).allowed, false);
  assert.strictEqual(T.checkRestore(deleted('2028-02-01'), LM, '2028-03-02', []).daysSinceDeleted, 30);
  assert.strictEqual(T.checkRestore(deleted('2026-10-30'), LM, new Date(2026, 10, 29), []).allowed, true);
});

test('RULE-D-3 invalid dates are refused without throwing', () => {
  for (const [on, today] of [['nonsense', TODAY], ['2026-02-31', TODAY], ['2026-11-01', 'x'], ['2026-12-01', TODAY]]) {
    const r = T.checkRestore(deleted(on), LM, today, []);
    assert.strictEqual(r.allowed, false);
    assert.strictEqual(r.message, M.badDate);
  }
});

test('RULE-D-3 retired item restores at any time to Available', () => {
  for (const today of ['2026-11-29', '2030-01-01']) {
    const r = T.checkRestore(S['TW-0108'], LM, today, ['TW-0107']);
    assert.strictEqual(r.allowed, true);
    assert.strictEqual(r.newStatus, 'Available');
  }
  assert.strictEqual(S['TW-0108'].status, 'Retired');
});

test('RULE-D-3 restore refused when the tag is in use', () => {
  const r = T.checkRestore(deleted('2026-11-20'), LM, TODAY, ['TW-0201']);
  assert.strictEqual(r.allowed, false);
  assert.strictEqual(r.message, 'That asset tag is now in use.');
  assert.strictEqual(T.checkRestore(S['TW-0108'], LM, TODAY, ['TW-0108']).message, M.tagInUse);
});

test('restore of an item that was never removed is refused', () => {
  assert.strictEqual(T.checkRestore(S['TW-0107'], LM, TODAY, []).allowed, false);
});

test('functions are pure', () => {
  const copy = JSON.parse(JSON.stringify(S));
  const tags = ['TW-0107'];
  const a = [T.removalOptions(S['TW-0107'], LM), T.checkRemoval(S['TW-0107'], LM, 'Retire', 'TW-0107'), T.checkRestore(deleted('2026-11-01'), LM, TODAY, tags)];
  const b = [T.removalOptions(S['TW-0107'], LM), T.checkRemoval(S['TW-0107'], LM, 'Retire', 'TW-0107'), T.checkRestore(deleted('2026-11-01'), LM, TODAY, tags)];
  assert.deepStrictEqual(a, b);
  assert.deepStrictEqual(S, copy);
  assert.deepStrictEqual(tags, ['TW-0107']);
});

test('TW-REQ-3 acceptance examples', () => {
  assert.strictEqual(T.removalOptions(S['TW-0201'], LM).action, 'Delete');
  assert.strictEqual(T.removalOptions(S['TW-0107'], LM).action, 'Retire');
  assert.strictEqual(T.checkRemoval(S['TW-0107'], LM, 'Retire', 'tw-0107').confirmEnabled, false);
  assert.strictEqual(T.removalOptions(S['TW-0107'], 'Borrower').status, 403);
  assert.strictEqual(T.checkRestore(deleted('2026-10-29'), LM, TODAY, []).allowed, false);
});
