import { useCallback, useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const NAV = [
  ['/dashboard', 'Overview'], ['/classes', 'My Classes'], ['/clubs', 'Clubs'], ['/events', 'Events'],
  ['/alerts', 'Campus Alerts'], ['/housing', 'Housing'], ['/marketplace', 'Marketplace'],
  ['/notifications', 'Notifications'], ['/profile', 'Profile'],
];

export default function AppLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  const refreshUnread = useCallback(() => {
    api.get('/notifications/unread-count').then(r => setUnread(r.unread)).catch(() => {});
  }, []);
  useEffect(() => { if (user) refreshUnread(); }, [user, location.pathname, refreshUnread]);

  if (loading) return <div className="cc-auth-wrap"><div className="cc-muted">Loading…</div></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <div className="cc-app">
      <aside className="cc-sidebar">
        <div className="cc-sidebrand"><b>CC</b>Campus Connect</div>
        {NAV.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => 'cc-navlink' + (isActive ? ' active' : '')}>
            {label}
            {to === '/notifications' && unread > 0 ? <span className="cc-badge">{unread}</span> : null}
          </NavLink>
        ))}
        <div className="cc-sidefoot">
          <NavLink to="/" className="cc-navlink">← Landing page</NavLink>
          <button className="cc-navlink" onClick={async () => { await logout(); navigate('/'); }}>↪ Log out</button>
        </div>
      </aside>
      <main className="cc-main">
        <Outlet context={{ refreshUnread }} />
      </main>
    </div>
  );
}

export function PageHeading({ title, subtitle = 'Your campus, all in one place.' }) {
  const { user } = useAuth();
  return (
    <div className="cc-heading">
      <div>
        <div className="cc-eyebrow">CAMPUS CONNECT / STUDENT PORTAL</div>
        <h1>{title}</h1>
        <p className="cc-muted">{subtitle}</p>
      </div>
      <span className="cc-userchip">{user.email}</span>
    </div>
  );
}
