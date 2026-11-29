const test = require('node:test');
const assert = require('node:assert');
const D = require('../faq-data.js');

test('exactly the six questions and answers, in order', () => {
  assert.deepStrictEqual(D.ITEMS.map(i => [i.q, i.a]), [
    ['Is Orbit free during the beta?', 'Yes. Every beta team uses the Team plan free until the beta ends.'],
    ['How many people can join a board?', 'Up to 50 people per board during the beta.'],
    ['Can I import from Trello?', 'Yes. Import a Trello board as JSON from Settings, then Import.'],
    ['Where is my data stored?', 'In the EU, in Frankfurt.'],
    ['Can I export my data?', 'Yes. Export any board as CSV or JSON at any time.'],
    ['How do I leave the beta?', 'Email beta@orbit.example and we delete your workspace within 30 days.']
  ]);
});
test('no repeated questions', () => {
  assert.strictEqual(new Set(D.ITEMS.map(i => i.q)).size, D.ITEMS.length);
});
test('matches is case-insensitive over question and answer, trimmed', () => {
  const n = q => D.ITEMS.filter(i => D.matches(i, q)).length;
  assert.strictEqual(n('TRELLO'), 1);
  assert.strictEqual(n('  frankfurt '), 1);
  assert.strictEqual(n(''), 6);
  assert.strictEqual(n('zzz'), 0);
});
test('countLabel', () => {
  assert.strictEqual(D.countLabel(6), '6 questions');
  assert.strictEqual(D.countLabel(1), '1 question');
  assert.strictEqual(D.countLabel(0), '0 questions');
});
