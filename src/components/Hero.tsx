import type { ReactNode } from 'react';
import type { LoadStatus } from '../types/convocatoria';

interface Props {
  status: LoadStatus;
  count: number;
  /** El buscador: es la acción principal, va dentro de la portada. */
  children?: ReactNode;
}

/** Portada corta: una idea, una acción. El buscador y la lista empiezan justo debajo. */
export function Hero({ status, count, children }: Props) {
  let indicator: string;
  if (status === 'loading') indicator = 'Consultando avisos…';
  else if (status === 'error') indicator = 'No se pudo consultar los avisos';
  else indicator = `${count} convocatoria${count === 1 ? '' : 's'} abierta${count === 1 ? '' : 's'} ahora`;

  return (
    <section id="top" aria-labelledby="hero-title" className="pt-12 pb-8 sm:pt-16 sm:pb-10">
      <div className="page-wrap">
        <p aria-live="polite" className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-sm font-medium text-onbg-muted">
          <span aria-hidden="true" className={`size-2 rounded-full ${status === 'success' ? 'bg-ok-ink' : 'bg-muted'}`} />
          <span className="mono text-[0.82rem]">{indicator}</span>
        </p>
        <h1 id="hero-title" className="max-w-3xl animate-rise text-[clamp(2.1rem,4.8vw,3.4rem)] leading-[1.08] text-balance text-onbg">
          Encuentra tu próximo trabajo y postula en minutos
        </h1>
        <p className="mt-5 max-w-xl text-[clamp(1rem,2vw,1.15rem)] text-onbg-muted">
          Revisa los requisitos de cada puesto y envía tu postulación sin crear una cuenta.
        </p>
        <div id="buscador" className="mt-8 max-w-4xl">{children}</div>
      </div>
    </section>
  );
}
