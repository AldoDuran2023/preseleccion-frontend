import { termsSections, TERMS_INTRO, TERMS_UPDATED, TERMS_VERSION } from '../content/terminosPago';
import { ACADEMIC_NOTICE, formatDate } from '../content/privacidad';
import { VIGENCIA_HORAS, calcularImporte, soles } from '../lib/pago';
import { ContactEmail } from './ContactLinks';

const sections = termsSections(VIGENCIA_HORAS, soles(calcularImporte().total));

export function TermsPage() {
  return (
    <section id="terminos" aria-labelledby="terms-title" className="pt-10 pb-20">
      <div className="page-wrap">
        <a href="#top" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-onbg underline">
          <span aria-hidden="true">←</span> Volver al inicio
        </a>
        <header className="max-w-3xl">
          <p className="mb-2 text-sm font-semibold tracking-wide text-accent uppercase">Compra de publicaciones</p>
          <h1 id="terms-title" className="text-[clamp(1.8rem,4vw,2.6rem)] text-onbg">
            Términos y condiciones de la compra
          </h1>
          <p className="mt-3 text-onbg-muted">{TERMS_INTRO}</p>
          <p className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-onbg">
            <span className="rounded-full border border-glass-line bg-glass px-3 py-1">Versión {TERMS_VERSION}</span>
            <span className="rounded-full border border-glass-line bg-glass px-3 py-1">Actualizados el {formatDate(TERMS_UPDATED)}</span>
          </p>
          <p role="note" className="aviso mt-5">
            <strong>{ACADEMIC_NOTICE}.</strong> Borrador: los plazos y montos son de ejemplo y no constituyen asesoría legal.
          </p>
        </header>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
          <nav aria-label="Índice" className="rounded-card border border-line bg-card p-3 shadow-card lg:sticky lg:top-20">
            <p className="px-2 pb-2 text-xs font-semibold tracking-wide text-muted uppercase">En esta página</p>
            <ol className="grid list-none gap-0.5 p-0 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#terminos-${s.id}`} className="flex min-h-9 items-center gap-2 rounded-input px-2 py-1 text-ink no-underline hover:bg-badge">
                    <span aria-hidden="true" className="w-5 flex-none text-right text-xs text-muted">{i + 1}</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="grid gap-3">
            {sections.map((s, i) => (
              <article key={s.id} id={`terminos-${s.id}`} className="scroll-mt-24 rounded-card border border-line bg-card p-5 shadow-card">
                <h2 className="flex items-start gap-3 text-[1.08rem]">
                  <span aria-hidden="true" className="grid size-8 flex-none place-items-center rounded-full bg-step text-sm font-semibold text-step-ink">{i + 1}</span>
                  <span>
                    {s.title}
                    <span className="mt-0.5 block text-sm font-normal text-muted">{s.lead}</span>
                  </span>
                </h2>
                <div className="mt-3 grid gap-3 text-[0.95rem] text-ink sm:pl-11">
                  {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
                  {s.items && <ul className="list-disc pl-5">{s.items.map((it) => <li key={it}>{it}</li>)}</ul>}
                  {s.closing?.map((p) => <p key={p}>{p}</p>)}
                  {s.id === 'datos' && (
                    <p>
                      <a className="font-semibold text-primary-2 underline" href="#privacidad-pagos-datos">Ver privacidad del módulo de pago</a>
                    </p>
                  )}
                  {s.id === 'reclamos' && <p>Contacto: <ContactEmail subject="Consulta sobre una compra" /></p>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
