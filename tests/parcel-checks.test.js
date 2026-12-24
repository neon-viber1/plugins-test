const test = require('node:test');
const assert = require('node:assert');
const { checkParcel, checkStatusChange } = require('../parcel-checks.js');

const LABEL = 'PX-4082915';
const OK = { ok: true, error: null };
const BAD_LABEL = { ok: false, error: 'Label must be PX- followed by 7 digits.' };
const BAD_WEIGHT = { ok: false, error: 'Weight must be between 40 g and 31250 g.' };

test('the three examples', () => {
  assert.deepStrictEqual(checkParcel({ label: LABEL, weight: 40 }), OK);
  assert.deepStrictEqual(checkParcel({ label: 'PX-408291', weight: 500 }), BAD_LABEL);
  assert.deepStrictEqual(checkParcel({ label: LABEL, weight: 31251 }), BAD_WEIGHT);
});

test('weight boundaries and fractions', () => {
  for (const weight of [40, 40.5, 31249.9, 31250, '40', ' 31250 ', '40.5']) {
    assert.deepStrictEqual(checkParcel({ label: LABEL, weight }), OK, String(weight));
  }
  for (const weight of [39, 39.9, 31250.1, 31251, 0, -500, '39', '31251']) {
    assert.deepStrictEqual(checkParcel({ label: LABEL, weight }), BAD_WEIGHT, String(weight));
  }
});

test('malformed labels', () => {
  const labels = [
    'PX-408291', 'PX-40829155', 'px-4082915', 'Px-4082915', ' PX-4082915', 'PX-4082915 ', 'PX-4082915\n',
    'PX4082915', 'PX_4082915', 'PY-4082915', 'PX-408291A', 'PX-408 2915', 'XPX-4082915', 'PX-４０８２９１５',
    '', undefined, null, 4082915, [LABEL]
  ];
  for (const label of labels) {
    assert.deepStrictEqual(checkParcel({ label, weight: 500 }), BAD_LABEL, JSON.stringify(label));
  }
});

test('missing or non-numeric weight', () => {
  assert.deepStrictEqual(checkParcel({ label: LABEL }), BAD_WEIGHT);
  const weights = [undefined, null, '', '   ', 'heavy', '500 g', '1,000', '0x28', '1e3', NaN, Infinity, true, [500], {}];
  for (const weight of weights) {
    assert.deepStrictEqual(checkParcel({ label: LABEL, weight }), BAD_WEIGHT, String(weight));
  }
});

test('invalid label and weight reports only the label message', () => {
  assert.deepStrictEqual(checkParcel({ label: 'PX-408291', weight: 31251 }), BAD_LABEL);
  assert.deepStrictEqual(checkParcel({}), BAD_LABEL);
  assert.deepStrictEqual(checkParcel(), BAD_LABEL);
});

test('all 25 status pairs', () => {
  const statuses = ['received', 'sorted', 'in_transit', 'delivered', 'returned'];
  const allowed = ['received>sorted', 'sorted>in_transit', 'in_transit>delivered', 'in_transit>returned'];
  let accepted = 0;
  for (const from of statuses) for (const to of statuses) {
    const expected = allowed.includes(from + '>' + to)
      ? OK
      : { ok: false, error: `Status cannot change from ${from} to ${to}.` };
    assert.deepStrictEqual(checkStatusChange(from, to), expected, from + '>' + to);
    if (expected.ok) accepted++;
  }
  assert.strictEqual(accepted, 4);
});

test('unknown statuses are refused', () => {
  const pairs = [
    ['received', 'lost'], ['lost', 'sorted'], ['lost', 'lost'], ['received', 'Sorted'],
    ['toString', 'sorted'], ['__proto__', 'sorted'], ['received', undefined]
  ];
  for (const [from, to] of pairs) {
    assert.deepStrictEqual(checkStatusChange(from, to), { ok: false, error: `Status cannot change from ${from} to ${to}.` });
  }
  assert.strictEqual(checkStatusChange(['received'], 'sorted').ok, false);
});
