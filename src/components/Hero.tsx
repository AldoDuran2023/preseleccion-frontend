import { FORM_URL } from '../lib/env';
import type { LoadStatus } from '../types/convocatoria';

interface Props {
  status: LoadStatus;
  count: number;
}

export function Hero({ status, count }: Props) {
  let indicator: string;
  if (status === 'loading') indicator = 'Consultando convocatorias…';
  else if (status === 'error') indicator = 'No se pudo consultar las convocatorias';
  else indicator = `${count} convocatoria${count === 1 ? '' : 's'} activa${count === 1 ? '' : 's'}`;

  return (
    <section id="top" aria-labelledby="hero-title" className="pt-14 pb-8">
      <div className="page-wrap max-w-3xl text-center">
        <p aria-live="polite" className="mb-5 inline-flex items-center gap-2 rounded-full bg-glass px-3.5 py-1.5 text-[0.85rem] font-medium text-onbg">
          <span aria-hidden="true" className={`size-2 rounded-full ${status === 'success' ? 'animate-pulse bg-[#22a35a]' : 'bg-muted'}`} />
          {indicator}
        </p>
        <h1 id="hero-title" className="text-[clamp(1.9rem,5vw,3rem)] tracking-tight text-onbg">
          Da el primer paso en tu carrera con <span className="text-accent">Alfa Lobo</span>
        </h1>
        <p className="mx-auto mt-4 mb-7 max-w-xl text-[clamp(1rem,2vw,1.15rem)] text-onbg-muted">
          Revisa las convocatorias abiertas, conoce los requisitos de cada puesto y postula en pocos minutos.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a className="btn btn-light" href="#convocatorias">Ver convocatorias</a>
          {FORM_URL && (
            <a className="btn btn-outline" href={FORM_URL} target="_blank" rel="noopener noreferrer">
              Ir al formulario
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
