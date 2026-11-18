import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface Props {
  titulo: string;
  children: ReactNode;
  confirmar: string;
  cancelar?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Diálogo de confirmación accesible: Esc cancela, Tab queda dentro, devuelve el foco a quien lo abrió. */
export function ConfirmDialog({ titulo, children, confirmar, cancelar = 'Cancelar', onConfirm, onCancel }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        return cancelRef.current();
      }
      if (e.key !== 'Tab') return;
      const nodes = panel.current?.querySelectorAll<HTMLElement>('button:not([disabled])');
      if (!nodes?.length) return;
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
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 flex animate-fade items-center justify-center bg-black/65 p-4" onClick={onCancel}>
      <div ref={panel} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-card border border-line bg-card p-6 shadow-card">
        <h2 id="confirm-title" className="text-lg text-title">
          {titulo}
        </h2>
        <div className="mt-2 text-sm text-ink">{children}</div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            {cancelar}
          </button>
          <button type="button" data-autofocus className="btn btn-primary" onClick={onConfirm}>
            {confirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
