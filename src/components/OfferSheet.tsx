import { useEffect, useRef } from 'react';
import type { Convocatoria } from '../types/convocatoria';
import { ApplyButton, OfferDetail } from './OfferDetail';

interface Props {
  convocatoria: Convocatoria;
  formUrl: string;
  onClose: () => void;
}

/** Detalle a pantalla casi completa para móvil/tablet (diálogo modal accesible). */
export function OfferSheet({ convocatoria: c, formUrl, onClose }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onCloseRef.current();
      if (e.key !== 'Tab') return;
      const nodes = panel.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex animate-fade items-end bg-black/65" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full animate-sheet flex-col rounded-t-2xl bg-card shadow-card"
      >
        <div className="flex items-center border-b border-line px-3">
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-input px-2 text-sm font-semibold text-primary-2"
          >
            <span aria-hidden="true">←</span> Volver al listado
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <OfferDetail convocatoria={c} formUrl={formUrl} showApply={false} headingId="sheet-title" />
        </div>
        <div className="border-t border-line p-4">
          <ApplyButton puesto={c.puesto} formUrl={formUrl} />
        </div>
      </div>
    </div>
  );
}
