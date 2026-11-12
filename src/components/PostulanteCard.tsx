import { useState } from 'react';
import { vigenteDe } from '../lib/panelApi';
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

/** Cada línea viene como «Requisito: Cumple - evidencia»; si no encaja, se muestra tal cual. */
function Requisitos({ titulo, lineas }: { titulo: string; lineas: string[] }) {
  const cumplen = lineas.filter((l) => /: Cumple - /.test(l)).length;
  return (
    <div>
      <h4 className="flex items-baseline justify-between gap-2 text-sm font-semibold text-title">
        {titulo}
        {lineas.length > 0 && (
          <span className="text-xs font-medium text-muted">
            {cumplen} de {lineas.length} cumplen
          </span>
        )}
      </h4>
      {lineas.length === 0 && <p className="mt-1.5 text-sm text-muted">Sin requisitos de este tipo.</p>}
      <ul className="mt-1.5 space-y-1.5 text-sm">
        {lineas.map((l) => {
          const m = l.match(/^(.*?): (Cumple|No cumple) - (.*)$/);
          if (!m) return <li key={l}>{l}</li>;
          const cumple = m[2] === 'Cumple';
          return (
            <li key={l} className="flex gap-2">
              <span aria-hidden="true" className={`mt-0.5 flex-none font-bold ${cumple ? 'text-ok-ink' : 'text-danger'}`}>
                {cumple ? '✓' : '✗'}
              </span>
              <span>
                <span className="sr-only">{cumple ? 'Cumple: ' : 'No cumple: '}</span>
                <strong className="font-semibold text-ink">{m[1]}</strong>
                <span className="text-muted"> · {m[3]}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function estadoRevision(p: PostulacionEmpresa): string {
  if (p.revision === 'Pendiente') return 'Pendiente de tu revisión';
  const quien = p.revisadoPor ? ` por ${p.revisadoPor}` : '';
  const cuando = p.fechaRevision ? ` el ${fecha(p.fechaRevision)}` : '';
  return `${p.revision === 'Confirmada' ? 'Confirmada' : 'Modificada'}${quien}${cuando}`;
}

export type ModoCv = 'ver' | 'descargar';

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

  return (
    <div className="space-y-5">
      <section aria-label="Dictamen de la IA" className="rounded-card border border-line bg-page p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-muted uppercase">Sugerencia de la IA</span>
          <span className={`${BADGE} ${claseResultado(p.resultado)}`}>{p.resultado}</span>
          <span className={`${BADGE} bg-badge text-badge-ink`}>Confianza {p.confianza.toLowerCase()}</span>
        </div>
        <p className="mt-2 text-sm text-ink">{p.observaciones}</p>
      </section>

      <section aria-label="Evaluación de requisitos" className="grid gap-5 sm:grid-cols-2">
        <Requisitos titulo="Obligatorios" lineas={p.reqObligatorios} />
        <Requisitos titulo="Deseables" lineas={p.reqDeseables} />
      </section>

      <section aria-label="Tu decisión" className="border-t border-line pt-5">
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
              className={`min-h-11 cursor-pointer rounded-input border px-3 text-sm font-semibold transition-colors ${final === r ? ELEGIDO[r] : 'border-input-line bg-card text-ink hover:border-focus'}`}
            >
              {final === r && <span aria-hidden="true">● </span>}
              {r}
            </button>
          ))}
        </div>
        <div className="mt-3">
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
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {onVerCv ? (
            <>
              <button type="button" className="btn btn-ghost" onClick={() => void abrirCv('ver')} disabled={cv === 'cargando'}>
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
            {cv === 'sin-cv' ? 'Esta postulación no tiene un CV guardado.' : cv === 'error' ? 'No pudimos abrir el CV. Intenta de nuevo.' : estado === 'guardado' ? 'Revisión guardada.' : estado === 'error' ? 'No pudimos guardar. Intenta de nuevo.' : estadoRevision(p)}
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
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
  );
}
