import { useSyncExternalStore } from 'react';

export type Route = 'home' | 'privacidad' | 'derechos';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** `#privacidad` y `#derechos` (y sus subanclas `#privacidad-…`) abren esas vistas; cualquier otro hash es la página principal. */
function read(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash === 'privacidad' || hash.startsWith('privacidad-')) return 'privacidad';
  if (hash === 'derechos' || hash.startsWith('derechos-')) return 'derechos';
  return 'home';
}

export function useHashRoute(): Route {
  return useSyncExternalStore(subscribe, read, () => 'home');
}
