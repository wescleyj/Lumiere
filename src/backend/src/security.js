import { randomBytes, scryptSync } from 'node:crypto';

export const PASSWORD_MASK = '••••••••';

export function hashPassword(plain) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('hex')}$${scryptSync(plain, salt, 32).toString('hex')}`;
}

/** New value to store: the hash of a typed password, or `fallback` when the field is blank or masked. */
export function passwordToStore(input, fallback = PASSWORD_MASK) {
  const plain = String(input || '').trim();
  return !plain || plain === PASSWORD_MASK ? fallback : hashPassword(plain);
}

/** Stored passwords never leave the API. */
export const hidePassword = (row) => (row ? { ...row, senha: PASSWORD_MASK } : row);

/** Rejects writes started by other websites (the app has no login). */
export function rejectCrossSite(req, res, next) {
  const site = req.get('sec-fetch-site');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && site && site !== 'same-origin' && site !== 'none') {
    return res.status(403).json({ ok: false, error: 'Requisição de outra origem bloqueada.' });
  }
  return next();
}
