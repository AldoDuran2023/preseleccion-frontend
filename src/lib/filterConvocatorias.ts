import type { Convocatoria } from '../types/convocatoria';

export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

export function filterConvocatorias(items: Convocatoria[], query: string, estado: string): Convocatoria[] {
  const q = fold(query.trim());
  return items.filter((c) => {
    if (estado && c.estado !== estado) return false;
    if (!q) return true;
    const haystack = fold(
      [c.puesto, c.empresa ?? '', c.idConvocatoria, c.descripcion, ...c.obligatorios, ...c.deseables].join(' '),
    );
    return haystack.includes(q);
  });
}
