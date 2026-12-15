import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { query } from '../db.js';
import { HttpError, wrap } from '../errors.js';

const COOKIE = 'cc_token';
const WEEK = 7 * 24 * 60 * 60 * 1000;

export const signToken = userId => jwt.sign({ sub: userId }, config.jwtSecret, { expiresIn: '7d' });

export function setAuthCookie(res, token) {
  res.cookie(COOKIE, token, {
    httpOnly: true,           // not readable from JavaScript (XSS-resistant)
    sameSite: 'lax',          // blocks cross-site POST/DELETE (CSRF)
    secure: config.isProd,
    maxAge: WEEK,
    path: '/',
  });
}
export const clearAuthCookie = res => res.clearCookie(COOKIE, { path: '/' });

export const publicUser = u => ({
  id: u.id, name: u.name, email: u.email, course: u.course, semester: u.semester, role: u.role,
});

export const requireAuth = wrap(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE];
  if (!token) throw new HttpError(401, 'Please log in');
  let payload;
  try { payload = jwt.verify(token, config.jwtSecret); }
  catch { throw new HttpError(401, 'Your session has expired. Please log in again.'); }
  const { rows } = await query(
    'select id, name, email, course, semester, role from users where id = $1', [payload.sub]);
  if (!rows[0]) throw new HttpError(401, 'Please log in');
  req.user = rows[0];
  next();
});
