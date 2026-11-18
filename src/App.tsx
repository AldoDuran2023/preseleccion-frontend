import { useEffect, useMemo, useRef, useState } from 'react';
import { ApplyForm } from './components/ApplyForm';
import { ArcoSection } from './components/ArcoSection';
import { EmpresaPanel } from './components/EmpresaPanel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { OfferDetail } from './components/OfferDetail';
import { OfferListItem } from './components/OfferListItem';
import { OfferSheet } from './components/OfferSheet';
import { Paginator } from './components/Paginator';
import { TermsPage } from './components/TermsPage';
import { PublishFlow } from './components/PublishFlow';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { SearchBar } from './components/SearchBar';
import { Skeleton, SkeletonDetail } from './components/Skeleton';
import { StateBox } from './components/StateBox';
import { useConvocatorias } from './hooks/useConvocatorias';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { useHashRoute } from './hooks/useHashRoute';
import { useMediaQuery } from './hooks/useMediaQuery';
import { applyLinkProps } from './lib/applyLink';
import { FORM_URL } from './lib/env';
import { filterConvocatorias } from './lib/filterConvocatorias';
import { paginate } from './lib/paginate';

const PAGE_SIZE = 6;

const LAYOUT = 'mt-6 grid grid-cols-1 items-start gap-6 lg:gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]';
const CHIP =
  'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-glass-line bg-glass px-3.5 text-xs font-medium text-onbg transition-colors duration-200 hover:bg-glass-line';

export default function App() {
  const { status, items, error, refetch } = useConvocatorias();
  const [query, setQuery] = useState('');
  const [estadoSel, setEstadoSel] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [page, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query, 200);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const route = useHashRoute();
  const prevRoute = useRef(route);

  // Al cambiar de vista el navegador no sabe a dónde ir: la página principal sigue montada (oculta) para conservar búsqueda y filtros.
  useEffect(() => {
    if (route !== 'home') setSheetOpen(false);
    if (prevRoute.current === route) return;
    prevRoute.current = route;
    const target = route === 'home' ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [route]);

  const estados = useMemo(() => [...new Set(items.map((i) => i.estado))], [items]);
  const estado = estados.includes(estadoSel) ? estadoSel : '';
  const filtered = useMemo(() => filterConvocatorias(items, debouncedQuery, estado), [items, debouncedQuery, estado]);
  const pagina = paginate(filtered, page, PAGE_SIZE);
  const selected = filtered.find((c) => c.key === selectedKey) ?? (isDesktop ? pagina.items[0] : undefined);

  // Una búsqueda o filtro nuevo vuelve a la primera página.
  useEffect(() => setPage(1), [debouncedQuery, estado]);

  const goToPage = (n: number) => {
    setPage(n);
    // El listado cambia de largo: se vuelve a su cabecera para no dejar al usuario a mitad de la página nueva.
    document.getElementById('conv-count')?.scrollIntoView({ block: 'start' });
  };

  const clear = () => {
    setQuery('');
    setEstadoSel('');
  };

  const link = applyLinkProps();
  const formLink = link ? (
    <a className="btn btn-ghost" {...link}>
      Ir al formulario
    </a>
  ) : null;

  let liveMessage = '';
  if (status === 'loading') liveMessage = 'Cargando convocatorias…';
  else if (status === 'error') liveMessage = 'No se pudieron cargar las convocatorias.';
  else if (status === 'empty') liveMessage = 'No hay convocatorias activas.';
  else liveMessage = `${filtered.length} convocatoria${filtered.length === 1 ? '' : 's'} encontrada${filtered.length === 1 ? '' : 's'}.`;

  return (
    <>
      <a
        href="#contenido"
        className="skip-link btn btn-primary"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector<HTMLElement>('main:not([hidden])')?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <Header />
      <main tabIndex={-1} hidden={route !== 'home'}>
        <Hero status={status} count={items.length}>
          <SearchBar
              query={query}
              onQuery={setQuery}
              estado={estado}
              estados={estados}
              onEstado={setEstadoSel}
              onRefresh={() => void refetch()}
              loading={status === 'loading'}
              disabled={status === 'error' || status === 'empty'}
            />
        </Hero>

        <section id="convocatorias" className="pt-6 pb-20" aria-labelledby="conv-title">
          <div className="page-wrap">
            <h2 id="conv-title" className="text-[clamp(1.5rem,3vw,2rem)] text-onbg">
              Convocatorias abiertas
            </h2>


            <p className="sr-only" aria-live="polite">
              {liveMessage}
            </p>

            {status === 'loading' && (
              <div className={LAYOUT} aria-busy="true">
                <div className="grid gap-3">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} />
                  ))}
                </div>
                <div className="hidden lg:block">
                  <SkeletonDetail />
                </div>
              </div>
            )}

            {status === 'error' && (
              <StateBox
                variant="error"
                title="No pudimos cargar las convocatorias"
                message={`Ocurrió un problema al conectarnos con el servidor (${error}). Inténtalo nuevamente en unos instantes.`}
                actions={
                  <>
                    <button type="button" className="btn btn-primary" onClick={() => void refetch()}>
                      Reintentar
                    </button>
                    {formLink}
                  </>
                }
              />
            )}

            {status === 'empty' && (
              <StateBox
                title="No hay convocatorias activas"
                message="Por ahora no tenemos convocatorias abiertas. Vuelve pronto o actualiza la lista."
                actions={
                  <>
                    <button type="button" className="btn btn-primary" onClick={() => void refetch()}>
                      Actualizar
                    </button>
                    {formLink}
                  </>
                }
              />
            )}

            {status === 'success' && (
              <>
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <p id="conv-count" className="mr-2 scroll-mt-24 text-sm font-medium text-onbg">
                    {filtered.length} de {items.length} convocatoria{items.length === 1 ? '' : 's'}
                  </p>
                  {query.trim() && (
                    <button type="button" className={CHIP} onClick={() => setQuery('')}>
                      Búsqueda: “{query.trim()}” <span aria-hidden="true">×</span>
                      <span className="sr-only">Quitar búsqueda</span>
                    </button>
                  )}
                  {estado && (
                    <button type="button" className={CHIP} onClick={() => setEstadoSel('')}>
                      Estado: {estado} <span aria-hidden="true">×</span>
                      <span className="sr-only">Quitar filtro de estado</span>
                    </button>
                  )}
                  {(query.trim() || estado) && (
                    <button type="button" className="min-h-8 cursor-pointer text-xs font-semibold text-onbg underline" onClick={clear}>
                      Limpiar todo
                    </button>
                  )}
                </div>

                {filtered.length === 0 ? (
                  <StateBox
                    title="Sin resultados"
                    message="Ninguna convocatoria coincide con tu búsqueda o filtro."
                    actions={
                      <>
                        <button type="button" className="btn btn-primary" onClick={clear}>
                          Limpiar búsqueda
                        </button>
                        {formLink}
                      </>
                    }
                  />
                ) : (
                  <div className={LAYOUT.replace('mt-5', 'mt-3')}>
                    <div className="min-w-0">
                    <ul className="grid grid-cols-[minmax(0,1fr)] list-none gap-3 p-0" aria-label="Listado de convocatorias">
                      {pagina.items.map((c, i) => (
                        <OfferListItem
                          key={c.key}
                          index={i}
                          convocatoria={c}
                          query={debouncedQuery}
                          selected={selected?.key === c.key}
                          onSelect={() => {
                            setSelectedKey(c.key);
                            setSheetOpen(true);
                          }}
                        />
                      ))}
                    </ul>
                    <Paginator pagina={pagina} onPage={goToPage} cosas="convocatorias" />
                    </div>

                    {isDesktop && selected && (
                      <aside
                        aria-label="Detalle de la convocatoria"
                        className="sticky top-24 rounded-card border border-line bg-card shadow-card"
                      >
                        <div className="max-h-[calc(100vh-8rem)] overflow-y-auto p-7">
                          <OfferDetail key={selected.key} convocatoria={selected} formUrl={FORM_URL} />
                        </div>
                      </aside>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <HowItWorks />
      </main>
      {route === 'privacidad' && (
        <main tabIndex={-1}>
          <PrivacyPolicy />
        </main>
      )}
      {route === 'postular' && (
        <main tabIndex={-1}>
          <ApplyForm items={items} status={status} onRetry={() => void refetch()} />
        </main>
      )}
      {route === 'publicar' && (
        <main tabIndex={-1}>
          <PublishFlow />
        </main>
      )}
      {route === 'empresa' && (
        <main tabIndex={-1}>
          <EmpresaPanel />
        </main>
      )}
      {route === 'terminos' && (
        <main tabIndex={-1}>
          <TermsPage />
        </main>
      )}
      {route === 'derechos' && (
        <main tabIndex={-1}>
          <ArcoSection />
        </main>
      )}
      <Footer />

      {!isDesktop && sheetOpen && selected && (
        <OfferSheet convocatoria={selected} formUrl={FORM_URL} onClose={() => setSheetOpen(false)} />
      )}
    </>
  );
}
