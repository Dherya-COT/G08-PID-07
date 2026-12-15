import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { HttpError, wrap } from '../errors.js';
import { signToken, setAuthCookie, clearAuthCookie, publicUser, requireAuth } from '../middleware/auth.js';

const r = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === 'test' ? 10_000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again in a few minutes.' },
});

const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(254);
const password = z.string().min(8, 'Password must contain at least 8 characters').max(128);

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80),
  email,
  password,
  course: z.string().trim().min(2).max(100).default('Computer Science Engineering'),
  semester: z.string().trim().min(1).max(30).default('1st Semester'),
});
const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password').max(128) });

// Compared against when the email is unknown so response time doesn't reveal which emails exist
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

r.post('/register', limiter, wrap(async (req, res) => {
  const d = registerSchema.parse(req.body);
  const hash = await bcrypt.hash(d.password, 12);
  const user = await tx(async db => {
    const { rows: [u] } = await db.query(
      `insert into users (name, email, password_hash, course, semester)
       values ($1,$2,$3,$4,$5) returning id, name, email, course, semester, role`,
      [d.name, d.email, hash, d.course, d.semester]);
    await db.query('insert into enrollments (user_id, session_id) select $1, id from class_sessions', [u.id]);
    await db.query(
      `insert into notifications (user_id, title, body) values
        ($1,'Welcome to Campus Connect','Your account is ready. Explore clubs and events to get started.'),
        ($1,'Weekly timetable is ready','Check My Classes for this week.'),
        ($1,'Hackathon registrations are open','Visit Events to register.')`, [u.id]);
    return u;
  }).catch(e => {
    if (e.code === '23505') throw new HttpError(409, 'An account with this email already exists');
    throw e;
  });
  setAuthCookie(res, signToken(user.id));
  res.status(201).json({ user: publicUser(user) });
}));

r.post('/login', limiter, wrap(async (req, res) => {
  const d = loginSchema.parse(req.body);
  const { rows: [u] } = await query(
    'select id, name, email, course, semester, role, password_hash from users where lower(email) = $1', [d.email]);
  const ok = await bcrypt.compare(d.password, u?.password_hash ?? DUMMY_HASH);
  if (!u || !ok) throw new HttpError(401, 'Incorrect email or password');
  setAuthCookie(res, signToken(u.id));
  res.json({ user: publicUser(u) });
}));

r.post('/logout', (_req, res) => { clearAuthCookie(res); res.json({ ok: true }); });

r.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

export default r;
