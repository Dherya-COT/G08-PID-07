import { A } from '../components/A.jsx';
import { Header } from '../components/ui.jsx';

const DATA = {
  features: ['EXPLORE THE PLATFORM', 'Everything your campus needs, connected.', 'Open any module to explore its own dedicated page.', [
    ['Live class schedules', 'View your weekly timetable and class timings.', '/classes'],
    ['Clubs & study groups', 'Discover communities and join student clubs.', '/clubs'],
    ['Campus events feed', 'Explore activities and register for events.', '/events'],
    ['Housing & roommates', 'Browse rooms and add your own listing.', '/housing'],
    ['Real campus alerts', 'Read campus notices and updates.', '/alerts'],
    ['Textbook & gear marketplace', 'Browse and publish student listings.', '/marketplace']]],
  how: ['GETTING STARTED', 'Set up in three simple steps.', 'Create a student account, open your dashboard and explore campus modules.', [
    ['1. Create your account', 'Register with your name, email, course, semester and password.', '/register'],
    ['2. Open your dashboard', 'After registration, your own student dashboard opens.', '/dashboard'],
    ['3. Explore and interact', 'Join clubs, register for events and add listings.', '/features']]],
  community: ['CAMPUS COMMUNITY', 'Find your people. Build your campus network.', 'Discover clubs, events, campus announcements and student listings.', [
    ['Clubs & study groups', 'Find people with similar interests.', '/clubs'],
    ['Campus events', 'Take part in meetups and cultural events.', '/events'],
    ['Campus alerts', 'Stay aware of important updates.', '/alerts']]],
  stories: ['STUDENT STORIES', 'A campus feels smaller when everyone connects.', 'Sample stories show how students can discover clubs, find roommates and stay updated.', [
    ['Find your community', 'Join coding, robotics or photography groups.', '/clubs'],
    ['Discover campus activities', 'Explore and register for campus events.', '/events'],
    ['Make campus life easier', 'Browse student housing and marketplace listings.', '/housing']]],
};

export default function Info({ page }) {
  const [eyebrow, title, intro, cards] = DATA[page];
  return (
    <>
      <Header right={<A className="cc-btn" href="/register">Join free</A>} />
      <main className="cc-info">
        <div className="cc-eyebrow">{eyebrow}</div>
        <section className="cc-info-hero"><h1>{title}</h1><p>{intro}</p></section>
        {cards.map(([t, d, to]) => (
          <section className="cc-panel" key={t}>
            <h2>{t}</h2><p>{d}</p>
            <A className="cc-action primary" href={to}>Open page →</A>
          </section>
        ))}
        <A className="cc-btn ghost" href="/">← Back to home</A>
      </main>
    </>
  );
}
