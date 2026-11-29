const test = require('node:test');
const assert = require('node:assert');
const { changeStatus, checkOut, extendLoan, STATUSES, MESSAGES: M } = require('../tidewater-loans.js');

const TODAY = '2026-11-29';
const item = (o) => Object.assign({ assetTag: 'TW-0042', status: 'Available', borrower: null, loanDue: null, extensionsUsed: 0, loansToDate: 0 }, o);
const loan = (due, ext, tag) => item({ assetTag: tag || 'TW-0202', status: 'On loan', borrower: 'Priya Natarajan', loanDue: due, extensionsUsed: ext, loansToDate: 3 });

const ALLOWED = ['Available>In repair', 'Available>Retired', 'On loan>Available', 'In repair>Available'];

test('all 16 status pairs', () => {
  for (const from of STATUSES) for (const to of STATUSES) {
    const it = item({ status: from });
    const before = JSON.stringify(it);
    const r = changeStatus(it, to, { role: 'Technician' });
    assert.strictEqual(JSON.stringify(it), before, 'input not mutated');
    if (ALLOWED.includes(from + '>' + to)) {
      assert.strictEqual(r.ok, true, from + '>' + to);
      assert.strictEqual(r.item.status, to);
    } else {
      assert.strictEqual(r.ok, false, from + '>' + to);
      assert.strictEqual(r.item, null);
      assert.ok(r.error);
    }
  }
});

test('Retired to Available only for a Lab manager', () => {
  const it = item({ assetTag: 'TW-0108', status: 'Retired', loansToDate: 11 });
  assert.strictEqual(changeStatus(it, 'Available', { role: 'Lab manager' }).ok, true);
  assert.strictEqual(changeStatus(it, 'Available', { role: 'Lab manager' }).item.status, 'Available');
  for (const o of [undefined, {}, { role: 'Technician' }]) {
    const r = changeStatus(it, 'Available', o);
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.error, M.retiredRestore);
  }
  for (const to of ['In repair', 'Retired', 'On loan']) assert.strictEqual(changeStatus(it, to, { role: 'Lab manager' }).ok, false);
});

test('On loan to Retired gives the exact message', () => {
  const r = changeStatus(loan('2026-12-09', 0), 'Retired', { role: 'Lab manager' });
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.error, 'Return the item before retiring it.');
});

test('Available to On loan must go through checkOut', () => {
  assert.strictEqual(changeStatus(item(), 'On loan').error, M.useCheckOut);
});

test('unknown statuses are refused', () => {
  assert.strictEqual(changeStatus(item(), 'Lost').error, M.badStatus);
  assert.strictEqual(changeStatus(item({ status: 'Lost' }), 'Available').error, M.badStatus);
});

test('returning an item clears the loan', () => {
  const r = changeStatus(loan('2026-12-03', 1, 'TW-0043'), 'Available');
  assert.strictEqual(r.item.borrower, null);
  assert.strictEqual(r.item.loanDue, null);
  assert.strictEqual(r.item.extensionsUsed, 0);
});

test('checkOut length limit', () => {
  const it = item();
  const ok = checkOut(it, 'Maria Kowalski', '2026-12-13', TODAY);
  assert.strictEqual(ok.ok, true);
  assert.strictEqual(ok.item.status, 'On loan');
  assert.strictEqual(ok.item.borrower, 'Maria Kowalski');
  assert.strictEqual(ok.item.loanDue, '2026-12-13');
  assert.strictEqual(ok.item.extensionsUsed, 0);
  assert.strictEqual(ok.item.loansToDate, 1);
  assert.strictEqual(it.status, 'Available');
  assert.strictEqual(checkOut(it, 'M', '2026-12-14', TODAY).error, 'Loans are limited to 14 days.');
  assert.strictEqual(checkOut(it, 'M', TODAY, TODAY).ok, true);
  assert.strictEqual(checkOut(it, 'M', '2026-11-28', TODAY).error, M.pastDue);
});

test('checkOut input checks', () => {
  assert.strictEqual(checkOut(item(), '  ', '2026-12-01', TODAY).error, M.borrower);
  assert.strictEqual(checkOut(item(), 'M', '2026-02-30', TODAY).error, M.badDate);
  assert.strictEqual(checkOut(item(), 'M', 'soon', TODAY).error, M.badDate);
  assert.strictEqual(checkOut(item(), 'M', '2026-12-01', 'x').error, M.badDate);
  for (const s of ['On loan', 'In repair', 'Retired']) assert.strictEqual(checkOut(item({ status: s }), 'M', '2026-12-01', TODAY).error, M.notAvailable);
});

test('extensions add 7 days, at most two', () => {
  const a = loan('2026-12-09', 0);
  const r1 = extendLoan(a, TODAY);
  assert.strictEqual(r1.item.loanDue, '2026-12-16');
  assert.strictEqual(r1.item.extensionsUsed, 1);
  assert.strictEqual(a.loanDue, '2026-12-09');
  const r2 = extendLoan(r1.item, TODAY);
  assert.strictEqual(r2.item.loanDue, '2026-12-23');
  assert.strictEqual(r2.item.extensionsUsed, 2);
  const r3 = extendLoan(r2.item, TODAY);
  assert.strictEqual(r3.ok, false);
  assert.strictEqual(r3.error, 'This loan has already been extended twice.');
});

test('10-day loan with two extensions ends 24 days after the start', () => {
  const out = checkOut(item(), 'P', '2026-12-09', TODAY).item;
  const end = extendLoan(extendLoan(out, TODAY).item, TODAY).item;
  assert.strictEqual(end.loanDue, '2026-12-23');
});

test('extension edge cases', () => {
  assert.strictEqual(extendLoan(loan(TODAY, 0), TODAY).item.loanDue, '2026-12-06');
  assert.strictEqual(extendLoan(loan('2026-11-28', 0), TODAY).error, M.overdue);
  assert.strictEqual(extendLoan(item(), TODAY).error, M.notOnLoan);
  assert.strictEqual(extendLoan(loan('2026-12-09', 0), 'bad').error, M.badDate);
});

test('sample data: awkward loans', () => {
  const t43 = loan('2026-12-03', 1, 'TW-0043');
  const e43 = extendLoan(t43, TODAY);
  assert.strictEqual(e43.item.loanDue, '2026-12-10');
  assert.strictEqual(extendLoan(e43.item, TODAY).error, M.extendedTwice);
  assert.strictEqual(extendLoan(loan('2026-12-06', 2, 'TW-0300'), TODAY).error, M.extendedTwice);
  const t44 = loan('2026-11-20', 2, 'TW-0044');
  assert.strictEqual(extendLoan(t44, TODAY).error, M.overdue);
  assert.strictEqual(changeStatus(t44, 'Retired').error, M.retireOnLoan);
  assert.strictEqual(changeStatus(item({ assetTag: 'TW-0107', loansToDate: 4 }), 'Retired').ok, true);
  const t150 = item({ assetTag: 'TW-0150', status: 'In repair' });
  assert.strictEqual(changeStatus(t150, 'Available').ok, true);
  for (const to of ['Retired', 'On loan', 'In repair']) assert.strictEqual(changeStatus(t150, to, { role: 'Lab manager' }).ok, false);
  const c = checkOut(item({ assetTag: 'TW-0201' }), 'Priya Natarajan', '2026-12-06', TODAY);
  assert.strictEqual(c.item.loansToDate, 1);
  for (const tag of ['TW-0042', 'TW-0180', 'TW-0181', 'TW-0151']) assert.strictEqual(checkOut(item({ assetTag: tag, loansToDate: 2 }), 'Maria Kowalski', '2026-12-10', TODAY).item.loansToDate, 3);
});
