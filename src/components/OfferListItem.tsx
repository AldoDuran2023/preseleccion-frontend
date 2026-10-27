import type { Convocatoria } from '../types/convocatoria';
import { Highlight } from './Highlight';

const BADGE = 'rounded-full px-2.5 py-0.5 text-xs font-semibold';

interface Props {
  convocatoria: Convocatoria;
  selected: boolean;
  query: string;
  onSelect: () => void;
}

export function OfferListItem({ convocatoria: c, selected, query, onSelect }: Props) {
  const activa = c.estado.trim().toLowerCase() === 'activa';
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected}
        className="group flex w-full cursor-pointer flex-col gap-1 rounded-card border border-line bg-card p-4 text-left shadow-card ring-2 ring-transparent transition duration-200 hover:-translate-y-0.5 hover:ring-primary-2/40 aria-[current=true]:ring-focus motion-reduce:hover:transform-none"
      >
        <span className="flex items-center justify-between gap-2">
          <span className={`${BADGE} bg-badge text-badge-ink`}>{c.idConvocatoria}</span>
          <span className={`${BADGE} ${activa ? 'bg-ok text-ok-ink' : 'bg-badge text-badge-ink'}`}>{c.estado}</span>
        </span>
        <span className="mt-1 line-clamp-1 text-[1.05rem] leading-6 font-semibold text-title">
          <Highlight text={c.puesto} query={query} />
        </span>
        <span className="line-clamp-2 min-h-10 text-sm leading-5 text-muted">
          <Highlight text={c.descripcion} query={query} />
        </span>
        <span className="mt-2 flex items-center justify-between text-xs text-muted">
          <span>
            ✓ {c.obligatorios.length} obligatorio{c.obligatorios.length === 1 ? '' : 's'}
            {c.deseables.length > 0 && <> · ★ {c.deseables.length} deseable{c.deseables.length === 1 ? '' : 's'}</>}
          </span>
          <span aria-hidden="true" className="text-primary-2 transition-transform duration-150 group-hover:translate-x-0.5">
            Ver detalle →
          </span>
        </span>
      </button>
    </li>
  );
}
