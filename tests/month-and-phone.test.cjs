/* eslint-disable @typescript-eslint/no-require-imports -- Pure helpers loaded through the existing tsx/Node runner. */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { resolveMonth, currentMonth } = require('../lib/payment-ui');
const { normalizePhone } = require('../lib/definitions');

test('resolveMonth keeps real months and falls back for impossible ones', () => {
  assert.equal(resolveMonth('2026-01'), '2026-01');
  assert.equal(resolveMonth('2026-12'), '2026-12');
  for (const value of ['2026-13', '2026-00', '2026-1', '2026-001', 'abc', '', undefined]) {
    assert.equal(resolveMonth(value), currentMonth());
  }
});

test('normalizePhone stores Philippine mobile numbers as 09XXXXXXXXX', () => {
  assert.equal(normalizePhone('09171234567'), '09171234567');
  assert.equal(normalizePhone(' +63 917 123 4567 '), '09171234567');
  assert.equal(normalizePhone('639171234567'), '09171234567');
  assert.equal(normalizePhone('(0917) 123-4567'), '09171234567');
  // Anything else the API accepts is kept as typed.
  assert.equal(normalizePhone(' 8123 4567 '), '8123 4567');
});
