import { useMemo } from 'react';
import { vigenteDe } from '../lib/panelApi';
import { columnasDe, resumenDe, valorEn } from '../lib/requisitos';
import type { PostulacionEmpresa } from '../types/panel';

interface Props {
  /** Filas de la página actual. */
  items: PostulacionEmpresa[];
  /** Todos los postulantes del filtro actual: de ahí salen las columnas y el % por requisito. */
  todos: PostulacionEmpresa[];
  onAbrir: (id: string) => void;
}

const CELDA = 'mx-auto flex size-7 items-center justify-center rounded-md text-xs font-bold';

/** Color del % de cumplimiento: verde si la mayoría cumple, rojo si casi nadie, con más intensidad cuanto más extremo. */
const calor = (pct: number) => ({ background: `color-mix(in srgb, var(${pct >= 50 ? '--ok-ink' : '--danger'}) ${Math.round(Math.abs(pct - 50) * 0.7 + 8)}%, transparent)` });

/**
 * Mapa de calor: filas = postulantes, columnas = requisitos. Cada celda muestra si cumple (✓), no cumple (✗) o no hay dato (·);
 * la fila de abajo dice qué porcentaje cumple cada requisito, para ver de un vistazo cuáles son los cuellos de botella.
 * Nunca se usa solo el color: cada celda lleva símbolo y texto para lector de pantalla.
 */
export function MapaCalor({ items, todos, onAbrir }: Props) {
  const cols = useMemo(() => columnasDe(todos), [todos]);
  const nObl = cols.filter((c) => c.tipo === 'obligatorio').length;
  const porCol = useMemo(
    () =>
      cols.map((c) => {
        const vals = todos.map((p) => valorEn(p, c)).filter((v): v is boolean => v !== null);
        return vals.length ? Math.round((vals.filter(Boolean).length / vals.length) * 100) : null;
      }),
    [cols, todos],
  );

  if (cols.length === 0) return <p className="mt-4 rounded-card border border-line bg-card p-5 text-muted shadow-card">Estas postulaciones no tienen requisitos evaluados.</p>;

  return (
    <div className="mt-4">
      <p className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="flex size-4 items-center justify-center rounded bg-ok text-[0.65rem] font-bold text-ok-ink">✓</span> Cumple</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="flex size-4 items-center justify-center rounded bg-danger/15 text-[0.65rem] font-bold text-danger">✗</span> No cumple</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="flex size-4 items-center justify-center rounded border border-dashed border-input-line text-[0.65rem]">·</span> Sin dato</span>
        <span>Haz clic en una fila para revisar al postulante.</span>
      </p>
      <div className="overflow-x-auto rounded-card border border-line shadow-card">
        <table className="w-full border-collapse bg-card text-sm">
          <caption className="sr-only">Mapa de calor de requisitos por postulante</caption>
          <thead>
            <tr className="border-b border-line bg-page align-bottom">
              <th scope="col" className="sticky left-0 z-10 min-w-48 bg-page px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">Postulante</th>
              <th scope="col" className="px-2 py-2 text-center text-xs font-semibold uppercase tracking-wide text-muted">Cumple</th>
              {cols.map((c, i) => (
                <th key={c.clave} scope="col" title={`${c.nombre} (${c.tipo})`} className={`w-10 px-1 py-2 text-xs font-medium ${i === nObl && nObl > 0 ? 'border-l border-line' : ''} ${c.tipo === 'obligatorio' ? 'text-title' : 'text-muted'}`}>
                  <span className="mx-auto block max-h-36 overflow-hidden text-left leading-tight [text-orientation:mixed] [writing-mode:vertical-rl] rotate-180">{c.nombre}</span>
                  <span className="sr-only"> ({c.tipo})</span>
                </th>
              ))}
            </tr>
            <tr className="border-b border-line text-[0.65rem] uppercase tracking-wide text-muted">
              <td className="sticky left-0 z-10 bg-card" />
              <td />
              {nObl > 0 && <td colSpan={nObl} className="px-1 py-1 text-center">Obligatorios</td>}
              {cols.length > nObl && <td colSpan={cols.length - nObl} className="border-l border-line px-1 py-1 text-center">Deseables</td>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((p) => {
              const r = resumenDe(p);
              const v = vigenteDe(p);
              return (
                <tr key={p.id} className="group cursor-pointer transition-colors hover:bg-page" onClick={() => onAbrir(p.id)}>
                  <th scope="row" className="sticky left-0 z-10 bg-card px-4 py-2 text-left font-normal group-hover:bg-page">
                    <button type="button" className="block w-full cursor-pointer text-left" onClick={(e) => { e.stopPropagation(); onAbrir(p.id); }}>
                      <span className="block truncate font-semibold text-title">{p.nombre}</span>
                      <span className="block text-xs text-muted">{v}{p.revision === 'Pendiente' ? ' · por revisar' : ''}</span>
                    </button>
                  </th>
                  <td className="px-2 py-2 text-center text-xs font-semibold tabular-nums text-ink">{r.pct === null ? '—' : `${r.pct}%`}</td>
                  {cols.map((c, i) => {
                    const val = valorEn(p, c);
                    return (
                      <td key={c.clave} className={`px-1 py-1.5 ${i === nObl && nObl > 0 ? 'border-l border-line' : ''}`}>
                        {val === true && <span className={`${CELDA} bg-ok text-ok-ink`}><span aria-hidden="true">✓</span><span className="sr-only">Cumple</span></span>}
                        {val === false && <span className={`${CELDA} bg-danger/15 text-danger`}><span aria-hidden="true">✗</span><span className="sr-only">No cumple</span></span>}
                        {val === null && <span className={`${CELDA} border border-dashed border-input-line font-normal text-muted`}><span aria-hidden="true">·</span><span className="sr-only">Sin dato</span></span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-line bg-page">
              <th scope="row" className="sticky left-0 z-10 bg-page px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">% que cumple</th>
              <td />
              {porCol.map((pct, i) => (
                <td key={cols[i].clave} className={`px-1 py-1.5 ${i === nObl && nObl > 0 ? 'border-l border-line' : ''}`}>
                  {pct === null ? <span className="block text-center text-xs text-muted">—</span> : <span className="mx-auto flex h-7 min-w-9 items-center justify-center rounded-md px-1 text-[0.7rem] font-semibold tabular-nums text-title" style={calor(pct)}>{pct}%</span>}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
