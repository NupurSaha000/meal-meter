import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEligibilityKey,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './auth';

test('scrypt password hashing verifies valid passwords and rejects wrong ones', () => {
  const hashed = hashPassword('Student@123');
  assert.equal(verifyPassword('Student@123', hashed), true);
  assert.equal(verifyPassword('WrongPass@123', hashed), false);
});

test('HMAC session tokens sign and verify role and uid accurately', () => {
  const token = signSessionToken('usr-stu-001', 'STUDENT', 60_000);
  const decoded = verifySessionToken(token);
  assert.ok(decoded);
  assert.equal(decoded.uid, 'usr-stu-001');
  assert.equal(decoded.role, 'STUDENT');

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifySessionToken(tampered), null);
});

test('eligibility digest is deterministic and reveals no student identity or review id', () => {
  const keyA = computeEligibilityKey('usr-stu-001', 'Lunch', '2026-11-25');
  const keyB = computeEligibilityKey('usr-stu-001', 'Lunch', '2026-11-25');
  const keyOtherMeal = computeEligibilityKey('usr-stu-001', 'Dinner', '2026-11-25');
  assert.equal(keyA, keyB);
  assert.notEqual(keyA, keyOtherMeal);
  assert.equal(keyA.includes('usr-stu-001'), false);
  assert.equal(keyA.length, 64);
});
