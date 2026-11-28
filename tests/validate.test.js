const test = require('node:test');
const assert = require('node:assert');
const { validateEmail } = require('../script.js');

test('valid work emails', () => {
  assert.strictEqual(validateEmail('ann@acme.io'), '');
  assert.strictEqual(validateEmail('  ann@acme.io  '), '');
  assert.strictEqual(validateEmail('ann@gmail.com.acme.io'), '');
});
test('empty and whitespace-only', () => {
  assert.strictEqual(validateEmail(''), 'Please enter your work email.');
  assert.strictEqual(validateEmail('   '), 'Please enter your work email.');
  assert.strictEqual(validateEmail(null), 'Please enter your work email.');
});
test('malformed', () => {
  for (const v of ['ann', 'ann@', '@acme.io', 'ann@acme', 'a b@acme.io'])
    assert.strictEqual(validateEmail(v), 'Please enter a valid email address.', v);
});
test('free providers rejected', () => {
  for (const v of ['a@gmail.com', 'a@yahoo.com', 'a@hotmail.com', 'A@GMAIL.COM', ' a@Gmail.com '])
    assert.strictEqual(validateEmail(v), 'Please use your work email.', v);
});
