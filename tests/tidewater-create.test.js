const test = require('node:test');
const assert = require('node:assert');
const { validateCreate, MESSAGES: M } = require('../tidewater-create.js');

const existing = ['TW-0108', 'TW-0201'];
const base = { assetTag: 'TW-0042', name: 'Secchi disk', category: 'Sensor', purchaseValue: '85.50' };
const run = (o, tags) => validateCreate(Object.assign({}, base, o), tags || existing);

test('base input is valid, Available and New', () => {
  const r = run({});
  assert.strictEqual(r.valid, true);
  assert.deepStrictEqual(r.errors, {});
  assert.strictEqual(r.record.status, 'Available');
  assert.strictEqual(r.record.condition, 'New');
  assert.strictEqual(r.record.purchaseValue, 85.5);
});

test('RULE-C-1 asset tag pattern', () => {
  assert.strictEqual(run({ assetTag: 'TW-0042' }).valid, true);
  for (const t of ['TW-42', 'tw-0042', 'TW-00420', '', undefined]) {
    assert.strictEqual(run({ assetTag: t }).errors.assetTag, M.tagPattern, String(t));
  }
});

test('RULE-C-1 asset tag uniqueness includes retired items; pattern wins', () => {
  assert.strictEqual(run({ assetTag: 'TW-0201' }).errors.assetTag, M.tagInUse);
  assert.strictEqual(run({ assetTag: 'TW-0108' }).errors.assetTag, M.tagInUse);
  assert.strictEqual(run({ assetTag: 'TW-201' }, ['TW-201']).errors.assetTag, M.tagPattern);
});

test('RULE-C-2 name length after trimming', () => {
  assert.strictEqual(run({ name: 'Secchi disk' }).valid, true);
  assert.strictEqual(run({ name: '  GPS ' }).record.name, 'GPS');
  assert.strictEqual(run({ name: 'a'.repeat(80) }).valid, true);
  for (const n of ['GP', '  GP ', 'a'.repeat(81), '', undefined]) {
    assert.strictEqual(run({ name: n }).errors.name, M.name, String(n));
  }
});

test('RULE-C-3 category from the list', () => {
  assert.strictEqual(run({ category: 'Vessel gear' }).valid, true);
  for (const c of ['Aircraft', 'sensor', '', undefined]) {
    assert.strictEqual(run({ category: c }).errors.category, M.category, String(c));
  }
});

test('RULE-C-4 purchase value', () => {
  for (const v of [85.5, '85.50', 0, '0', 250000, '250000']) assert.strictEqual(run({ purchaseValue: v }).valid, true, String(v));
  for (const v of [-1, '250000.01', 12.345, '12.345', '', 'abc', NaN, undefined, null]) {
    assert.strictEqual(run({ purchaseValue: v }).errors.purchaseValue, M.value, String(v));
  }
});

test('RULE-C-4b high-value warning never invalidates', () => {
  const hi = run({ purchaseValue: '12400.00' });
  assert.strictEqual(hi.valid, true);
  assert.deepStrictEqual(hi.warnings, [M.highValue]);
  assert.deepStrictEqual(run({ purchaseValue: 10000 }).warnings, []);
  assert.deepStrictEqual(run({ purchaseValue: '10000.01' }).warnings, [M.highValue]);
  assert.deepStrictEqual(run({ purchaseValue: '999999' }).warnings, []);
});

test('RULE-C-5 status and condition', () => {
  assert.strictEqual(run({ status: undefined }).record.status, 'Available');
  for (const s of ['On loan', 'In repair', 'Retired']) {
    const r = run({ status: s });
    assert.strictEqual(r.valid, false);
    assert.strictEqual(r.errors.status, M.status);
    assert.strictEqual(r.record, null);
  }
  const echoed = run({ status: 'Available' });
  assert.strictEqual(echoed.valid, true);
  assert.strictEqual(echoed.record.status, 'Available');
  for (const s of ['available', 'Available ', 'Sold']) assert.strictEqual(run({ status: s }).errors.status, M.status, s);
  assert.strictEqual(run({ condition: 'Worn' }).record.condition, 'Worn');
  assert.strictEqual(run({ condition: '' }).record.condition, 'New');
  assert.strictEqual(run({ condition: 'Broken' }).errors.condition, M.condition);
});

test('optional fields are trimmed', () => {
  const r = run({ serialNumber: ' SN1 ', storageLocation: ' Shed ' });
  assert.strictEqual(r.record.serialNumber, 'SN1');
  assert.strictEqual(r.record.storageLocation, 'Shed');
});

test('TW-REQ-3 acceptance examples', () => {
  const ok = validateCreate({ assetTag: 'TW-0201', name: 'Secchi disk', category: 'Sensor', purchaseValue: '85.50' }, ['TW-0108']);
  assert.strictEqual(ok.valid, true);
  assert.strictEqual(ok.record.status, 'Available');
  assert.strictEqual(run({ assetTag: 'TW-201' }).errors.assetTag, M.tagPattern);
  assert.strictEqual(run({ assetTag: 'TW-0201' }, ['TW-0201']).errors.assetTag, M.tagInUse);
  assert.strictEqual(run({ name: 'Drone', category: 'Aircraft' }).errors.category, M.category);
  const sonar = run({ name: 'Sonar unit', purchaseValue: '12400.00' });
  assert.strictEqual(sonar.valid, true);
  assert.deepStrictEqual(sonar.warnings, [M.highValue]);
});

test('multiple field errors are reported together', () => {
  const r = validateCreate({ assetTag: 'x', name: '', category: 'y', purchaseValue: -1, status: 'Retired' }, []);
  assert.deepStrictEqual(Object.keys(r.errors).sort(), ['assetTag', 'category', 'name', 'purchaseValue', 'status']);
});
