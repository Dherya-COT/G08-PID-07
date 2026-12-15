import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useFetch } from '../hooks.js';
import { useToast } from '../toast.jsx';
import { PageHeading } from '../components/AppLayout.jsx';
import { Action, Async, Field, Item, Panel } from '../components/ui.jsx';
import { formatDate, formatWhen, time12, weekdayName } from '../format.js';

/** Run an API call, toast the outcome, then refresh. Prevents double clicks via `busy`. */
function useMutation(reload) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const run = async (key, fn, okMsg) => {
    if (busy) return;
    setBusy(key);
    try { await fn(); if (okMsg) toast(okMsg); await reload(); }
    catch (e) { toast(e.message); }
    finally { setBusy(null); }
  };
  return { busy, run };
}

/* ---------------- Classes ---------------- */
export function Classes() {
  const state = useFetch('/classes');
  const list = state.data?.classes ?? [];
  return (
    <>
      <PageHeading title="My Classes" />
      <Panel title="Monday – Friday timetable">
        <Async state={state} isEmpty={!list.length} empty="You are not enrolled in any classes yet.">
          <div className="cc-list">
            {list.map(c => <Item key={c.id} title={`${weekdayName(c.weekday)} · ${c.title}`}><p>{time12(c.start_time)} · {c.room}</p></Item>)}
          </div>
        </Async>
      </Panel>
    </>
  );
}

/* ---------------- Clubs ---------------- */
export function Clubs() {
  const state = useFetch('/clubs');
  const { busy, run } = useMutation(state.reload);
  const clubs = state.data?.clubs ?? [];
  const mine = clubs.filter(c => c.joined);
  return (
    <>
      <PageHeading title="Clubs & Study Groups" subtitle="Discover communities and join or leave them." />
      <Panel title="Explore clubs">
        <Async state={state} isEmpty={!clubs.length}>
          <div className="cc-list">
            {clubs.map(c => (
              <Item key={c.id} title={c.name}
                actions={<Action on={c.joined} disabled={busy === c.id} onClick={() => run(c.id,
                  () => c.joined ? api.del(`/clubs/${c.id}/join`) : api.post(`/clubs/${c.id}/join`),
                  c.joined ? 'You left the club.' : `You joined ${c.name}.`)}>
                  {c.joined ? 'Leave club' : 'Join club'}</Action>}>
                <p>{c.description}</p>
                <p>{c.member_count} {c.member_count === 1 ? 'member' : 'members'}</p>
              </Item>
            ))}
          </div>
        </Async>
      </Panel>
      <Panel title="Your memberships">
        <p>{mine.length ? mine.map(c => c.name).join(' · ') : 'No memberships yet.'}</p>
      </Panel>
    </>
  );
}

/* ---------------- Events ---------------- */
export function Events() {
  const state = useFetch('/events');
  const { busy, run } = useMutation(state.reload);
  const events = state.data?.events ?? [];
  return (
    <>
      <PageHeading title="Campus Events" />
      <Panel title="Upcoming events">
        <Async state={state} isEmpty={!events.length} empty="No upcoming events.">
          <div className="cc-list">
            {events.map(ev => (
              <Item key={ev.id} title={ev.title}
                actions={<Action on={ev.registered} disabled={busy === ev.id} onClick={() => run(ev.id,
                  () => ev.registered ? api.del(`/events/${ev.id}/register`) : api.post(`/events/${ev.id}/register`),
                  ev.registered ? 'Registration cancelled.' : 'You are registered!')}>
                  {ev.registered ? 'Cancel registration' : 'Register'}</Action>}>
                <p>{ev.location} · {formatWhen(ev.starts_at)}</p>
                {ev.description ? <p>{ev.description}</p> : null}
                <p>{ev.registration_count} registered</p>
              </Item>
            ))}
          </div>
        </Async>
      </Panel>
    </>
  );
}

/* ---------------- Alerts ---------------- */
export function Alerts() {
  const state = useFetch('/alerts');
  const { busy, run } = useMutation(state.reload);
  const alerts = state.data?.alerts ?? [];
  return (
    <>
      <PageHeading title="Campus Alerts" />
      <Panel title="Latest announcements">
        <Async state={state} isEmpty={!alerts.length} empty="No announcements right now.">
          <div className="cc-list">
            {alerts.map(a => (
              <Item key={a.id} title={a.title}
                actions={<Action on={a.acknowledged} disabled={a.acknowledged || busy === a.id}
                  onClick={() => run(a.id, () => api.post(`/alerts/${a.id}/ack`), 'Alert acknowledged.')}>
                  {a.acknowledged ? 'Acknowledged' : 'Acknowledge'}</Action>}>
                <p>{a.body}</p><p>{formatDate(a.created_at)}</p>
              </Item>
            ))}
          </div>
        </Async>
      </Panel>
    </>
  );
}

/* ---------------- Notifications ---------------- */
export function Notifications() {
  const { refreshUnread } = useOutletContext();
  const state = useFetch('/notifications');
  const reload = async () => { await state.reload(); refreshUnread(); };
  const { busy, run } = useMutation(reload);
  const list = state.data?.notifications ?? [];
  return (
    <>
      <PageHeading title="Notifications" />
      <Panel title="Your notifications"
        action={<Action disabled={!state.data?.unread || busy === 'all'}
          onClick={() => run('all', () => api.post('/notifications/read-all'), 'All notifications marked read.')}>Mark all read</Action>}>
        <Async state={state} isEmpty={!list.length} empty="You're all caught up.">
          <div className="cc-list">
            {list.map(n => (
              <div key={n.id} className={'cc-item' + (n.read ? '' : ' cc-unread')}>
                <div>
                  <strong>{n.title}</strong>
                  <p>{n.body} · {formatDate(n.created_at)} · {n.read ? 'Read' : 'Unread'}</p>
                </div>
                <Action on={n.read} disabled={n.read || busy === n.id}
                  onClick={() => run(n.id, () => api.post(`/notifications/${n.id}/read`))}>{n.read ? 'Read' : 'Mark read'}</Action>
              </div>
            ))}
          </div>
        </Async>
      </Panel>
    </>
  );
}

/* ---------------- Profile ---------------- */
export function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pwErr, setPwErr] = useState('');

  async function save(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true); setErr('');
    try {
      const r = await api.patch('/me', { name: fd.get('name').trim(), course: fd.get('course').trim(), semester: fd.get('semester').trim() });
      setUser(r.user); toast('Profile updated.');
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  }
  async function changePassword(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setPwBusy(true); setPwErr('');
    try {
      await api.post('/me/password', { current: fd.get('current'), next: fd.get('next') });
      form.reset(); toast('Password changed.');
    } catch (e2) { setPwErr(e2.message); } finally { setPwBusy(false); }
  }

  return (
    <>
      <PageHeading title="My Profile" />
      <Panel title="Student information">
        <form className="cc-form" onSubmit={save} style={{ marginTop: 0 }}>
          <Field label="Email address" value={user.email} readOnly />
          <Field label="Full name" name="name" defaultValue={user.name} required minLength={2} maxLength={80} />
          <div className="cc-row">
            <Field label="Course" name="course" defaultValue={user.course} required />
            <Field label="Semester" name="semester" defaultValue={user.semester} required />
          </div>
          {err ? <p className="cc-error" role="alert">{err}</p> : null}
          <button className="cc-btn" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </form>
      </Panel>
      <Panel title="Change password">
        <form className="cc-form" onSubmit={changePassword} style={{ marginTop: 0 }}>
          <Field label="Current password" name="current" type="password" required autoComplete="current-password" />
          <Field label="New password" name="next" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters" />
          {pwErr ? <p className="cc-error" role="alert">{pwErr}</p> : null}
          <button className="cc-btn" disabled={pwBusy}>{pwBusy ? 'Updating…' : 'Update password'}</button>
        </form>
      </Panel>
    </>
  );
}
