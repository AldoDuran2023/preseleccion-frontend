import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { TERMS_INTRO, TERMS_UPDATED, TERMS_VERSION, termsSections } from '../content/terminosPago';
import { formatDate } from '../content/privacidad';
import { VIGENCIA_HORAS, calcularImporte, soles } from '../lib/pago';

const sections = termsSections(VIGENCIA_HORAS, soles(calcularImporte().total));

/** Términos y condiciones completos en un diálogo: se leen sin salir del formulario ni perder lo escrito. */
export function TermsModal({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        return onCloseRef.current();
      }
      if (e.key !== 'Tab') return;
      e.stopImmediatePropagation();
      const nodes = panel.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 flex animate-fade items-center justify-center bg-black/65 p-3 sm:p-4" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-card border border-line bg-card shadow-card focus:outline-none"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 id="terms-modal-title" className="text-[1.2rem]">
              Términos y condiciones de la compra
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Versión {TERMS_VERSION} · actualizados el {formatDate(TERMS_UPDATED)}
            </p>
          </div>
          <button type="button" className="btn btn-ghost min-h-9 px-3 py-1 text-sm" onClick={onClose} aria-label="Cerrar términos y condiciones">
            ✕
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 text-[0.92rem] text-ink">
          <p className="mb-4">{TERMS_INTRO}</p>
          <div className="grid gap-5">
            {sections.map((s, i) => (
              <section key={s.id} aria-labelledby={`tm-${s.id}`}>
                <h3 id={`tm-${s.id}`} className="text-[1rem]">
                  {i + 1}. {s.title}
                </h3>
                <div className="mt-1.5 grid gap-2">
                  {s.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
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
                </div>
              </section>
            ))}
          </div>
          <p className="mt-5 text-sm">
            Datos personales del pago:{' '}
            <a className="font-semibold text-primary-2 underline" href="#privacidad-pagos-datos" target="_blank" rel="noopener noreferrer">
              ver la política de privacidad<span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
            .
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line px-5 py-4 sm:flex-row sm:justify-end">
          <a className="btn btn-ghost" href="#terminos" target="_blank" rel="noopener noreferrer">
            Abrir en una página<span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
