import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { config } from '../config.js';
import { HttpError, wrap } from '../errors.js';
import { requireAuth, publicUser } from '../middleware/auth.js';

const r = Router();
r.use(requireAuth);

const id = req => {
  const n = Number(req.params.id);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(400, 'Invalid id');
  return n;
};
const notify = (db, userId, title, body) =>
  db.query('insert into notifications (user_id, title, body) values ($1,$2,$3)', [userId, title, body]);

/* ---------------- Dashboard ---------------- */
r.get('/dashboard', wrap(async (req, res) => {
  const uid = req.user.id;
  const [stats, nextClasses, events] = await Promise.all([
    query(`select
        (select count(*)::int from enrollments where user_id = $1)           as classes,
        (select count(*)::int from club_members where user_id = $1)          as clubs,
        (select count(*)::int from event_registrations where user_id = $1)   as events,
        (select count(*)::int from notifications where user_id = $1 and read_at is null) as unread`, [uid]),
    query(`with local as (select now() at time zone $2 as t)
           select cs.id, cs.title, cs.weekday, to_char(cs.start_time,'HH24:MI') as start_time, cs.room,
             case when cs.weekday = extract(isodow from l.t)::int and cs.start_time < l.t::time then 7
                  else (cs.weekday - extract(isodow from l.t)::int + 7) % 7 end as days_ahead
           from enrollments e join class_sessions cs on cs.id = e.session_id, local l
           where e.user_id = $1
           order by days_ahead, cs.start_time limit 3`, [uid, config.campusTz]),
    query(`select ev.id, ev.title, ev.location, ev.starts_at,
             exists(select 1 from event_registrations er where er.event_id = ev.id and er.user_id = $1) as registered
           from events ev where ev.starts_at >= now() order by ev.starts_at limit 2`, [uid]),
  ]);
  res.json({ stats: stats.rows[0], nextClasses: nextClasses.rows, events: events.rows });
}));

/* ---------------- Profile ---------------- */
const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  course: z.string().trim().min(2).max(100),
  semester: z.string().trim().min(1).max(30),
});
r.patch('/me', wrap(async (req, res) => {
  const d = profileSchema.parse(req.body);
  const { rows: [u] } = await query(
    `update users set name=$2, course=$3, semester=$4 where id=$1
     returning id, name, email, course, semester, role`, [req.user.id, d.name, d.course, d.semester]);
  res.json({ user: publicUser(u) });
}));

r.post('/me/password', wrap(async (req, res) => {
  const d = z.object({
    current: z.string().min(1).max(128),
    next: z.string().min(8, 'New password must contain at least 8 characters').max(128),
  }).parse(req.body);
  const { rows: [u] } = await query('select password_hash from users where id=$1', [req.user.id]);
  if (!(await bcrypt.compare(d.current, u.password_hash))) throw new HttpError(400, 'Current password is incorrect');
  await query('update users set password_hash=$2 where id=$1', [req.user.id, await bcrypt.hash(d.next, 12)]);
  res.json({ ok: true });
}));

/* ---------------- Classes ---------------- */
r.get('/classes', wrap(async (req, res) => {
  const { rows } = await query(
    `select cs.id, cs.title, cs.weekday, to_char(cs.start_time,'HH24:MI') as start_time, cs.room
     from enrollments e join class_sessions cs on cs.id = e.session_id
     where e.user_id = $1 order by cs.weekday, cs.start_time`, [req.user.id]);
  res.json({ classes: rows });
}));

/* ---------------- Clubs ---------------- */
r.get('/clubs', wrap(async (req, res) => {
  const { rows } = await query(
    `select c.id, c.name, c.description,
       (select count(*)::int from club_members m where m.club_id = c.id) as member_count,
       exists(select 1 from club_members m where m.club_id = c.id and m.user_id = $1) as joined
     from clubs c order by c.name`, [req.user.id]);
  res.json({ clubs: rows });
}));
r.post('/clubs/:id/join', wrap(async (req, res) => {
  await query('insert into club_members (club_id, user_id) values ($1,$2) on conflict do nothing', [id(req), req.user.id]);
  res.json({ joined: true });
}));
r.delete('/clubs/:id/join', wrap(async (req, res) => {
  await query('delete from club_members where club_id=$1 and user_id=$2', [id(req), req.user.id]);
  res.json({ joined: false });
}));

/* ---------------- Events ---------------- */
r.get('/events', wrap(async (req, res) => {
  const { rows } = await query(
    `select ev.id, ev.title, ev.location, ev.starts_at, ev.description,
       (select count(*)::int from event_registrations er where er.event_id = ev.id) as registration_count,
       exists(select 1 from event_registrations er where er.event_id = ev.id and er.user_id = $1) as registered
     from events ev where ev.starts_at >= now() order by ev.starts_at`, [req.user.id]);
  res.json({ events: rows });
}));
r.post('/events/:id/register', wrap(async (req, res) => {
  const eid = id(req);
  await tx(async db => {
    const { rows: [ev] } = await db.query('select title from events where id=$1 and starts_at >= now()', [eid]);
    if (!ev) throw new HttpError(404, 'Event not found');
    const ins = await db.query(
      'insert into event_registrations (event_id, user_id) values ($1,$2) on conflict do nothing', [eid, req.user.id]);
    if (ins.rowCount) await notify(db, req.user.id, 'Event registration confirmed', `You are registered for ${ev.title}.`);
  });
  res.json({ registered: true });
}));
r.delete('/events/:id/register', wrap(async (req, res) => {
  await query('delete from event_registrations where event_id=$1 and user_id=$2', [id(req), req.user.id]);
  res.json({ registered: false });
}));

/* ---------------- Alerts ---------------- */
r.get('/alerts', wrap(async (req, res) => {
  const { rows } = await query(
    `select a.id, a.title, a.body, a.created_at,
       exists(select 1 from alert_acks k where k.alert_id = a.id and k.user_id = $1) as acknowledged
     from alerts a order by a.created_at desc, a.id desc limit 50`, [req.user.id]);
  res.json({ alerts: rows });
}));
r.post('/alerts/:id/ack', wrap(async (req, res) => {
  await query('insert into alert_acks (alert_id, user_id) values ($1,$2) on conflict do nothing', [id(req), req.user.id]);
  res.json({ acknowledged: true });
}));

/* ---------------- Listings (housing + marketplace) ---------------- */
const listingSchema = z.object({
  kind: z.enum(['room', 'item']),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  details: z.string().trim().min(5, 'Add a few details').max(1000),
  price_inr: z.coerce.number().int().min(0).max(10_000_000).nullable().optional()
    .or(z.literal('').transform(() => null)),
});
const escapeLike = s => s.replace(/[\\%_]/g, c => '\\' + c);

r.get('/listings', wrap(async (req, res) => {
  const kind = z.enum(['room', 'item']).parse(req.query.kind);
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  const { rows } = await query(
    `select l.id, l.kind, l.title, l.details, l.price_inr, l.created_at, u.name as owner,
       (l.user_id = $1) as mine,
       exists(select 1 from listing_interests i where i.listing_id = l.id and i.user_id = $1) as interested
     from listings l join users u on u.id = l.user_id
     where l.kind = $2 and ($3::text is null or l.title ilike $3 or l.details ilike $3)
     order by l.created_at desc, l.id desc limit 100`,
    [req.user.id, kind, q ? `%${escapeLike(q)}%` : null]);
  res.json({ listings: rows });
}));
r.post('/listings', wrap(async (req, res) => {
  const d = listingSchema.parse(req.body);
  const { rows: [l] } = await query(
    `insert into listings (kind, user_id, title, details, price_inr) values ($1,$2,$3,$4,$5)
     returning id, kind, title, details, price_inr, created_at`,
    [d.kind, req.user.id, d.title, d.details, d.price_inr ?? null]);
  res.status(201).json({ listing: { ...l, owner: req.user.name, mine: true, interested: false } });
}));
r.delete('/listings/:id', wrap(async (req, res) => {
  const { rowCount } = await query('delete from listings where id=$1 and user_id=$2', [id(req), req.user.id]);
  if (!rowCount) throw new HttpError(404, 'Listing not found');
  res.json({ ok: true });
}));
r.post('/listings/:id/interest', wrap(async (req, res) => {
  const lid = id(req);
  await tx(async db => {
    const { rows: [l] } = await db.query('select user_id, title from listings where id=$1', [lid]);
    if (!l) throw new HttpError(404, 'Listing not found');
    if (l.user_id === req.user.id) throw new HttpError(400, 'This is your own listing');
    const ins = await db.query(
      'insert into listing_interests (listing_id, user_id) values ($1,$2) on conflict do nothing', [lid, req.user.id]);
    if (ins.rowCount) await notify(db, l.user_id, 'Someone is interested in your listing',
      `${req.user.name} is interested in “${l.title}”.`);
  });
  res.json({ interested: true });
}));
r.delete('/listings/:id/interest', wrap(async (req, res) => {
  await query('delete from listing_interests where listing_id=$1 and user_id=$2', [id(req), req.user.id]);
  res.json({ interested: false });
}));

/* ---------------- Notifications ---------------- */
r.get('/notifications', wrap(async (req, res) => {
  const { rows } = await query(
    `select id, title, body, created_at, (read_at is not null) as read
     from notifications where user_id = $1 order by created_at desc, id desc limit 50`, [req.user.id]);
  res.json({ notifications: rows, unread: rows.filter(n => !n.read).length });
}));
r.get('/notifications/unread-count', wrap(async (req, res) => {
  const { rows: [c] } = await query(
    'select count(*)::int as n from notifications where user_id=$1 and read_at is null', [req.user.id]);
  res.json({ unread: c.n });
}));
r.post('/notifications/read-all', wrap(async (req, res) => {
  await query('update notifications set read_at = now() where user_id=$1 and read_at is null', [req.user.id]);
  res.json({ ok: true });
}));
r.post('/notifications/:id/read', wrap(async (req, res) => {
  await query('update notifications set read_at = coalesce(read_at, now()) where id=$1 and user_id=$2', [id(req), req.user.id]);
  res.json({ ok: true });
}));

export default r;
