const test = require('node:test');
const assert = require('node:assert');
const FEATURES = require('../features-data.js');

const slugs = Object.keys(FEATURES);

test('six features with the expected slugs', () => {
  assert.deepStrictEqual(slugs, ['live-boards', 'smart-triage', 'release-notes', 'integrations', 'roles-and-access', 'audit-log']);
});

for (const slug of slugs) {
  test(`${slug} is complete`, () => {
    const f = FEATURES[slug];
    assert.ok(f.title && f.lead);
    assert.strictEqual(f.steps.length, 3);
    assert.strictEqual(f.questions.length, 3);
    for (const s of f.steps) assert.ok(s.title && s.text);
    for (const q of f.questions) assert.ok(q.question && q.answer);
    assert.strictEqual(f.related.length, 2);
    for (const r of f.related) {
      assert.ok(FEATURES[r], `related slug ${r} exists`);
      assert.notStrictEqual(r, slug);
    }
  });
}
