/* eslint-disable @typescript-eslint/no-require-imports -- Pure helpers loaded through the existing tsx/Node runner. */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { safeNextPath, isEmailOtpType } = require('../lib/auth-redirect');

test('safeNextPath keeps allowlisted same-origin pages', () => {
  assert.equal(safeNextPath('/reset-password'), '/reset-password');
  assert.equal(safeNextPath('/dashboard'), '/dashboard');
  assert.equal(safeNextPath('/dashboard?month=2026-01'), '/dashboard?month=2026-01');
  assert.equal(safeNextPath(null), '/reset-password');
  assert.equal(safeNextPath(''), '/reset-password');
});

test('safeNextPath falls back for open redirects and unknown pages', () => {
  for (const value of [
    '/\t/evil.com', // what the query parser makes of /%09/evil.com
    decodeURIComponent('/%09/evil.com'),
    '/%09/evil.com',
    '/\n/evil.com',
    '//evil.com',
    '/\\evil.com',
    '\\\\evil.com',
    'https://evil.com',
    'javascript:alert(1)',
    'evil.com',
    '/tenants',
    '/reset-password/../tenants',
  ]) {
    assert.equal(safeNextPath(value), '/reset-password', value);
  }
});

test('isEmailOtpType accepts only Supabase email OTP types', () => {
  assert.equal(isEmailOtpType('recovery'), true);
  assert.equal(isEmailOtpType('invite'), true);
  for (const value of ['sms', 'phone_change', 'RECOVERY', '', null, undefined]) {
    assert.equal(isEmailOtpType(value), false);
  }
});
