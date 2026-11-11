import { useSyncExternalStore } from 'react';

export type Route = 'home' | 'privacidad' | 'derechos' | 'postular' | 'publicar' | 'terminos';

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
  if (hash === 'publicar') return 'publicar';
  if (hash === 'terminos' || hash.startsWith('terminos-')) return 'terminos';
  return 'home';
}

export function useHashRoute(): Route {
  return useSyncExternalStore(subscribe, read, () => 'home');
}

/** Enlace al formulario de postulación, con la convocatoria preseleccionada (`#postular?c=<puesto>`). */
export function applyHash(puesto?: string): string {
  return puesto ? `#postular?c=${encodeURIComponent(puesto)}` : '#postular';
}

export function readApplyPuesto(): string {
  const query = window.location.hash.split('?')[1] ?? '';
  return new URLSearchParams(query).get('c') ?? '';
}
