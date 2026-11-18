import { useEffect, useState } from 'react';
import { Icon } from './Icons';

interface Props {
  puesto: string;
  /** La respuesta ya llegó y fue positiva: se completan todos los pasos. */
  done: boolean;
}

const STAGES = [
  { title: 'Enviando tu postulación', text: 'Subimos tus datos y tu CV de forma segura.', at: 0 },
  { title: 'Leyendo tu CV', text: 'Extraemos tu formación y experiencia.', at: 3 },
  { title: 'Analizando con IA', text: 'Comparamos tu perfil con los requisitos de la convocatoria.', at: 8 },
  { title: 'Registrando el resultado', text: 'Guardamos tu postulación para el equipo de selección.', at: Infinity },
];

/**
 * Los pasos avanzan por tiempo porque el servidor responde una sola vez, al final: la barra nunca llega al 100 %
 * hasta que llega la respuesta real, y el último paso solo se completa entonces.
 */
export function SubmissionProgress({ puesto, done }: Props) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t0 = Date.now();
    const id = window.setInterval(() => setElapsed((Date.now() - t0) / 1000), 500);
    return () => window.clearInterval(id);
  }, []);

  const current = done ? STAGES.length : Math.min(2, STAGES.findIndex((_, i) => elapsed < (STAGES[i + 1]?.at ?? Infinity)));
  const percent = done ? 100 : Math.min(92, [10, 34, 62][current] + (current === 2 ? Math.max(0, elapsed - STAGES[2].at) * 0.6 : 0));
  const slow = !done && elapsed > 25;
  const live = done ? 'Postulación enviada y analizada.' : `${STAGES[current].title}. ${STAGES[current].text}`;

  return (
    <div className="mt-5 grid animate-rise gap-6 rounded-card border border-line bg-card p-5 shadow-card sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10" aria-busy={!done}>
      <p className="sr-only" role="status" aria-live="polite">
        {live}
      </p>

      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-4">
          <div aria-hidden="true" className="relative grid size-14 flex-none place-items-center overflow-hidden rounded-input bg-badge text-primary-2">
            <Icon name="file" size={28} />
            {!done && <span className="absolute inset-x-1 h-0.5 animate-scan rounded-full bg-primary-2 motion-reduce:hidden" />}
            {done && (
              <span className="absolute inset-0 grid place-items-center bg-ok text-ok-ink">
                <Icon name="check" size={28} />
              </span>
            )}
          </div>
          <h2 className="text-[clamp(1.3rem,2.6vw,1.6rem)] leading-tight text-balance">{done ? 'Postulación enviada' : 'Estamos procesando tu postulación'}</h2>
        </div>
        <p className="mt-3 text-sm text-muted">
          {done ? 'Todo listo, un momento…' : <>Postulación a <strong className="text-title">{puesto}</strong>. Una IA analiza tu CV frente a los requisitos.</>}
        </p>

        <div
          role="progressbar"
          aria-label="Avance del envío"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          className="mt-5 h-2.5 overflow-hidden rounded-full bg-skeleton"
        >
          <div className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out" style={{ width: `${percent}%` }} />
        </div>
        <p className="mono mt-2 text-xs text-muted">{Math.round(percent)} %</p>

        <p className="mt-4 flex items-start gap-2.5 rounded-input bg-notice px-4 py-3 text-sm text-ink">
          <Icon name="info" size={18} className="mt-0.5 flex-none text-primary-2" />
          <span>
            {slow ? 'Está tardando un poco más de lo normal, pero seguimos trabajando. ' : 'Puede tardar hasta un minuto. '}
            <strong>No cierres ni recargues esta página.</strong>
          </span>
        </p>
      </div>

      <ol className="m-0 grid list-none content-center gap-2 p-0" aria-label="Pasos del análisis">
        {STAGES.map((s, i) => {
          const state = i < current ? 'done' : i === current ? 'active' : 'todo';
          return (
            <li
              key={s.title}
              className={`flex items-start gap-3 rounded-input border p-3.5 transition-colors duration-300 ${
                state === 'active' ? 'border-focus bg-notice' : 'border-line'
              } ${state === 'todo' ? 'text-muted' : 'text-ink'}`}
              aria-current={state === 'active' ? 'step' : undefined}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 grid size-6 flex-none place-items-center rounded-full text-xs font-bold ${
                  state === 'done' ? 'bg-ok text-ok-ink' : state === 'active' ? 'border-2 border-primary text-primary-2' : 'border border-input-line'
                }`}
              >
                {state === 'done' ? <Icon name="check" size={14} /> : state === 'active' ? <span className="size-2 animate-pulse rounded-full bg-primary motion-reduce:animate-none" /> : ''}
              </span>
              <span>
                <span className={`block text-sm ${state === 'active' ? 'font-semibold text-title' : 'font-medium'}`}>{s.title}</span>
                {state !== 'todo' && <span className="block text-sm text-muted">{s.text}</span>}
                <span className="sr-only">{state === 'done' ? ' (completado)' : state === 'active' ? ' (en curso)' : ' (pendiente)'}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
