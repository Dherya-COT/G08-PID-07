import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';
import { A } from './components/A.jsx';
import { Header } from './components/ui.jsx';
import Landing from './pages/Landing.jsx';
import Auth from './pages/Auth.jsx';
import Info from './pages/Info.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Listings from './pages/Listings.jsx';
import { Alerts, Classes, Clubs, Events, Notifications, Profile } from './pages/Simple.jsx';

function NotFound() {
  return (
    <>
      <Header />
      <main className="cc-info">
        <section className="cc-panel"><h2>Page not found</h2><p>That page doesn’t exist.</p><A className="cc-action primary" href="/">Go home</A></section>
      </main>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      {['features', 'how', 'community', 'stories'].map(p => <Route key={p} path={`/${p}`} element={<Info page={p} />} />)}
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/classes" element={<Classes />} />
        <Route path="/clubs" element={<Clubs />} />
        <Route path="/events" element={<Events />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/housing" element={<Listings kind="room" />} />
        <Route path="/marketplace" element={<Listings kind="item" />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
