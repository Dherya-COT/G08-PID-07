import { A } from './A.jsx';

export function Header({ right }) {
  return (
    <header className="cc-topbar">
      <A className="cc-brand" href="/"><b>CC</b>Campus Connect</A>
      {right || <A className="cc-btn ghost" href="/login">Log in</A>}
    </header>
  );
}

export function Field({ label, hint, ...props }) {
  return (
    <label className="cc-field">
      {label}
      <input {...props} />
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

export function Panel({ title, action, children }) {
  return (
    <section className="cc-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <h2>{title}</h2>
        {action || null}
      </div>
      {children}
    </section>
  );
}

export function Action({ children, primary = true, on = false, danger = false, ...props }) {
  return (
    <button type="button" className={`cc-action ${on ? 'on' : primary ? 'primary' : ''} ${danger ? 'danger' : ''}`} {...props}>
      {children}
    </button>
  );
}

export function Item({ title, children, actions }) {
  return (
    <div className="cc-item">
      <div>
        <strong>{title}</strong>
        {children}
      </div>
      {actions ? <div className="cc-actions">{actions}</div> : null}
    </div>
  );
}

/** Shared loading / error / empty handling for list screens. */
export function Async({ state, empty = 'Nothing to show yet.', isEmpty, children }) {
  if (state.loading && !state.data) {
    return <div className="cc-list"><div className="cc-skeleton" /><div className="cc-skeleton" /><div className="cc-skeleton" /></div>;
  }
  if (state.error) {
    return (
      <div className="cc-error-box" role="alert">
        <span>{state.error}</span>
        <Action onClick={state.reload}>Retry</Action>
      </div>
    );
  }
  if (isEmpty) return <div className="cc-notice">{empty}</div>;
  return children;
}
