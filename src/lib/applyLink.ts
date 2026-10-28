import { APPLY_URL, FORM_URL } from './env';

/** Destino de los botones «Ir al formulario»: el formulario propio si hay webhook; si no, el de n8n. */
export function applyLinkProps(): { href: string; target?: string; rel?: string } | null {
  if (APPLY_URL) return { href: '#postular' };
  if (FORM_URL) return { href: FORM_URL, target: '_blank', rel: 'noopener noreferrer' };
  return null;
}
