import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  titulo: string;
  subtitulo: string;
  /** «3 de 12» */
  posicion: string;
  onClose: () => void;
  onAnterior?: () => void;
  onSiguiente?: () => void;
  children: ReactNode;
}

const NAV = 'inline-flex min-h-10 cursor-pointer items-center rounded-input border border-input-line bg-card px-3 text-sm font-semibold text-ink hover:enabled:border-focus disabled:cursor-not-allowed disabled:opacity-40';

/** Panel lateral modal (pantalla completa en móvil): se revisa a un postulante sin perder el lugar en la lista. */
export function RevisionDrawer({ titulo, subtitulo, posicion, onClose, onAnterior, onSiguiente, children }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const cerrar = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cerrar.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onCloseRef.current();
      if (e.key !== 'Tab') return;
      const nodes = panel.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), textarea, input, select, summary');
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
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex animate-fade justify-end bg-black/60" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="revision-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-3xl flex-col bg-card shadow-card"
      >
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          <button ref={cerrar} type="button" onClick={onClose} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-input px-1 text-sm font-semibold text-primary-2">
            <span aria-hidden="true">←</span> Volver a la lista
          </button>
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-sm text-muted" aria-live="polite">
              {posicion}
            </span>
            <button type="button" className={NAV} onClick={onAnterior} disabled={!onAnterior} aria-label="Postulante anterior">
              ←
            </button>
            <button type="button" className={NAV} onClick={onSiguiente} disabled={!onSiguiente} aria-label="Postulante siguiente">
              →
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-5 flex items-center gap-3">
            <span aria-hidden="true" className="flex size-11 flex-none items-center justify-center rounded-full bg-badge text-sm font-semibold text-badge-ink">
              {titulo.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
            </span>
            <div className="min-w-0">
              <h2 id="revision-title" className="truncate text-xl text-title">
                {titulo}
              </h2>
              <p className="text-sm text-muted">{subtitulo}</p>
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
