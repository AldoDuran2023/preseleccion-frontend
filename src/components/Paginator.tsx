import { pageWindow, type Pagina } from '../lib/paginate';

const BTN =
  'inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border px-3.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40';

interface Props {
  pagina: Pagina<unknown>;
  onPage: (page: number) => void;
  /** Qué se está paginando, en plural («convocatorias»). */
  cosas: string;
  /** Sobre fondo de página (texto `onbg`) o dentro de una tarjeta. */
  tono?: 'page' | 'card';
}

/** Paginación accesible: resumen «1–6 de 14», anterior/siguiente y números con saltos. */
export function Paginator({ pagina, onPage, cosas, tono = 'page' }: Props) {
  if (pagina.pageCount <= 1) return null;
  const texto = tono === 'page' ? 'text-onbg-muted' : 'text-muted';
  return (
    <nav aria-label={`Paginación de ${cosas}`} className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p className={`text-sm ${texto}`} aria-live="polite">
        {pagina.from}–{pagina.to} de {pagina.total} {cosas}
      </p>
      <div className="flex items-center gap-1.5">
        <button type="button" className={`${BTN} border-input-line bg-card text-ink hover:enabled:border-focus`} onClick={() => onPage(pagina.page - 1)} disabled={pagina.page <= 1}>
          <span aria-hidden="true">←</span>
          <span className="ml-1.5 hidden sm:inline">Anterior</span>
          <span className="sr-only sm:hidden">Anterior</span>
        </button>
        <ol className="m-0 hidden list-none items-center gap-1.5 p-0 sm:flex">
          {pageWindow(pagina.page, pagina.pageCount).map((n, i) =>
            n === null ? (
              <li key={`gap-${i}`} aria-hidden="true" className={`px-1 ${texto}`}>
                …
              </li>
            ) : (
              <li key={n}>
                <button
                  type="button"
                  onClick={() => onPage(n)}
                  aria-label={`Página ${n}`}
                  aria-current={n === pagina.page ? 'page' : undefined}
                  className={`${BTN} ${n === pagina.page ? 'border-primary bg-primary text-on-primary' : 'border-input-line bg-card text-ink hover:border-focus'}`}
                >
                  {n}
                </button>
              </li>
            ),
          )}
        </ol>
        <span className={`px-2 text-sm sm:hidden ${texto}`} aria-hidden="true">
          {pagina.page} / {pagina.pageCount}
        </span>
        <button type="button" className={`${BTN} border-input-line bg-card text-ink hover:enabled:border-focus`} onClick={() => onPage(pagina.page + 1)} disabled={pagina.page >= pagina.pageCount}>
          <span className="mr-1.5 hidden sm:inline">Siguiente</span>
          <span className="sr-only sm:hidden">Siguiente</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </nav>
  );
}
