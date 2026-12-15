import { useAuth } from '../auth.jsx';
import { api } from '../api.js';
import { useFetch } from '../hooks.js';
import { useToast } from '../toast.jsx';
import { A } from '../components/A.jsx';
import { PageHeading } from '../components/AppLayout.jsx';
import { Action, Async, Item, Panel } from '../components/ui.jsx';
import { dayLabel, formatWhen, time12 } from '../format.js';

export default function Dashboard() {
  const { user } = useAuth();
  const state = useFetch('/dashboard');
  const toast = useToast();
  const d = state.data;

  async function toggle(ev) {
    try {
      if (ev.registered) await api.del(`/events/${ev.id}/register`); else await api.post(`/events/${ev.id}/register`);
      toast(ev.registered ? 'Registration cancelled.' : 'You are registered!');
      state.reload();
    } catch (e) { toast(e.message); }
  }

  return (
    <>
      <PageHeading title={`Good to see you, ${user.name.split(' ')[0]}`} subtitle="Here is what is happening around your campus today." />
      <Async state={state}>
        {d && (
          <>
            <div className="cc-stats">
              <div className="cc-stat"><strong>{d.stats.classes}</strong><span>Classes this week</span></div>
              <div className="cc-stat"><strong>{d.stats.clubs}</strong><span>Clubs joined</span></div>
              <div className="cc-stat"><strong>{d.stats.events}</strong><span>Events registered</span></div>
            </div>
            <Panel title="Your next classes" action={<A className="cc-action" href="/classes">View timetable</A>}>
              <div className="cc-list">
                {d.nextClasses.map(c => (
                  <Item key={c.id} title={c.title}>
                    <p>{dayLabel(c.days_ahead, c.weekday)} · {time12(c.start_time)} · {c.room}</p>
                  </Item>
                ))}
              </div>
            </Panel>
            <Panel title="Recommended events" action={<A className="cc-action" href="/events">All events</A>}>
              {d.events.length === 0 ? <div className="cc-notice">No upcoming events.</div> : (
                <div className="cc-list">
                  {d.events.map(ev => (
                    <Item key={ev.id} title={ev.title}
                      actions={<Action on={ev.registered} onClick={() => toggle(ev)}>{ev.registered ? 'Cancel registration' : 'Register'}</Action>}>
                      <p>{ev.location} · {formatWhen(ev.starts_at)}</p>
                    </Item>
                  ))}
                </div>
              )}
            </Panel>
          </>
        )}
      </Async>
    </>
  );
}
