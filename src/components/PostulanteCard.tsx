import { useState } from 'react';
import { vigenteDe } from '../lib/panelApi';
import { parseReq, resumenDe, type Req } from '../lib/requisitos';
import type { PostulacionEmpresa, Resultado } from '../types/panel';

const BADGE = 'rounded-md px-2 py-0.5 text-xs font-semibold';
export const RESULTADOS: Resultado[] = ['Preseleccionado', 'Revisión manual', 'No preseleccionado'];

export function claseResultado(r: Resultado): string {
  if (r === 'Preseleccionado') return 'bg-ok text-ok-ink';
  if (r === 'Revisión manual') return 'border border-notice-line/40 bg-notice text-ink';
  return 'border border-danger/40 bg-card text-danger';
}

/** Estilo del botón de decisión cuando está elegido. */
const ELEGIDO: Record<Resultado, string> = {
  Preseleccionado: 'border-[var(--ok-ink)] bg-ok text-ok-ink ring-2 ring-[var(--ok-ink)]/25',
  'Revisión manual': 'border-notice-line bg-notice text-ink ring-2 ring-[var(--ring)]',
  'No preseleccionado': 'border-danger bg-card text-danger ring-2 ring-danger/20',
};

export function fecha(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** Color según el % de cumplimiento (también se dice con texto, nunca solo por color). */
const tono = (pct: number | null) => (pct === null ? 'var(--muted)' : pct >= 75 ? 'var(--ok-ink)' : pct >= 50 ? 'var(--notice-line)' : 'var(--danger)');

/** Grupo de requisitos con barra de avance; los que no cumple van primero para que se vean. */
function Requisitos({ titulo, reqs }: { titulo: string; reqs: Req[] }) {
  const ev = reqs.filter((r) => r.cumple !== null);
  const cumplen = ev.filter((r) => r.cumple).length;
  const orden = [...reqs].sort((x, y) => Number(x.cumple === true) - Number(y.cumple === true));
  return (
    <section aria-label={titulo}>
      <h4 className="flex items-baseline justify-between gap-2 text-sm font-semibold text-title">
        {titulo}
        {reqs.length > 0 && <span className="text-xs font-medium text-muted">{cumplen} de {ev.length} cumplen</span>}
      </h4>
      {reqs.length === 0 && <p className="mt-1.5 text-sm text-muted">Sin requisitos de este tipo.</p>}
      <ul className="mt-2 space-y-1.5">
        {orden.map((r) => (
          <li key={r.nombre} className={`flex gap-2.5 rounded-input border px-3 py-2 text-sm ${r.cumple === false ? 'border-danger/30 bg-danger/5' : 'border-line bg-card'}`}>
            <span aria-hidden="true" className={`mt-0.5 flex size-5 flex-none items-center justify-center rounded-full text-xs font-bold ${r.cumple === true ? 'bg-ok text-ok-ink' : r.cumple === false ? 'bg-danger/15 text-danger' : 'bg-badge text-muted'}`}>
              {r.cumple === true ? '✓' : r.cumple === false ? '✗' : '·'}
            </span>
            <span className="min-w-0">
              <span className="sr-only">{r.cumple === true ? 'Cumple: ' : r.cumple === false ? 'No cumple: ' : ''}</span>
              <strong className="font-semibold text-ink">{r.nombre}</strong>
              {r.evidencia && <span className="block text-xs text-muted">{r.evidencia}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function estadoRevision(p: PostulacionEmpresa): string {
  if (p.revision === 'Pendiente') return 'Pendiente de tu revisión';
  const quien = p.revisadoPor ? ` por ${p.revisadoPor}` : '';
  const cuando = p.fechaRevision ? ` el ${fecha(p.fechaRevision)}` : '';
  return `${p.revision === 'Confirmada' ? 'Confirmada' : 'Modificada'}${quien}${cuando}`;
}

export type ModoCv = 'ver' | 'descargar';

/** Porcentaje de requisitos que cumple, con barra: es la coincidencia real, no la confianza de la IA. */
export function Coincidencia({ p }: { p: PostulacionEmpresa }) {
  const { pct, cumplen, total } = resumenDe(p);
  if (pct === null) return <span className="text-xs text-muted">—</span>;
  return (
    <div className="flex items-center gap-2" title={`${cumplen} de ${total} requisitos`}>
      <span aria-hidden="true" className="h-1.5 w-14 flex-none overflow-hidden rounded-full bg-skeleton">
        <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: tono(pct) }} />
      </span>
      <span className="text-sm font-semibold tabular-nums text-ink">{pct}%</span>
      <span className="sr-only"> ({cumplen} de {total} requisitos)</span>
    </div>
  );
}

/** Fila de tabla compacta para el listado de postulantes. */
export function PostulanteTabla({ p, onAbrir }: { p: PostulacionEmpresa; onAbrir: () => void }) {
  const pendiente = p.revision === 'Pendiente';
  const vigente = vigenteDe(p);
  return (
    <tr className="transition-colors hover:bg-page">
      {/* Postulante */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          {pendiente && <span aria-hidden="true" className="size-2 flex-none shrink-0 rounded-full bg-primary" />}
          {pendiente && <span className="sr-only">(por revisar)</span>}
          <div className="min-w-0">
            <p className="truncate font-semibold text-title text-[0.9rem] leading-snug">{p.nombre}</p>
            <p className="truncate text-xs text-muted">DNI {p.dni} · {p.correo}</p>
          </div>
        </div>
      </td>
      {/* Resultado IA */}
      <td className="px-4 py-3">
        <span className={`${BADGE} ${claseResultado(p.resultado)}`}>{p.resultado}</span>
      </td>
      {/* Coincidencia */}
      <td className="px-4 py-3">
        <Coincidencia p={p} />
      </td>
      {/* Estado RR. HH. */}
      <td className="px-4 py-3">
        {pendiente ? (
          <span className="rounded-md border border-input-line px-2 py-0.5 text-xs font-semibold text-muted">Pendiente</span>
        ) : (
          <span className={`${BADGE} ${claseResultado(vigente)}`}>
            {p.revision === 'Confirmada' ? 'Confirmada' : 'Modificada'}{vigente !== p.resultado ? ` → ${vigente}` : ''}
          </span>
        )}
      </td>
      {/* Fecha */}
      <td className="px-4 py-3 text-xs text-muted tabular-nums whitespace-nowrap">
        {new Date(`${p.fechaAnalisis}T00:00:00Z`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}
      </td>
      {/* Acciones */}
      <td className="px-4 py-3 text-right">
        <button
          type="button"
          onClick={onAbrir}
          className="inline-flex items-center gap-1 cursor-pointer rounded-input border border-input-line bg-card px-3 py-1.5 text-xs font-semibold text-ink hover:border-focus hover:text-primary-2 transition-colors"
        >
          Revisar <span aria-hidden="true" className="text-primary-2">→</span>
        </button>
      </td>
    </tr>
  );
}

/** Fila compacta del listado: lo justo para decidir a quién abrir. */
export function PostulanteFila({ p, onAbrir }: { p: PostulacionEmpresa; onAbrir: () => void }) {
  const pendiente = p.revision === 'Pendiente';
  const vigente = vigenteDe(p);
  return (
    <li>
      <button
        type="button"
        onClick={onAbrir}
        className="group grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 rounded-card border border-line bg-card px-4 py-3 text-left shadow-card transition-colors hover:border-focus sm:grid-cols-[minmax(0,1fr)_auto_auto]"
      >
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            {pendiente && <span aria-hidden="true" className="size-2 flex-none rounded-full bg-primary" />}
            <span className="truncate text-[0.95rem] font-semibold text-title">{p.nombre}</span>
            {pendiente && <span className="sr-only">(por revisar)</span>}
          </span>
          <span className="mt-0.5 block truncate text-sm text-muted">
            DNI {p.dni} · {p.correo}
          </span>
        </span>
        <span className="col-span-2 flex flex-wrap items-center gap-1.5 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:justify-end">
          <span className={`${BADGE} ${claseResultado(vigente)}`}>
            <span className="sr-only">{pendiente ? 'Sugerido por la IA: ' : 'Tu decisión: '}</span>
            {vigente}
          </span>
          <span className="text-xs text-muted">{pendiente ? `IA · confianza ${p.confianza.toLowerCase()}` : p.revision}</span>
        </span>
        <span aria-hidden="true" className="row-start-1 text-primary-2 transition-transform group-hover:translate-x-0.5 sm:col-start-3">
          →
        </span>
      </button>
    </li>
  );
}

interface PanelProps {
  p: PostulacionEmpresa;
  onGuardar: (id: string, datos: { resultadoFinal: Resultado; nota: string }) => Promise<void>;
  onVerCv?: (id: string, modo: ModoCv, nombre: string) => Promise<void>;
  /** Hay un postulante después de este en la lista actual. */
  haySiguiente: boolean;
  onSiguiente: () => void;
  /** Guarda y, si hay otro, pasa al siguiente. */
  onGuardado: (siguiente: boolean) => void;
}

/** Revisión completa de un postulante: dictamen de la IA, requisitos, decisión, nota y CV. */
export function PostulantePanel({ p, onGuardar, onVerCv, haySiguiente, onSiguiente, onGuardado }: PanelProps) {
  const [final, setFinal] = useState<Resultado>(p.resultadoFinal ?? p.resultado);
  const [nota, setNota] = useState(p.nota);
  const [estado, setEstado] = useState<'' | 'guardando' | 'guardado' | 'error'>('');
  const [cv, setCv] = useState<'' | 'cargando' | 'sin-cv' | 'error'>('');

  const abrirCv = async (modo: ModoCv) => {
    if (!onVerCv) return;
    setCv('cargando');
    try {
      await onVerCv(p.id, modo, p.nombre);
      setCv('');
    } catch (e) {
      setCv(e instanceof Error && e.message === 'sin-cv' ? 'sin-cv' : 'error');
    }
  };

  const cambiado = final !== (p.resultadoFinal ?? p.resultado) || nota.trim() !== p.nota.trim() || (p.revision === 'Pendiente' && estado !== 'guardado');

  const guardar = async (siguiente: boolean) => {
    setEstado('guardando');
    try {
      await onGuardar(p.id, { resultadoFinal: final, nota });
      setEstado('guardado');
      onGuardado(siguiente);
    } catch {
      setEstado('error');
    }
  };

  const etiquetaGuardar = estado === 'guardando' ? 'Guardando…' : final === p.resultado ? 'Confirmar' : 'Guardar cambio';

  const rs = resumenDe(p);
  const todos = [...p.reqObligatorios.map((l) => parseReq(l, 'obligatorio')), ...p.reqDeseables.map((l) => parseReq(l, 'deseable'))];
  const color = tono(rs.pct);

  return (
    <div className="space-y-5">
      <section aria-label="Resumen de la evaluación" className="rounded-card border border-line bg-page p-4">
        <div className="flex items-center gap-4">
          <div
            role="img"
            aria-label={rs.pct === null ? 'Sin requisitos evaluados' : `${rs.pct}% de los requisitos cumplidos`}
            className="relative flex size-16 flex-none items-center justify-center rounded-full"
            style={{ background: `conic-gradient(${color} ${(rs.pct ?? 0) * 3.6}deg, var(--line) 0)` }}
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-page text-sm font-semibold tabular-nums text-title">{rs.pct === null ? '—' : `${rs.pct}%`}</span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-title">
              {rs.cumplen} de {rs.total} requisitos cumplidos
            </p>
            <p className="text-xs text-muted">
              Obligatorios {rs.obligatorios.cumplen}/{rs.obligatorios.total} · Deseables {rs.deseables.cumplen}/{rs.deseables.total}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold uppercase text-muted">IA sugiere</span>
              <span className={`${BADGE} ${claseResultado(p.resultado)}`}>{p.resultado}</span>
              <span className={`${BADGE} bg-badge text-badge-ink`}>Confianza {p.confianza.toLowerCase()}</span>
            </div>
          </div>
        </div>
        {todos.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1" aria-hidden="true">
            {todos.map((r) => (
              <span key={r.tipo + r.nombre} title={`${r.nombre}: ${r.cumple === null ? 'sin dato' : r.cumple ? 'cumple' : 'no cumple'}`} className={`h-2 w-6 rounded-full ${r.cumple === true ? 'bg-ok-ink' : r.cumple === false ? 'bg-danger' : 'bg-skeleton'} ${r.tipo === 'deseable' ? 'opacity-50' : ''}`} />
            ))}
          </div>
        )}
        {p.observaciones && <p className="mt-3 border-t border-line pt-3 text-sm text-ink">{p.observaciones}</p>}
      </section>

      <div className="grid gap-5 sm:grid-cols-2">
        <Requisitos titulo="Obligatorios" reqs={todos.filter((r) => r.tipo === 'obligatorio')} />
        <Requisitos titulo="Deseables" reqs={todos.filter((r) => r.tipo === 'deseable')} />
      </div>

      <section aria-label="Documento y nota" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {onVerCv ? (
            <>
              <button type="button" className="btn btn-outline" onClick={() => void abrirCv('ver')} disabled={cv === 'cargando'}>
                {cv === 'cargando' ? 'Abriendo…' : 'Ver CV'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => void abrirCv('descargar')} disabled={cv === 'cargando'}>
                Descargar CV
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-ghost" disabled title="En la demostración no hay archivo. Con una cuenta real se abre aquí mismo.">
              Ver CV
            </button>
          )}
          <p className="text-sm text-muted" aria-live="polite">
            {cv === 'sin-cv' ? 'Esta postulación no tiene un CV guardado.' : cv === 'error' ? 'No pudimos abrir el CV. Intenta de nuevo.' : estadoRevision(p)}
          </p>
        </div>
        <div>
          <label htmlFor={`nota-${p.id}`} className="mb-1 block text-sm font-medium text-title">
            Nota <span className="font-normal text-muted">(opcional, solo la ve tu empresa)</span>
          </label>
          <textarea
            id={`nota-${p.id}`}
            className="field min-h-20"
            maxLength={500}
            value={nota}
            onChange={(e) => {
              setNota(e.target.value);
              setEstado('');
            }}
          />
        </div>
      </section>

      {/* Decisión siempre a la vista: la barra queda fija abajo mientras se lee la evaluación. */}
      <section aria-label="Tu decisión" className="sticky bottom-0 z-10 -mx-5 -mb-5 border-t border-line bg-card px-5 py-3 shadow-[0_-6px_14px_rgba(15,23,42,0.06)]">
        <div role="radiogroup" aria-label="Tu decisión" className="grid gap-2 sm:grid-cols-3">
          {RESULTADOS.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={final === r}
              onClick={() => {
                setFinal(r);
                setEstado('');
              }}
              className={`min-h-10 cursor-pointer rounded-input border px-3 text-sm font-semibold transition-colors ${final === r ? ELEGIDO[r] : 'border-input-line bg-card text-ink hover:border-focus'}`}
            >
              {final === r && <span aria-hidden="true">● </span>}
              {r}
            </button>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted" aria-live="polite">
            {estado === 'guardado' ? 'Revisión guardada.' : estado === 'error' ? 'No pudimos guardar. Intenta de nuevo.' : cambiado ? 'Cambios sin guardar' : ''}
          </p>
          <div className="flex gap-2">
            {haySiguiente && (
              <button type="button" className="btn btn-ghost" onClick={onSiguiente}>
                Saltar
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={() => void guardar(haySiguiente)} disabled={!cambiado || estado === 'guardando'}>
              {etiquetaGuardar}
              {haySiguiente && estado !== 'guardando' && ' y siguiente →'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
