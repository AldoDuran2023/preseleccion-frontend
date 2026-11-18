import { LAW_LINE, NOTICE_STEPS, NOTICE_SUBTITLE, NOTICE_TITLE, noticeCards } from '../content/privacidad';
import { RETENTION_MONTHS } from '../lib/env';
import { Icon } from './Icons';

const cards = noticeCards(RETENTION_MONTHS);

/** Resumen corto siempre visible; el detalle del tratamiento de datos se abre solo si la persona lo pide. */
export function PrivacyNotice() {
  return (
    <section id="antes-de-postular" aria-labelledby="notice-title" className="rounded-card border border-line bg-card p-6 shadow-card sm:p-7">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid size-12 flex-none place-items-center rounded-full bg-badge text-primary-2">
          <Icon name="shield" size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id="notice-title" className="text-[1.1rem]">
            {NOTICE_TITLE}
          </h3>
          <p className="text-sm text-muted">{NOTICE_SUBTITLE}</p>
        </div>
        <span className="rounded-full bg-badge px-3.5 py-1 text-xs font-semibold text-badge-ink">{LAW_LINE.replace('Tus datos se tratan según la ', '')}</span>
      </div>

      <details className="group mt-5 border-t border-line pt-4">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full text-sm font-semibold text-primary-2 [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Ver cómo cuidamos tus datos</span>
          <span className="hidden group-open:inline">Ocultar detalle</span>
          <Icon name="chevronDown" size={16} className="transition-transform duration-200 group-open:rotate-180" />
        </summary>

        <ul className="m-0 mt-3 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <li key={c.title} className="flex gap-3 rounded-input border border-line bg-notice/60 p-4">
              <span className="grid size-10 flex-none place-items-center rounded-input bg-card text-primary-2">
                <Icon name={c.icon} size={20} />
              </span>
              <div>
                <strong className="block text-[0.95rem] text-title">{c.title}</strong>
                <span className="text-sm text-muted">{c.text}</span>
              </div>
            </li>
          ))}
        </ul>

        <h4 className="mt-6 mb-3 text-sm font-semibold text-title">Así se da tu consentimiento</h4>
        <ol className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
          {NOTICE_STEPS.map((t, i) => (
            <li key={t} className="flex items-start gap-3 text-sm text-ink">
              <span aria-hidden="true" className="mono grid size-7 flex-none place-items-center rounded-full bg-badge text-xs font-semibold text-badge-ink">
                {i + 1}
              </span>
              <span className="pt-0.5">{t}</span>
            </li>
          ))}
        </ol>
      </details>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <a className="btn btn-ghost" href="#privacidad">
          Leer la política completa
        </a>
        <a className="btn btn-ghost" href="#derechos">
          Ejercer mis derechos
        </a>
      </div>
    </section>
  );
}
