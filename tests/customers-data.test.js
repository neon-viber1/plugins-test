const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const D = require('../customers-data.js');

test('exactly the three approved stories', () => {
  assert.deepStrictEqual(D.STORIES.map(s => s.company), ['Northwind Logistics', 'Fernhill Clinics', 'Bluepeak Studio']);
});
test('every story has the required fields and no images', () => {
  for (const s of D.STORIES) {
    assert.deepStrictEqual(Object.keys(s).sort(), ['company', 'industry', 'metric', 'person', 'quote', 'result', 'role', 'size']);
    assert.ok(s.company && s.industry && s.metric && s.result && s.quote && s.person && s.role && s.size > 0);
  }
});
test('filtering by industry', () => {
  assert.strictEqual(D.filterStories(D.STORIES, 'All').length, 3);
  for (const i of D.INDUSTRIES.slice(1)) assert.strictEqual(D.filterStories(D.STORIES, i).length, 1);
  assert.strictEqual(D.filterStories(D.STORIES, 'Nope').length, 0);
});
test('count label and initials', () => {
  assert.strictEqual(D.countLabel(3), '3 stories');
  assert.strictEqual(D.countLabel(1), '1 story');
  assert.strictEqual(D.initials('Northwind Logistics'), 'NL');
});
test('unapproved customer appears nowhere in the repository', () => {
  const root = path.join(__dirname, '..');
  for (const f of fs.readdirSync(root).filter(f => /\.(html|js|css|md)$/.test(f)))
    assert.ok(!/quanta/i.test(fs.readFileSync(path.join(root, f), 'utf8')), f);

});
