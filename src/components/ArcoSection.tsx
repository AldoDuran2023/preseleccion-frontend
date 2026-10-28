import { ARCO_DEADLINE, ARCO_INCLUDE, ARCO_INTRO, ARCO_RIGHTS, ARCO_STEPS } from '../content/privacidad';
import { ArcoButton, ContactEmail } from './ContactLinks';
import { Icon } from './Icons';

const ICONS = ['eye', 'edit', 'trash', 'stop'];

export function ArcoSection() {
  return (
    <section id="derechos" aria-labelledby="arco-title" className="pt-10 pb-20">
      <div className="page-wrap">
        <a href="#top" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-onbg underline">
          <span aria-hidden="true">←</span> Volver al inicio
        </a>

        <header className="max-w-3xl">
          <p className="mb-2 text-sm font-semibold tracking-wide text-accent uppercase">Tus datos, tus derechos</p>
          <h1 id="arco-title" className="text-[clamp(1.8rem,4vw,2.6rem)] text-onbg">
            Ejercer mis derechos (ARCO)
          </h1>
          <p className="mt-3 text-onbg-muted">{ARCO_INTRO}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <ArcoButton className="btn btn-light" />
            <p className="text-sm text-onbg">
              O por correo: <ContactEmail subject="Solicitud de derechos ARCO" />
            </p>
          </div>
        </header>

        <ul className="mt-10 grid list-none gap-4 p-0 sm:grid-cols-2">
          {ARCO_RIGHTS.map((r, i) => (
            <li key={r.title} className="rounded-card border border-line bg-card p-5 shadow-card">
              <div className="mb-3 flex items-center gap-3">
                <span className="grid size-10 flex-none place-items-center rounded-input bg-badge text-primary-2">
                  <Icon name={ICONS[i]} />
                </span>
                <h2 className="text-[1.1rem]">{r.title}</h2>
              </div>
              <p className="text-[0.93rem] text-ink">{r.text}</p>
              <p className="mt-3 rounded-input bg-notice px-3 py-2 text-sm text-muted">
                <span className="font-semibold text-title">Ejemplo: </span>
                {r.example}
              </p>
            </li>
          ))}
        </ul>

        <section aria-labelledby="arco-steps" className="mt-10">
          <h2 id="arco-steps" className="mb-4 text-[1.35rem] text-onbg">
            Cómo presentar tu solicitud
          </h2>
          <ol className="grid list-none gap-4 p-0 md:grid-cols-3">
            {ARCO_STEPS.map((s, i) => (
              <li key={s.title} className="rounded-card border border-line bg-card p-5 shadow-card">
                <span aria-hidden="true" className="mb-3 grid size-9 place-items-center rounded-full bg-step text-sm font-semibold text-step-ink">
                  {i + 1}
                </span>
                <h3 className="mb-1 text-[1.02rem]">{s.title}</h3>
                <p className="text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <section aria-labelledby="arco-include" className="aviso">
            <h2 id="arco-include" className="mb-2 text-[1.05rem]">
              Qué incluir en tu solicitud
            </h2>
            <ul className="grid list-disc gap-1 pl-5">
              {ARCO_INCLUDE.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="arco-deadline" className="rounded-card border border-line bg-card p-5 shadow-card">
            <h2 id="arco-deadline" className="mb-2 text-[1.05rem]">
              Plazo y más información
            </h2>
            <p className="text-[0.93rem] text-ink">{ARCO_DEADLINE}</p>
            <p className="mt-3 text-sm text-muted">
              Consulta cómo tratamos tus datos en la{' '}
              <a className="font-semibold text-primary-2 underline" href="#privacidad">
                política de privacidad
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
