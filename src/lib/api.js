import { useCallback, useEffect, useState } from 'react';

export function useSheet(path) {
  const [state, set] = useState({ data: null, error: null, loading: true });
  const load = useCallback(async (refresh = false) => {
    set((s) => ({ ...s, loading: true }));
    try {
      const r = await fetch(`/api/${path}${refresh ? '?refresh=1' : ''}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Failed to load');
      set({ data: j, error: null, loading: false });
    } catch (e) {
      set((s) => ({ ...s, error: e.message, loading: false }));
    }
  }, [path]);
  useEffect(() => { load(); const t = setInterval(() => load(), 5 * 60_000); return () => clearInterval(t); }, [load]);
  return { ...state, reload: load };
}
