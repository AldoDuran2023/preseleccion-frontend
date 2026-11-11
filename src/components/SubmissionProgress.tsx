import { useEffect, useState } from 'react';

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
    <div className="mt-6 rounded-card border border-line bg-card p-6 shadow-card sm:p-8" aria-busy={!done}>
      <p className="sr-only" role="status" aria-live="polite">
        {live}
      </p>

      <div className="flex flex-col items-center text-center">
        <div aria-hidden="true" className="relative grid size-24 place-items-center overflow-hidden rounded-card border border-line bg-notice">
          <svg width="44" height="52" viewBox="0 0 44 52" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary-2">
            <path d="M6 2h22l10 10v36a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" />
            <path d="M28 2v10h10M12 24h20M12 31h20M12 38h12" strokeLinecap="round" />
          </svg>
          {!done && <span className="absolute inset-x-0 h-0.5 animate-scan bg-primary-2 shadow-[0_0_12px_2px_var(--ring)] motion-reduce:hidden" />}
          {done && <span className="absolute inset-0 grid place-items-center bg-ok text-3xl font-bold text-ok-ink">✓</span>}
        </div>
        <h2 className="mt-5 text-[1.35rem]">{done ? 'Postulación enviada' : 'Estamos procesando tu postulación'}</h2>
        <p className="mt-1 max-w-md text-sm text-muted">
          {done ? 'Todo listo, un momento…' : <>Postulación a <strong className="text-title">{puesto}</strong>. Una IA analiza tu CV frente a los requisitos.</>}
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="Avance del envío"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="mx-auto mt-6 h-2 max-w-lg overflow-hidden rounded-full bg-skeleton"
      >
        <div className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out" style={{ width: `${percent}%` }} />
      </div>

      <ol className="mx-auto mt-6 grid max-w-lg gap-3.5" aria-label="Pasos del análisis">
        {STAGES.map((s, i) => {
          const state = i < current ? 'done' : i === current ? 'active' : 'todo';
          return (
            <li key={s.title} className={`flex items-start gap-3 ${state === 'todo' ? 'text-muted' : 'text-ink'}`} aria-current={state === 'active' ? 'step' : undefined}>
              <span
                aria-hidden="true"
                className={`mt-0.5 grid size-6 flex-none place-items-center rounded-full text-xs font-bold ${
                  state === 'done' ? 'bg-ok text-ok-ink' : state === 'active' ? 'border-2 border-primary text-primary-2' : 'border border-input-line'
                }`}
              >
                {state === 'done' ? '✓' : state === 'active' ? <span className="size-2 animate-pulse rounded-full bg-primary motion-reduce:animate-none" /> : ''}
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

      <p className="mx-auto mt-6 max-w-lg rounded-input border border-line bg-notice px-4 py-3 text-center text-sm text-ink">
        {slow ? 'Está tardando un poco más de lo normal, pero seguimos trabajando. ' : 'Puede tardar hasta un minuto. '}
        <strong>No cierres ni recargues esta página.</strong>
      </p>
    </div>
  );
}
