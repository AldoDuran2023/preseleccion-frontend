import { useSyncExternalStore } from 'react';

export type Route = 'home' | 'privacidad' | 'derechos' | 'postular' | 'publicar' | 'terminos' | 'empresa';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** `#privacidad` y `#derechos` (y sus subanclas `#privacidad-…`) abren esas vistas; cualquier otro hash es la página principal. */
function read(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash === 'privacidad' || hash.startsWith('privacidad-')) return 'privacidad';
  if (hash === 'derechos' || hash.startsWith('derechos-')) return 'derechos';
  if (hash === 'postular' || hash.startsWith('postular?')) return 'postular';
  if (hash === 'publicar' || hash.startsWith('publicar?')) return 'publicar';
  if (hash === 'empresa' || hash.startsWith('empresa?')) return 'empresa';
  if (hash === 'terminos' || hash.startsWith('terminos-')) return 'terminos';
  return 'home';
}

export function useHashRoute(): Route {
  return useSyncExternalStore(subscribe, read, () => 'home');
}

/** Enlace al formulario de postulación, con la convocatoria preseleccionada (`#postular?c=<puesto>`). */
export function applyHash(puesto?: string, id?: string): string {
  if (!puesto) return '#postular';
  return `#postular?c=${encodeURIComponent(puesto)}${id ? `&id=${encodeURIComponent(id)}` : ''}`;
}

export type ResultadoRetorno = 'success' | 'pending' | 'failure';

/** Al volver de Mercado Pago: `#publicar?resultado=success|pending|failure&c=CONV-…`. Es solo una pista: el estado real se consulta a n8n. */
export function readPagoRetorno(): { resultado: ResultadoRetorno; id: string } | null {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash.startsWith('publicar?')) return null;
  const q = new URLSearchParams(hash.split('?')[1] ?? '');
  const resultado = q.get('resultado');
  const id = q.get('c') ?? '';
  if ((resultado === 'success' || resultado === 'pending' || resultado === 'failure') && /^CONV-[A-Z0-9-]{3,}$/.test(id)) return { resultado, id };
  return null;
}

/** ID de la convocatoria (CONV-…) del enlace: distingue avisos que comparten nombre de puesto. */
export function readApplyId(): string {
  const query = window.location.hash.split('?')[1] ?? '';
  return new URLSearchParams(query).get('id') ?? '';
}

export function readApplyPuesto(): string {
  const query = window.location.hash.split('?')[1] ?? '';
  return new URLSearchParams(query).get('c') ?? '';
}
