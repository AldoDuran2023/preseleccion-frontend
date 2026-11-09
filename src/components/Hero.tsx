import { applyLinkProps } from '../lib/applyLink';
import type { LoadStatus } from '../types/convocatoria';

interface Props {
  status: LoadStatus;
  count: number;
}

export function Hero({ status, count }: Props) {
  const link = applyLinkProps();
  let indicator: string;
  if (status === 'loading') indicator = 'Consultando convocatorias…';
  else if (status === 'error') indicator = 'No se pudo consultar las convocatorias';
  else indicator = `${count} convocatoria${count === 1 ? '' : 's'} activa${count === 1 ? '' : 's'}`;

  return (
    <section id="top" aria-labelledby="hero-title" className="pt-12 pb-4 sm:pt-16">
      <div className="page-wrap">
        <p aria-live="polite" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-onbg-muted">
          <span aria-hidden="true" className={`size-2 rounded-full ${status === 'success' ? 'bg-[#1f9d55]' : 'bg-muted'}`} />
          {indicator}
        </p>
        <h1 id="hero-title" className="max-w-2xl text-[clamp(2rem,4.6vw,3.1rem)] leading-[1.1] font-bold tracking-tight text-balance text-onbg">
          Da el primer paso en tu carrera con <span className="text-accent">Alfa Lobo</span>
        </h1>
        <p className="mt-4 mb-7 max-w-xl text-[clamp(1rem,2vw,1.12rem)] text-onbg-muted">
          Revisa las convocatorias abiertas, conoce los requisitos de cada puesto y postula en pocos minutos.
        </p>
        <div className="flex flex-wrap gap-3">
          <a className="btn btn-light" href="#convocatorias">Ver convocatorias</a>
          {link && (
            <a className="btn btn-outline" {...link}>
              Ir al formulario
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
