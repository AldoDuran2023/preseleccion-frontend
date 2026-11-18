import type { LoadStatus } from '../types/convocatoria';
import { Icon } from './Icons';

interface Props {
  status: LoadStatus;
  count: number;
}

/** Portada corta: una idea, una acción. El buscador y la lista empiezan justo debajo. */
export function Hero({ status, count }: Props) {
  let indicator: string;
  if (status === 'loading') indicator = 'Consultando avisos…';
  else if (status === 'error') indicator = 'No se pudo consultar los avisos';
  else indicator = `${count} convocatoria${count === 1 ? '' : 's'} abierta${count === 1 ? '' : 's'} ahora`;

  return (
    <section id="top" aria-labelledby="hero-title" className="pt-14 pb-6 sm:pt-20 sm:pb-8">
      <div className="page-wrap">
        <p aria-live="polite" className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-sm font-medium text-onbg-muted">
          <span aria-hidden="true" className={`size-2 rounded-full ${status === 'success' ? 'bg-ok-ink' : 'bg-muted'}`} />
          <span className="mono text-[0.82rem]">{indicator}</span>
        </p>
        <h1 id="hero-title" className="max-w-2xl animate-rise text-[clamp(2.2rem,5.4vw,3.6rem)] leading-[1.06] text-balance text-onbg">
          Encuentra tu próximo trabajo y postula en minutos
        </h1>
        <p className="mt-5 max-w-xl text-[clamp(1rem,2vw,1.15rem)] text-onbg-muted">
          Revisa los requisitos de cada puesto y envía tu postulación sin crear una cuenta.
        </p>
        <div className="mt-8">
          <a className="btn btn-primary min-h-12 px-6" href="#convocatorias">
            Ver convocatorias
            <Icon name="arrowRight" size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
