import { Icon } from './Icons';

interface Props {
  query: string;
  onQuery: (value: string) => void;
  estado: string;
  estados: string[];
  onEstado: (value: string) => void;
  onRefresh: () => void;
  loading: boolean;
  disabled?: boolean;
}

export function SearchBar({ query, onQuery, estado, estados, onEstado, onRefresh, loading, disabled }: Props) {
  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-60 flex-1">
        <label htmlFor="buscar" className="sr-only">Buscar convocatorias</label>
        <Icon name="search" size={19} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
        <input
          id="buscar"
          type="search"
          className="field min-h-12 rounded-full pl-12"
          placeholder="Busca por puesto, empresa o requisito"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          autoComplete="off"
          disabled={disabled}
        />
      </div>

      {estados.length > 1 && (
        <div>
          <label htmlFor="estado" className="sr-only">Filtrar por estado</label>
          <select id="estado" className="field min-h-12 rounded-full pr-8" value={estado} onChange={(e) => onEstado(e.target.value)} disabled={disabled}>
            <option value="">Todos los estados</option>
            {estados.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>
      )}

      <button type="button" className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full border border-input-line bg-card text-ink transition-colors duration-200 hover:border-focus hover:text-primary-2 disabled:opacity-60" onClick={onRefresh} disabled={loading} aria-label={loading ? 'Actualizando avisos' : 'Actualizar avisos'} title="Actualizar">
        <Icon name="refresh" size={18} className={loading ? 'animate-spin' : undefined} />
      </button>
    </form>
  );
}
