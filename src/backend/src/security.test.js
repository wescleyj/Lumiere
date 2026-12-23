import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hidePassword, passwordToStore, rejectCrossSite, PASSWORD_MASK } from './security.js';

test('typed passwords are stored hashed, blank or masked keep the old value', () => {
  assert.match(passwordToStore('segredo'), /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
  assert.equal(passwordToStore('', 'old'), 'old');
  assert.equal(passwordToStore(PASSWORD_MASK, 'old'), 'old');
});

test('rows never carry the stored password', () => {
  assert.equal(hidePassword({ senha: 'x' }).senha, PASSWORD_MASK);
});

test('cross-site writes are rejected', () => {
  let status;
  const res = { status: (s) => { status = s; return { json() {} }; } };
  rejectCrossSite({ method: 'POST', get: () => 'cross-site' }, res, () => assert.fail('passed'));
  assert.equal(status, 403);
});
