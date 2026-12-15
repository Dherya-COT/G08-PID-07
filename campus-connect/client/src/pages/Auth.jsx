import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { A } from '../components/A.jsx';
import { Field, Header } from '../components/ui.jsx';

const SEMESTERS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(s => `${s} Semester`);

export default function Auth({ mode }) {
  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  async function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = fd.get('email').trim();
    const password = fd.get('password');
    setError('');
    if (password.length < 8) return setError('Password must contain at least 8 characters.');
    if (!isLogin && password !== fd.get('confirm')) return setError('Passwords do not match.');
    setBusy(true);
    try {
      if (isLogin) await login(email, password);
      else await register({
        name: fd.get('name').trim(), email, password,
        course: fd.get('course').trim(), semester: fd.get('semester'),
      });
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  return (
    <>
      <Header right={<A className="cc-btn ghost" href={isLogin ? '/register' : '/login'}>{isLogin ? 'Create account' : 'Log in'}</A>} />
      <div className="cc-auth-wrap">
        <section className="cc-auth-card">
          <div className="cc-eyebrow">STUDENT PORTAL</div>
          <h1>{isLogin ? 'Welcome back.' : 'Create your account.'}</h1>
          <p className="cc-muted">{isLogin ? 'Log in to open your student dashboard.' : 'Join your campus community in a few steps.'}</p>
          <form className="cc-form" onSubmit={submit} noValidate={false}>
            {!isLogin && <Field label="Full name" name="name" required minLength={2} maxLength={80} placeholder="Your name" autoComplete="name" />}
            <Field label="Email address" name="email" type="email" required placeholder="you@college.edu" autoComplete="email" />
            {!isLogin && <Field label="Course" name="course" required defaultValue="Computer Science Engineering" />}
            {!isLogin && (
              <label className="cc-field">Semester
                <select name="semester" defaultValue="2nd Semester">{SEMESTERS.map(s => <option key={s}>{s}</option>)}</select>
              </label>
            )}
            <Field label="Password" name="password" type="password" required minLength={8} placeholder="At least 8 characters"
              autoComplete={isLogin ? 'current-password' : 'new-password'} />
            {!isLogin && <Field label="Confirm password" name="confirm" type="password" required minLength={8} placeholder="Enter password again" autoComplete="new-password" />}
            {error ? <p className="cc-error" role="alert">{error}</p> : null}
            <button className="cc-btn" type="submit" disabled={busy}>
              {busy ? 'Please wait…' : isLogin ? 'Log in to dashboard' : 'Create account'}
            </button>
          </form>
          <p className="cc-muted" style={{ marginTop: 18 }}>
            {isLogin ? 'New here? ' : 'Already registered? '}
            <A className="cc-switch" href={isLogin ? '/register' : '/login'}>{isLogin ? 'Create an account' : 'Log in'}</A>
          </p>
          <p><A className="cc-switch" href="/">← Back to home</A></p>
        </section>
      </div>
    </>
  );
}
