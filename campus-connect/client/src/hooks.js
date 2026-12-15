import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';

/** Load JSON from the API; exposes reload() and a setter for optimistic updates. */
export function useFetch(path, { enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(enabled);
  const seq = useRef(0);

  const load = useCallback(async () => {
    if (!enabled) return;
    const mine = ++seq.current;
    setLoading(true); setError('');
    try {
      const d = await api.get(path);
      if (mine === seq.current) setData(d);
    } catch (e) {
      if (mine === seq.current) setError(e.message);
    } finally {
      if (mine === seq.current) setLoading(false);
    }
  }, [path, enabled]);

  useEffect(() => { load(); }, [load]);
  return { data, setData, error, loading, reload: load };
}

export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}
