import { useCallback, useEffect, useRef, useState } from 'react';
import { WEBHOOK_URL } from '../lib/env';
import { normalizeNotionItems } from '../lib/normalizeNotionItems';
import type { Convocatoria, LoadStatus } from '../types/convocatoria';

interface State {
  status: LoadStatus;
  items: Convocatoria[];
  error: string | null;
}

export function useConvocatorias() {
  const [state, setState] = useState<State>({ status: 'loading', items: [], error: null });
  const controller = useRef<AbortController | null>(null);

  const refetch = useCallback(async () => {
    controller.current?.abort();
    const ctrl = new AbortController();
    controller.current = ctrl;
    setState((s) => ({ ...s, status: 'loading', error: null }));

    try {
      if (!WEBHOOK_URL) throw new Error('Falta configurar VITE_N8N_WEBHOOK_URL');
      const res = await fetch(WEBHOOK_URL, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);
      const text = await res.text();
      const items = normalizeNotionItems(text.trim() ? JSON.parse(text) : []);
      setState({ status: items.length ? 'success' : 'empty', items, error: null });
    } catch (err) {
      if (ctrl.signal.aborted) return;
      setState({ status: 'error', items: [], error: err instanceof Error ? err.message : 'Error desconocido' });
    }
  }, []);

  useEffect(() => {
    void refetch();
    return () => controller.current?.abort();
  }, [refetch]);

  return { ...state, refetch };
}
