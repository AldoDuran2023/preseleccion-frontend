import type { Convocatoria } from '../types/convocatoria';
import { Highlight } from './Highlight';
import { Icon } from './Icons';

interface Props {
  convocatoria: Convocatoria;
  selected: boolean;
  query: string;
  onSelect: () => void;
  /** Para escalonar la entrada de cada aviso. */
  index?: number;
}

/** Tarjeta corta: puesto, empresa y dos datos. El detalle completo se lee al abrirla. */
export function OfferListItem({ convocatoria: c, selected, query, onSelect, index = 0 }: Props) {
  const activa = c.estado.trim().toLowerCase() === 'activa';
  return (
    <li className="min-w-0 animate-rise" style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected}
        className="group flex w-full cursor-pointer items-center gap-4 rounded-card border border-line bg-card p-4 text-left shadow-card transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-focus/60 aria-[current=true]:border-focus aria-[current=true]:shadow-[0_0_0_3px_var(--ring)] sm:p-5"
      >
        <span aria-hidden="true" className="hidden size-12 flex-none place-items-center rounded-input bg-badge text-badge-ink sm:grid">
          <Icon name="briefcase" size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[1.05rem] leading-snug font-semibold text-title">
            <Highlight text={c.puesto} query={query} />
          </span>
          {c.empresa && (
            <span className="block truncate text-sm text-muted">
              <Highlight text={c.empresa} query={query} />
            </span>
          )}
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <span aria-hidden="true" className={`size-2 rounded-full ${activa ? 'bg-ok-ink' : 'bg-muted'}`} />
              {c.estado}
            </span>
            <span>{c.obligatorios.length} requisito{c.obligatorios.length === 1 ? '' : 's'}</span>
            <span className="mono text-[0.72rem]">{c.idConvocatoria}</span>
          </span>
        </span>
        <Icon name="arrowRight" size={18} className="flex-none text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary-2" />
      </button>
    </li>
  );
}
