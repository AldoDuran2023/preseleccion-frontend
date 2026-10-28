import { LAW_LINE, NOTICE_STEPS, NOTICE_SUBTITLE, NOTICE_TITLE, noticeCards } from '../content/privacidad';
import { RETENTION_MONTHS } from '../lib/env';
import { Icon } from './Icons';
import { Reveal } from './Reveal';

const cards = noticeCards(RETENTION_MONTHS);

export function PrivacyNotice() {
  return (
    <section id="antes-de-postular" aria-labelledby="notice-title" className="overflow-hidden rounded-card border border-line bg-card shadow-card">
      <div className="flex flex-wrap items-center gap-3 border-b border-line bg-notice px-6 py-4">
        <span className="grid size-10 flex-none place-items-center rounded-full bg-notice-line text-white">
          <Icon name="shield" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id="notice-title" className="text-[1.05rem]">
            {NOTICE_TITLE}
          </h3>
          <p className="text-sm text-muted">{NOTICE_SUBTITLE}</p>
        </div>
        <span className="rounded-full bg-badge px-3 py-1 text-xs font-semibold text-badge-ink">{LAW_LINE.replace('Tus datos se tratan según la ', '')}</span>
      </div>

      <ul className="grid list-none gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => (
          <Reveal as="li" key={c.title} delay={i * 90} className="group flex gap-3 rounded-input border border-line bg-notice/60 p-4 transition-shadow duration-200 hover:shadow-card">
            <span className="grid size-10 flex-none place-items-center rounded-input bg-card text-primary-2 shadow-sm transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:transform-none">
              <Icon name={c.icon} />
            </span>
            <div>
              <strong className="block text-[0.95rem] text-title">{c.title}</strong>
              <span className="text-sm text-muted">{c.text}</span>
            </div>
          </Reveal>
        ))}
      </ul>

      <div className="border-t border-line bg-notice/50 px-6 py-5">
        <h4 className="mb-3 text-sm font-semibold text-title">Así se da tu consentimiento</h4>
        <ol className="grid list-none gap-3 p-0 sm:grid-cols-3">
          {NOTICE_STEPS.map((t, i) => (
            <li key={t} className="flex items-start gap-3 text-sm text-ink">
              <span aria-hidden="true" className="grid size-7 flex-none place-items-center rounded-full bg-step text-xs font-semibold text-step-ink">
                {i + 1}
              </span>
              <span className="pt-0.5">{t}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line px-6 py-4">
        <a className="btn btn-primary" href="#privacidad">
          Leer la política completa
        </a>
        <a className="btn btn-ghost" href="#derechos">
          Ejercer mis derechos
        </a>
        <a className="ml-auto inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary-2 underline" href="#convocatorias">
          Ver convocatorias <span aria-hidden="true">↑</span>
        </a>
      </div>
    </section>
  );
}
