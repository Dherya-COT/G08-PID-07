import { useState } from 'react';
import { api } from '../api.js';
import { useDebounced, useFetch } from '../hooks.js';
import { useToast } from '../toast.jsx';
import { PageHeading } from '../components/AppLayout.jsx';
import { Action, Async, Field, Item, Panel } from '../components/ui.jsx';
import { formatPrice } from '../format.js';

const COPY = {
  room: {
    title: 'Housing & Roommates', sub: 'Browse student accommodation listings.', panel: 'Available rooms',
    form: 'Add a room listing', yes: 'Apply / Contact', done: 'Applied ✓', undo: 'Withdraw', price: 'Rent per month (₹)',
  },
  item: {
    title: 'Student Marketplace', sub: 'Buy and sell within your campus community.', panel: 'Student listings',
    form: 'List an item', yes: 'Mark interested', done: 'Interested ✓', undo: 'Not interested', price: 'Price (₹)',
  },
};

export default function Listings({ kind }) {
  const c = COPY[kind];
  const toast = useToast();
  const [q, setQ] = useState('');
  const dq = useDebounced(q.trim());
  const [showAdd, setShowAdd] = useState(false);
  const [busy, setBusy] = useState(null);
  const state = useFetch(`/listings?kind=${kind}${dq ? `&q=${encodeURIComponent(dq)}` : ''}`);
  const list = state.data?.listings ?? [];

  async function act(l, fn, msg) {
    if (busy) return;
    setBusy(l.id);
    try { await fn(); toast(msg); await state.reload(); } catch (e) { toast(e.message); } finally { setBusy(null); }
  }

  return (
    <>
      <PageHeading title={c.title} subtitle={c.sub} />
      <div className="cc-toolbar">
        <input className="cc-search" placeholder="Search listings..." aria-label="Search listings" value={q} onChange={e => setQ(e.target.value)} />
        <Action onClick={() => setShowAdd(v => !v)}>{showAdd ? 'Close' : '＋ Add listing'}</Action>
      </div>
      <Panel title={c.panel}>
        <Async state={state} isEmpty={!list.length} empty={dq ? 'No results found.' : 'No listings yet — be the first to add one.'}>
          <div className="cc-list">
            {list.map(l => (
              <Item key={l.id} title={l.title}
                actions={l.mine
                  ? <Action primary={false} danger disabled={busy === l.id}
                      onClick={() => act(l, () => api.del(`/listings/${l.id}`), 'Listing removed.')}>Delete</Action>
                  : <Action on={l.interested} disabled={busy === l.id}
                      onClick={() => act(l, () => l.interested ? api.del(`/listings/${l.id}/interest`) : api.post(`/listings/${l.id}/interest`),
                        l.interested ? 'Interest withdrawn.' : 'The poster has been notified.')}>
                      {l.interested ? c.undo : c.yes}</Action>}>
                <p>{l.details}</p>
                <div className="cc-meta">
                  {l.price_inr != null ? <p><b>{formatPrice(l.price_inr)}</b></p> : null}
                  <p>Posted by {l.mine ? 'you' : l.owner}</p>
                </div>
              </Item>
            ))}
          </div>
        </Async>
      </Panel>
      {showAdd ? <AddListing kind={kind} copy={c} onDone={() => { setShowAdd(false); toast('Your listing has been published.'); state.reload(); }} /> : null}
    </>
  );
}

function AddListing({ kind, copy, onDone }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true); setErr('');
    try {
      await api.post('/listings', {
        kind, title: fd.get('title').trim(), details: fd.get('details').trim(),
        price_inr: fd.get('price') === '' ? null : Number(fd.get('price')),
      });
      onDone();
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  }
  return (
    <Panel title={copy.form}>
      <form className="cc-form" onSubmit={save} style={{ marginTop: 0 }}>
        <Field label="Title" name="title" required minLength={3} maxLength={120} placeholder="Enter a title" />
        <label className="cc-field">Details
          <textarea name="details" rows={3} required minLength={5} maxLength={1000} placeholder="Add useful details" />
        </label>
        <Field label={copy.price} name="price" type="number" min={0} step={1} placeholder="Optional" />
        {err ? <p className="cc-error" role="alert">{err}</p> : null}
        <button className="cc-btn" disabled={busy}>{busy ? 'Publishing…' : 'Publish listing'}</button>
      </form>
    </Panel>
  );
}
