// Integration tests against a real PostgreSQL database (campus_connect_test).
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ??= 'postgres://cc:cc_dev_pw@localhost:5432/campus_connect_test';
process.env.JWT_SECRET ??= 'test-secret-test-secret-test-secret-123';

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';

if (!/_test(\?|$)/.test(process.env.DATABASE_URL)) {
  throw new Error('Refusing to run: tests drop the public schema, so DATABASE_URL must point at a database whose name ends in _test');
}

const { createApp } = await import('../src/app.js');
const { pool } = await import('../src/db.js');

let server, base;
const email = `student${Date.now()}@college.edu`;

class Client {
  cookie = '';
  async call(method, path, body) {
    const res = await fetch(base + '/api' + path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(this.cookie ? { cookie: this.cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const sc = res.headers.getSetCookie?.() ?? [];
    if (sc.length) this.cookie = sc.map(c => c.split(';')[0]).join('; ');
    let json = null; try { json = await res.json(); } catch {}
    return { status: res.status, json, setCookie: sc };
  }
}

before(async () => {
  await pool.query('drop schema public cascade; create schema public;');
  execSync('node scripts/migrate.js --seed', { stdio: 'pipe', env: process.env });
  server = createApp().listen(0);
  base = `http://localhost:${server.address().port}`;
});
after(async () => { server.close(); await pool.end(); });

const a = new Client();
const b = new Client();

test('health check reaches the database', async () => {
  const r = await a.call('GET', '/health');
  assert.equal(r.status, 200);
});

test('protected routes require login', async () => {
  assert.equal((await new Client().call('GET', '/clubs')).status, 401);
});

test('register validates input and sets an httpOnly cookie', async () => {
  assert.equal((await a.call('POST', '/auth/register', { name: 'A', email: 'bad', password: '123' })).status, 400);
  const r = await a.call('POST', '/auth/register', { name: 'Asha Verma', email, password: 'secret123', course: 'CSE', semester: '3rd Semester' });
  assert.equal(r.status, 201);
  assert.equal(r.json.user.email, email);
  assert.equal(r.json.user.password_hash, undefined);
  assert.match(r.setCookie[0], /HttpOnly/i);
  assert.match(r.setCookie[0], /SameSite=Lax/i);
});

test('duplicate email (case-insensitive) is rejected', async () => {
  const r = await new Client().call('POST', '/auth/register', { name: 'Dup', email: email.toUpperCase(), password: 'secret123' });
  assert.equal(r.status, 409);
});

test('passwords are stored hashed', async () => {
  const { rows } = await pool.query('select password_hash from users where lower(email)=$1', [email]);
  assert.match(rows[0].password_hash, /^\$2[aby]\$12\$/);
});

test('login: wrong password fails, right password works, /me returns user', async () => {
  const c = new Client();
  assert.equal((await c.call('POST', '/auth/login', { email, password: 'wrongwrong' })).status, 401);
  assert.equal((await c.call('POST', '/auth/login', { email: 'nobody@x.edu', password: 'secret123' })).status, 401);
  assert.equal((await c.call('POST', '/auth/login', { email, password: 'secret123' })).status, 200);
  const me = await c.call('GET', '/auth/me');
  assert.equal(me.json.user.name, 'Asha Verma');
});

test('registration enrolls classes and creates welcome notifications', async () => {
  const cl = await a.call('GET', '/classes');
  assert.equal(cl.json.classes.length, 5);
  assert.equal(cl.json.classes[0].start_time, '09:00');
  const n = await a.call('GET', '/notifications');
  assert.equal(n.json.unread, 3);
});

test('dashboard aggregates', async () => {
  const d = await a.call('GET', '/dashboard');
  assert.equal(d.status, 200);
  assert.equal(d.json.stats.classes, 5);
  assert.equal(d.json.nextClasses.length, 3);
  assert.ok(d.json.events.length >= 1);
});

test('clubs: join / leave is idempotent and counted', async () => {
  const { clubs } = (await a.call('GET', '/clubs')).json;
  const id = clubs[0].id;
  assert.equal((await a.call('POST', `/clubs/${id}/join`)).status, 200);
  assert.equal((await a.call('POST', `/clubs/${id}/join`)).status, 200);
  let c = (await a.call('GET', '/clubs')).json.clubs.find(x => x.id === id);
  assert.equal(c.joined, true); assert.equal(c.member_count, 1);
  await a.call('DELETE', `/clubs/${id}/join`);
  c = (await a.call('GET', '/clubs')).json.clubs.find(x => x.id === id);
  assert.equal(c.joined, false); assert.equal(c.member_count, 0);
  assert.equal((await a.call('POST', '/clubs/99999/join')).status, 404);
  assert.equal((await a.call('POST', '/clubs/abc/join')).status, 400);
});

test('events: register creates a notification, cancel removes registration', async () => {
  const { events } = (await a.call('GET', '/events')).json;
  assert.equal(events.length, 3);
  assert.equal((await a.call('POST', `/events/${events[0].id}/register`)).status, 200);
  const n = (await a.call('GET', '/notifications')).json;
  assert.ok(n.notifications.some(x => x.title === 'Event registration confirmed'));
  await a.call('DELETE', `/events/${events[0].id}/register`);
  const e = (await a.call('GET', '/events')).json.events.find(x => x.id === events[0].id);
  assert.equal(e.registered, false);
});

test('alerts: acknowledge persists', async () => {
  const { alerts } = (await a.call('GET', '/alerts')).json;
  await a.call('POST', `/alerts/${alerts[0].id}/ack`);
  const again = (await a.call('GET', '/alerts')).json.alerts.find(x => x.id === alerts[0].id);
  assert.equal(again.acknowledged, true);
});

test('listings: create, search (incl. LIKE wildcards), interest, notify owner, delete rules', async () => {
  await b.call('POST', '/auth/register', { name: 'Bhavya', email: `b${Date.now()}@college.edu`, password: 'secret123' });
  assert.equal((await a.call('POST', '/listings', { kind: 'room', title: 'x', details: 'y' })).status, 400);
  const created = await a.call('POST', '/listings', { kind: 'room', title: 'Single room near campus', details: 'Wi-Fi, furnished', price_inr: 8000 });
  assert.equal(created.status, 201);
  const lid = created.json.listing.id;
  await a.call('POST', '/listings', { kind: 'item', title: 'Scientific calculator', details: '100% working', price_inr: '' });

  const rooms = (await b.call('GET', '/listings?kind=room')).json.listings;
  assert.equal(rooms.length, 1); assert.equal(rooms[0].mine, false);
  assert.equal((await b.call('GET', '/listings?kind=room&q=furnished')).json.listings.length, 1);
  assert.equal((await b.call('GET', '/listings?kind=room&q=zzz')).json.listings.length, 0);
  assert.equal((await b.call('GET', '/listings?kind=item&q=_')).json.listings.length, 0, '_ must be treated literally, not as a wildcard');
  assert.equal((await b.call('GET', '/listings?kind=item&q=100%25')).json.listings.length, 1);
  assert.equal((await b.call('GET', '/listings?kind=bogus')).status, 400);

  assert.equal((await a.call('POST', `/listings/${lid}/interest`)).status, 400, 'cannot express interest in own listing');
  assert.equal((await b.call('POST', `/listings/${lid}/interest`)).status, 200);
  assert.ok((await a.call('GET', '/notifications')).json.notifications.some(n => n.title.startsWith('Someone is interested')));
  assert.equal((await b.call('DELETE', `/listings/${lid}`)).status, 404, 'only owner can delete');
  assert.equal((await a.call('DELETE', `/listings/${lid}`)).status, 200);
});

test('notifications: mark one and all read', async () => {
  const { notifications } = (await a.call('GET', '/notifications')).json;
  await a.call('POST', `/notifications/${notifications[0].id}/read`);
  const before = (await a.call('GET', '/notifications/unread-count')).json.unread;
  await a.call('POST', '/notifications/read-all');
  assert.equal((await a.call('GET', '/notifications/unread-count')).json.unread, 0);
  assert.ok(before >= 1);
});

test('profile update and password change', async () => {
  const u = await a.call('PATCH', '/me', { name: 'Asha V.', course: 'ECE', semester: '4th Semester' });
  assert.equal(u.json.user.course, 'ECE');
  assert.equal((await a.call('POST', '/me/password', { current: 'nope', next: 'newsecret123' })).status, 400);
  assert.equal((await a.call('POST', '/me/password', { current: 'secret123', next: 'newsecret123' })).status, 200);
  assert.equal((await new Client().call('POST', '/auth/login', { email, password: 'newsecret123' })).status, 200);
});

test('newsletter is idempotent', async () => {
  const c = new Client();
  assert.equal((await c.call('POST', '/newsletter', { email: 'x@y.edu' })).status, 201);
  assert.equal((await c.call('POST', '/newsletter', { email: 'X@y.edu' })).status, 201);
  assert.equal((await c.call('POST', '/newsletter', { email: 'nope' })).status, 400);
  const { rows } = await pool.query("select count(*)::int n from newsletter_subscribers where lower(email)='x@y.edu'");
  assert.equal(rows[0].n, 1);
});

test('logout clears the session cookie', async () => {
  const c = new Client();
  await c.call('POST', '/auth/login', { email, password: 'newsecret123' });
  const r = await c.call('POST', '/auth/logout');
  assert.match(r.setCookie[0], /cc_token=;/);
});
