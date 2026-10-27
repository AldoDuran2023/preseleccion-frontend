import { useCallback, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'alfalobo-theme';

const current = (): Theme => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

export function useTheme() {
  // index.html ya aplicó data-theme antes de montar React
  const [theme, setTheme] = useState<Theme>(current);

  const toggle = useCallback(() => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* almacenamiento no disponible */
    }
    setTheme(next);
  }, []);

  return { theme, toggle };
}
