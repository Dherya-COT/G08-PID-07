import { useState } from 'react';
import { api } from '../api.js';

export default function Newsletter() {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = new FormData(form).get('email').trim();
    setBusy(true);
    try {
      await api.post('/newsletter', { email });
      setMsg('Thanks! You are on the list.');
      form.reset();
    } catch (err) {
      setMsg(err.message);
    } finally { setBusy(false); }
  }

  return (
    <form className="cc-newsletter-react" onSubmit={submit}>
      <input type="email" name="email" placeholder="Your school email" required aria-label="Email address" />
      <button disabled={busy}>Notify me</button>
      {msg ? <span style={{ color: 'white', fontSize: '.75rem', padding: '6px 16px' }}>{msg}</span> : null}
    </form>
  );
}
