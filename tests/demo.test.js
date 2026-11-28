const test = require('node:test');
const assert = require('node:assert');
const D = require('../demo.js');

const titles = (b, col) => D.cardsIn(b, col).map(c => c.title);
const find = (b, id) => b.find(c => c.id === id);

test('starting board matches the spec', () => {
  const b = D.createBoard();
  assert.deepStrictEqual(titles(b, 'todo'), ['Update onboarding copy', 'Fix flaky export', 'Dark mode for boards']);
  assert.deepStrictEqual(titles(b, 'doing'), ['Slack digest']);
  assert.deepStrictEqual(titles(b, 'done'), ['Faster search']);
  assert.deepStrictEqual(D.counts(b), { todo: 3, doing: 1, done: 1 });
  assert.strictEqual(D.statusText(b), '5 cards · 2 triaged');
  D.cardsIn(b, 'todo').forEach(c => assert.strictEqual(c.label, null)); // render as "Needs triage"
  assert.deepStrictEqual([find(b, 'slack-digest').label, find(b, 'slack-digest').priority], ['Feature', 'Medium']);
  assert.deepStrictEqual([find(b, 'faster-search').label, find(b, 'faster-search').priority], ['Feature', 'High']);
});

test('move buttons per column', () => {
  assert.deepStrictEqual(D.MOVES.todo.map(m => m[1]), ['Move to Doing →']);
  assert.deepStrictEqual(D.MOVES.doing.map(m => m[1]), ['← To do', 'Move to Done →']);
  assert.deepStrictEqual(D.MOVES.done.map(m => m[1]), ['← Back to Doing']);
});

test('every move direction updates the column and counts without mutating', () => {
  const start = D.createBoard();
  let b = D.moveCard(start, 'fix-flaky-export', 'doing');
  assert.strictEqual(find(start, 'fix-flaky-export').column, 'todo');
  assert.deepStrictEqual(D.counts(b), { todo: 2, doing: 2, done: 1 });
  b = D.moveCard(b, 'fix-flaky-export', 'done');
  assert.deepStrictEqual(D.counts(b), { todo: 2, doing: 1, done: 2 });
  b = D.moveCard(b, 'fix-flaky-export', 'doing');
  b = D.moveCard(b, 'fix-flaky-export', 'todo');
  assert.deepStrictEqual(D.counts(b), { todo: 3, doing: 1, done: 1 });
  assert.strictEqual(D.moveCard(b, 'nope', 'done'), b);
  assert.strictEqual(D.moveCard(b, 'fix-flaky-export', 'todo'), b);
});

test('triage labels the To do cards from the table and sorts High, Medium, Low', () => {
  const r = D.triage(D.createBoard());
  assert.strictEqual(r.message, 'Smart triage labelled 3 cards and sorted To do by priority.');
  assert.deepStrictEqual(titles(r.board, 'todo'), ['Fix flaky export', 'Dark mode for boards', 'Update onboarding copy']);
  const tags = id => [find(r.board, id).label, find(r.board, id).priority];
  assert.deepStrictEqual(tags('update-onboarding-copy'), ['Chore', 'Low']);
  assert.deepStrictEqual(tags('fix-flaky-export'), ['Bug', 'High']);
  assert.deepStrictEqual(tags('dark-mode-for-boards'), ['Feature', 'Medium']);
  assert.deepStrictEqual(tags('slack-digest'), ['Feature', 'Medium']);
  assert.deepStrictEqual(tags('faster-search'), ['Feature', 'High']);
  assert.strictEqual(D.statusText(r.board), '5 cards · 5 triaged');
});

test('running triage again reports everything is triaged', () => {
  const once = D.triage(D.createBoard()).board;
  const again = D.triage(once);
  assert.strictEqual(again.message, 'Everything is already triaged.');
  assert.strictEqual(again.board, once);
});

test('triage after a card moved keeps consistent state', () => {
  let b = D.moveCard(D.createBoard(), 'fix-flaky-export', 'doing');
  const r = D.triage(b);
  assert.strictEqual(find(r.board, 'fix-flaky-export').column, 'doing');
  assert.strictEqual(find(r.board, 'fix-flaky-export').label, 'Bug');
  assert.deepStrictEqual(titles(r.board, 'todo'), ['Dark mode for boards', 'Update onboarding copy']);
  assert.deepStrictEqual(D.counts(r.board), { todo: 2, doing: 2, done: 1 });
  const back = D.moveCard(D.triage(D.createBoard()).board, 'fix-flaky-export', 'doing');
  assert.strictEqual(find(back, 'fix-flaky-export').label, 'Bug');
});

test('saved boards round-trip; missing or unreadable ones fall back', () => {
  const moved = D.triage(D.moveCard(D.createBoard(), 'slack-digest', 'done')).board;
  assert.deepStrictEqual(D.parseBoard(D.serialize(moved)), moved);
  const start = D.createBoard();
  for (const bad of [null, '', 'not json', '{}', '[]', '[1,2,3,4,5]', JSON.stringify(start.slice(1)),
    JSON.stringify(start.map(c => ({ ...c, column: 'nowhere' }))),
    JSON.stringify(start.map(c => ({ ...c, id: 'slack-digest' }))),
    JSON.stringify(start.map(c => ({ ...c, label: 'Epic', priority: 'High' }))),
    JSON.stringify(start.map(c => ({ ...c, label: 'Bug', priority: null })))]) {
    assert.deepStrictEqual(D.parseBoard(bad), start, String(bad));
  }
  assert.strictEqual(D.STORAGE_KEY, 'orbit-demo-board');
});
