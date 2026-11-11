import { useEffect, useMemo, useState } from 'react';
import { ACADEMIC_NOTICE, LAST_UPDATED, POLICY_INTRO, VERSION_NOTE, essentials, formatDate, policySections } from '../content/privacidad';
import { paymentPrivacySections } from '../content/terminosPago';
import { useActiveSection } from '../hooks/useActiveSection';
import { POLICY_VERSION, RETENTION_MONTHS } from '../lib/env';
import { VIGENCIA_HORAS } from '../lib/pago';
import { ArcoButton, ContactEmail } from './ContactLinks';
import { Icon } from './Icons';

const LINK = 'font-semibold text-primary-2 underline';
const sections = [...policySections(RETENTION_MONTHS), ...paymentPrivacySections(VIGENCIA_HORAS)];
const cards = essentials(RETENTION_MONTHS);
const VERSION_ID = 'version';
const ALL_IDS = [...sections.map((s) => s.id), VERSION_ID];

const sectionDomId = (id: string) => `privacidad-${id}`;

export function PrivacyPolicy() {
  const [open, setOpen] = useState<Set<string>>(() => new Set(ALL_IDS));
  const active = useActiveSection(ALL_IDS.map(sectionDomId));

  const setAll = (value: boolean) => setOpen(new Set(value ? ALL_IDS : []));
  const toggle = (id: string, value: boolean) =>
    setOpen((prev) => {
      if (prev.has(id) === value) return prev;
      const next = new Set(prev);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });

  // Un enlace a una sección contraída la abre.
  useEffect(() => {
    const reveal = () => {
      const id = window.location.hash.slice(1);
      const match = ALL_IDS.find((x) => sectionDomId(x) === id);
      if (match) {
        toggle(match, true);
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
      }
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);

  const toc = useMemo(
    () => (
      <ol className="grid list-none gap-0.5 p-0 text-sm">
        {[...sections, { id: VERSION_ID, title: 'Versión de la política' }].map((s, i) => {
          const current = active === sectionDomId(s.id);
          return (
            <li key={s.id}>
              <a
                href={`#${sectionDomId(s.id)}`}
                aria-current={current ? 'true' : undefined}
                className={`flex min-h-9 items-center gap-2 rounded-input px-2 py-1 no-underline transition-colors hover:bg-badge ${
                  current ? 'bg-badge font-semibold text-primary-2' : 'text-ink'
                }`}
              >
                <span aria-hidden="true" className="w-5 flex-none text-right text-xs text-muted">
                  {i + 1}
                </span>
                {s.title}
              </a>
            </li>
          );
        })}
      </ol>
    ),
    [active],
  );

  return (
    <section id="privacidad" aria-labelledby="priv-title" className="pt-10 pb-20">
      <div className="page-wrap">
        <a href="#top" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-onbg underline">
          <span aria-hidden="true">←</span> Volver al inicio
        </a>

        <header className="max-w-3xl">
          <p className="mb-2 text-sm font-semibold tracking-wide text-accent uppercase">Ley N.° 29733 · D.S. N.° 016-2024-JUS</p>
          <h1 id="priv-title" className="text-[clamp(1.8rem,4vw,2.6rem)] text-onbg">
            Política de privacidad
          </h1>
          <p className="mt-3 text-onbg-muted">{POLICY_INTRO}</p>
          <p className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-onbg">
            <span className="rounded-full border border-glass-line bg-glass px-3 py-1">Versión {POLICY_VERSION}</span>
            <span className="rounded-full border border-glass-line bg-glass px-3 py-1">Actualizada el {formatDate(LAST_UPDATED)}</span>
          </p>
          <p role="note" className="aviso mt-5">
            <strong>{ACADEMIC_NOTICE}</strong>
          </p>
        </header>

        <section aria-labelledby="priv-essentials" className="mt-10">
          <h2 id="priv-essentials" className="mb-1 text-[1.35rem] text-onbg">
            Lo esencial, en 30 segundos
          </h2>
          <p className="mb-4 text-sm text-onbg-muted">Un resumen para que sepas qué pasa con tus datos. El detalle está más abajo.</p>
          <ul className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => (
              <li key={c.title} className="flex gap-3 rounded-card border border-line bg-card p-4 shadow-card">
                <span className="grid size-10 flex-none place-items-center rounded-input bg-badge text-primary-2">
                  <Icon name={c.icon} />
                </span>
                <div>
                  <h3 className="text-[0.98rem]">{c.title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{c.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
          <aside aria-label="Índice de la política" className="lg:sticky lg:top-20">
            <details className="rounded-card border border-line bg-card p-3 shadow-card lg:hidden">
              <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-title">
                <Icon name="menu" size={18} /> Índice
              </summary>
              <div className="mt-2">{toc}</div>
            </details>
            <nav aria-label="Índice" className="hidden rounded-card border border-line bg-card p-3 shadow-card lg:block">
              <p className="px-2 pb-2 text-xs font-semibold tracking-wide text-muted uppercase">En esta página</p>
              {toc}
            </nav>
          </aside>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-onbg-muted">{sections.length + 1} secciones</p>
              <div className="flex gap-2">
                <button type="button" className="btn btn-ghost min-h-9 px-3 py-1 text-sm" onClick={() => setAll(true)}>
                  Expandir todo
                </button>
                <button type="button" className="btn btn-ghost min-h-9 px-3 py-1 text-sm" onClick={() => setAll(false)}>
                  Contraer todo
                </button>
              </div>
            </div>

            <div className="grid gap-3">
              {sections.map((s, i) => (
                <details
                  key={s.id}
                  id={sectionDomId(s.id)}
                  open={open.has(s.id)}
                  onToggle={(e) => toggle(s.id, e.currentTarget.open)}
                  className="group scroll-mt-24 rounded-card border border-line bg-card shadow-card"
                >
                  <summary className="flex cursor-pointer list-none items-start gap-3 p-5 [&::-webkit-details-marker]:hidden">
                    <span aria-hidden="true" className="grid size-8 flex-none place-items-center rounded-full bg-step text-sm font-semibold text-step-ink">
                      {i + 1}
                    </span>
                    <span className="flex-1">
                      <h2 className="text-[1.08rem]">{s.title}</h2>
                      <span className="mt-0.5 block text-sm text-muted">{s.lead}</span>
                    </span>
                    <span aria-hidden="true" className="mt-1 text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none">
                      ▾
                    </span>
                  </summary>
                  <div className="grid gap-3 border-t border-line px-5 py-4 text-[0.95rem] text-ink sm:pl-16">
                    {s.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                    {s.table && (
                      <div className="overflow-x-auto rounded-input border border-line">
                        <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                          <caption className="sr-only">{s.table.caption}</caption>
                          <thead className="bg-badge text-badge-ink">
                            <tr>
                              {s.table.head.map((h) => (
                                <th key={h} scope="col" className="px-3 py-2 font-semibold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {s.table.rows.map((r) => (
                              <tr key={r[0]} className="border-t border-line align-top">
                                <th scope="row" className="px-3 py-2 font-semibold text-title">
                                  {r[0]}
                                </th>
                                {r.slice(1).map((c) => (
                                  <td key={c} className="px-3 py-2">
                                    {c}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <p className="border-t border-line px-3 py-2 text-sm text-muted">{s.table.caption}</p>
                      </div>
                    )}
                    {s.items && (
                      <ul className="list-disc pl-5">
                        {s.items.map((it) => (
                          <li key={it}>{it}</li>
                        ))}
                      </ul>
                    )}
                    {s.closing?.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                    {s.id === 'ia' && (
                      <ol aria-label="Niveles de la preselección" className="grid list-none gap-2 p-0 sm:grid-cols-3">
                        {['Preseleccionado', 'Revisión manual', 'No preseleccionado'].map((n) => (
                          <li key={n} className="rounded-input border border-line bg-notice px-3 py-2 text-center text-sm font-semibold text-title">
                            {n}
                          </li>
                        ))}
                      </ol>
                    )}
                    {(s.id === 'titular' || s.id === 'arco') && (
                      <p>
                        Correo de contacto: <ContactEmail subject={s.id === 'arco' ? 'Solicitud de derechos ARCO' : undefined} />
                      </p>
                    )}
                    {s.id === 'arco' && (
                      <div className="flex flex-wrap gap-3">
                        <ArcoButton />
                        <a className="btn btn-ghost" href="#derechos">
                          Ver mis derechos
                        </a>
                      </div>
                    )}
                  </div>
                </details>
              ))}

              <details
                id={sectionDomId(VERSION_ID)}
                open={open.has(VERSION_ID)}
                onToggle={(e) => toggle(VERSION_ID, e.currentTarget.open)}
                className="group scroll-mt-24 rounded-card border border-line bg-card shadow-card"
              >
                <summary className="flex cursor-pointer list-none items-start gap-3 p-5 [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="grid size-8 flex-none place-items-center rounded-full bg-step text-sm font-semibold text-step-ink">
                    {sections.length + 1}
                  </span>
                  <span className="flex-1">
                    <h2 className="text-[1.08rem]">Versión de la política</h2>
                    <span className="mt-0.5 block text-sm text-muted">Qué versión estás leyendo y cuándo se actualizó.</span>
                  </span>
                  <span aria-hidden="true" className="mt-1 text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none">
                    ▾
                  </span>
                </summary>
                <div className="border-t border-line px-5 py-4 text-[0.95rem] text-ink sm:pl-16">
                  <p>
                    Versión actual: <strong>{POLICY_VERSION}</strong>. Última actualización: {formatDate(LAST_UPDATED)}.
                  </p>
                  <ul className="mt-3 list-disc pl-5 text-sm">
                    <li>
                      <strong>{POLICY_VERSION}</strong> · {formatDate(LAST_UPDATED)}: {VERSION_NOTE}
                    </li>
                  </ul>
                </div>
              </details>
            </div>

            <aside aria-labelledby="priv-help" className="aviso mt-6">
              <h2 id="priv-help" className="mb-1 text-[1.05rem]">
                ¿Tienes dudas o quieres ejercer tus derechos?
              </h2>
              <p className="mb-3">
                Escríbenos a <ContactEmail subject="Consulta sobre privacidad" /> o presenta una solicitud.
              </p>
              <div className="flex flex-wrap gap-3">
                <ArcoButton />
                <a className="btn btn-ghost" href="#derechos">
                  Ver mis derechos
                </a>
              </div>
              <p className="mt-3 text-sm">
                <a className={LINK} href="#convocatorias">
                  Volver a las convocatorias
                </a>
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
