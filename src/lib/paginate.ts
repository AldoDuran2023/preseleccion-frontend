export interface Pagina<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
  /** Posición 1-based del primer y último elemento mostrados (0 si no hay). */
  from: number;
  to: number;
}

/** Corta una lista en páginas; la página pedida se ajusta al rango válido. */
export function paginate<T>(list: T[], page: number, size: number): Pagina<T> {
  const pageCount = Math.max(1, Math.ceil(list.length / size));
  const p = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
  const start = (p - 1) * size;
  const items = list.slice(start, start + size);
  return { items, page: p, pageCount, total: list.length, from: items.length ? start + 1 : 0, to: start + items.length };
}

/** Números de página a mostrar; `null` es un salto («…»). Siempre incluye la primera, la última y la vecindad de la actual. */
export function pageWindow(page: number, pageCount: number): (number | null)[] {
  const keep = new Set([1, pageCount, page - 1, page, page + 1]);
  const out: (number | null)[] = [];
  let prev = 0;
  for (let n = 1; n <= pageCount; n++) {
    if (!keep.has(n)) continue;
    if (n - prev > 1) out.push(null);
    out.push(n);
    prev = n;
  }
  return out;
}
