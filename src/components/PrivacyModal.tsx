import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CONSENT_NOTE, MODAL_INTRO, MODAL_TITLE, noticeItems } from '../content/privacidad';
import { RETENTION_MONTHS } from '../lib/env';

interface Props {
  puesto: string;
  formUrl: string;
  /** Si se indica, «Continuar» llama a esta función en vez de abrir `formUrl` en otra pestaña. */
  onContinue?: () => void;
  onClose: () => void;
}

/** Resumen del tratamiento de datos antes de abrir el formulario. Se muestra siempre; no guarda nada. */
export function PrivacyModal({ puesto, formUrl, onContinue, onClose }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();

    // En fase de captura para que no se active también el diálogo que haya debajo (OfferSheet).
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

  const proceed = () => {
    if (onContinue) onContinue();
    else window.open(formUrl, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-fade items-center justify-center overflow-y-auto bg-black/65 p-4"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-modal-title"
        aria-describedby="privacy-modal-desc"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-card border border-line bg-card p-6 shadow-card focus:outline-none"
      >
        <h2 id="privacy-modal-title" className="mb-1 text-[1.2rem]">
          {MODAL_TITLE}
        </h2>
        <p className="mb-3 text-sm text-muted">Postulación: {puesto}</p>
        <div id="privacy-modal-desc" className="grid gap-3 text-[0.92rem] text-ink">
          <p>{MODAL_INTRO}</p>
          <ul className="grid list-disc gap-1 pl-5">
            {noticeItems(RETENTION_MONTHS).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="aviso">{CONSENT_NOTE}</p>
          <p>
            <a className="font-semibold text-primary-2 underline" href="#privacidad" target="_blank" rel="noopener noreferrer">
              Leer la política de privacidad
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
          </p>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="btn btn-primary" onClick={proceed}>
            Continuar al formulario
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
