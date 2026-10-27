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
    <form role="search" onSubmit={(e) => e.preventDefault()} className="grid grid-cols-1 gap-3 min-[720px]:grid-cols-[1fr_220px_auto]">
      <div className="relative">
        <label htmlFor="buscar" className="sr-only">Buscar convocatorias</label>
        <svg className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="buscar"
          type="search"
          className="field pl-10.5"
          placeholder="Buscar por puesto, ID o requisito…"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          autoComplete="off"
          disabled={disabled}
        />
      </div>

      <div>
        <label htmlFor="estado" className="sr-only">Filtrar por estado</label>
        <select id="estado" className="field" value={estado} onChange={(e) => onEstado(e.target.value)} disabled={disabled || estados.length < 2}>
          <option value="">Todos los estados</option>
          {estados.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>
      </div>

      <button type="button" className="btn btn-ghost" onClick={onRefresh} disabled={loading}>
        <svg className={loading ? 'animate-spin' : undefined} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" />
        </svg>
        {loading ? 'Actualizando…' : 'Actualizar'}
      </button>
    </form>
  );
}
