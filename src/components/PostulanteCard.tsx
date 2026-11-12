import { useState } from 'react';
import type { PostulacionEmpresa, Resultado } from '../types/panel';

const BADGE = 'rounded-md px-2 py-0.5 text-xs font-semibold';
export const RESULTADOS: Resultado[] = ['Preseleccionado', 'Revisión manual', 'No preseleccionado'];

export function claseResultado(r: Resultado): string {
  if (r === 'Preseleccionado') return 'bg-ok text-ok-ink';
  if (r === 'Revisión manual') return 'border border-notice-line/40 bg-notice text-ink';
  return 'border border-danger/40 bg-card text-danger';
}

export function fecha(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** Cada línea viene como «Requisito: Cumple - evidencia»; si no encaja, se muestra tal cual. */
function Requisitos({ titulo, lineas }: { titulo: string; lineas: string[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-title">{titulo}</h4>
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

export function PostulanteCard({ p, onGuardar }: { p: PostulacionEmpresa; onGuardar: (id: string, datos: { resultadoFinal: Resultado; nota: string }) => Promise<void> }) {
  const [final, setFinal] = useState<Resultado>(p.resultadoFinal ?? p.resultado);
  const [nota, setNota] = useState(p.nota);
  const [estado, setEstado] = useState<'' | 'guardando' | 'guardado' | 'error'>('');

  const cambiado = final !== (p.resultadoFinal ?? p.resultado) || nota.trim() !== p.nota.trim() || (p.revision === 'Pendiente' && estado !== 'guardado');

  const guardar = async () => {
    setEstado('guardando');
    try {
      await onGuardar(p.id, { resultadoFinal: final, nota });
      setEstado('guardado');
    } catch {
      setEstado('error');
    }
  };

  return (
    <article aria-labelledby={`pos-${p.id}`} className="rounded-card border border-line bg-card p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={`pos-${p.id}`} className="text-base text-title">
            {p.nombre}
          </h3>
          <p className="mt-0.5 text-sm text-muted">
            DNI {p.dni} · {p.correo} · {p.telefono}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted">IA:</span>
          <span className={`${BADGE} ${claseResultado(p.resultado)}`}>{p.resultado}</span>
          <span className={`${BADGE} bg-badge text-badge-ink`}>Confianza {p.confianza.toLowerCase()}</span>
        </div>
      </div>

      <p className="mt-3 text-sm text-ink">{p.observaciones}</p>

      <details className="mt-3 rounded-input border border-line px-3.5 py-2.5">
        <summary className="min-h-9 cursor-pointer py-1 text-sm font-semibold text-primary-2">Ver evaluación de requisitos</summary>
        <div className="mt-2 grid gap-4 pb-2 sm:grid-cols-2">
          <Requisitos titulo="Obligatorios" lineas={p.reqObligatorios} />
          <Requisitos titulo="Deseables" lineas={p.reqDeseables} />
        </div>
      </details>

      <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        <div>
          <label htmlFor={`res-${p.id}`} className="mb-1 block text-sm font-medium text-title">
            Tu decisión
          </label>
          <select id={`res-${p.id}`} className="field" value={final} onChange={(e) => { setFinal(e.target.value as Resultado); setEstado(''); }}>
            {RESULTADOS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`nota-${p.id}`} className="mb-1 block text-sm font-medium text-title">
            Nota <span className="font-normal text-muted">(opcional, solo la ve tu empresa)</span>
          </label>
          <textarea id={`nota-${p.id}`} className="field min-h-20" maxLength={500} value={nota} onChange={(e) => { setNota(e.target.value); setEstado(''); }} />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary" onClick={() => void guardar()} disabled={!cambiado || estado === 'guardando'}>
          {estado === 'guardando' ? 'Guardando…' : final === p.resultado ? 'Confirmar resultado' : 'Guardar cambio'}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled
          title="En la demostración no hay archivo. En producción se abre con acceso controlado y vence a los pocos minutos."
        >
          Ver CV
        </button>
        <p className="text-sm text-muted" aria-live="polite">
          {estado === 'guardado' ? 'Revisión guardada.' : estado === 'error' ? 'No pudimos guardar. Intenta de nuevo.' : estadoRevision(p)}
        </p>
      </div>
    </article>
  );
}
