import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { paginate } from '../lib/paginate';
import { fold } from '../lib/filterConvocatorias';
import {
  cerrarSesion,
  cvDisponible,
  guardarRevision,
  listarConvocatorias,
  listarPostulaciones,
  obtenerCv,
  obtenerSesion,
  restablecerDemo,
  vigenteDe,
  type ConvocatoriaConConteo,
} from '../lib/panelApi';
import { resumenDe } from '../lib/requisitos';
import type { PostulacionEmpresa, Resultado, SesionEmpresa } from '../types/panel';
import { EmpresaLogin } from './EmpresaLogin';
import { Icon } from './Icons';
import { Paginator } from './Paginator';
import { PagosSection } from './PagosSection';
import { MapaCalor } from './MapaCalor';
import { PostulanteTabla, PostulantePanel, fecha, type ModoCv } from './PostulanteCard';
import { RevisionDrawer } from './RevisionDrawer';

const BADGE = 'rounded-full px-2.5 py-0.5 text-xs font-semibold';
const CHIP = 'min-h-9 cursor-pointer rounded-full border px-3 text-xs font-semibold';

type Orden = 'fecha-desc' | 'fecha-asc' | 'nombre-asc' | 'coincidencia-desc';

/** Lo que ve la empresa sobre la publicación de cada convocatoria. */
function publicacion(c: ConvocatoriaConConteo): { texto: string; clase: string } {
  if (c.estadoPago === 'Activa') return c.estado === 'Activa' ? { texto: 'Publicada', clase: 'bg-ok text-ok-ink' } : { texto: 'Cerrada', clase: 'bg-badge text-badge-ink' };
  if (c.estadoPago === 'Pendiente de pago') return { texto: 'Pendiente de pago', clase: 'border border-notice-line/40 bg-notice text-ink' };
  if (c.estadoPago === 'Expirado') return { texto: 'Cobro vencido', clase: 'border border-danger/40 bg-card text-danger' };
  return { texto: c.estadoPago, clase: 'bg-badge text-badge-ink' };
}

const CONV_POR_PAGINA = 5;
const POST_POR_PAGINAS = [10, 15, 25] as const;

type Filtro = 'todos' | 'pendientes' | Resultado;

export function EmpresaPanel() {
  const [sesion, setSesion] = useState<SesionEmpresa | null>(() => obtenerSesion());
  const [aviso, setAviso] = useState('');
  const salir = useCallback((mensaje = '') => {
    cerrarSesion();
    setSesion(null);
    setAviso(mensaje);
  }, []);

  if (!sesion) {
    return (
      <EmpresaLogin
        aviso={aviso}
        onLogin={(s) => {
          setAviso('');
          setSesion(s);
        }}
      />
    );
  }
  return <Contenido sesion={sesion} onSalir={salir} />;
}

function Contenido({ sesion, onSalir }: { sesion: SesionEmpresa; onSalir: (mensaje?: string) => void }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [convs, setConvs] = useState<ConvocatoriaConConteo[] | null>(null);
  const [selId, setSelId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pagConv, setPagConv] = useState(1);
  const [vista, setVista] = useState<'convocatorias' | 'pagos'>('convocatorias');

  const cargar = useCallback(async () => {
    try {
      const data = await listarConvocatorias(sesion);
      setConvs(data);
      // Al entrar se abre la primera convocatoria que ya tiene postulaciones; una recién creada y sin pagar no tiene nada que revisar.
      setSelId((actual) => (actual && data.some((c) => c.id === actual) ? actual : (data.find((c) => c.total > 0) ?? data[0])?.id ?? null));
      setError('');
    } catch (e) {
      if (e instanceof Error && e.message === 'sesion-expirada') onSalir('Tu sesión venció. Vuelve a entrar.');
      else setError('No pudimos cargar tus convocatorias.');
    }
  }, [sesion, onSalir]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const sel = convs?.find((c) => c.id === selId) ?? null;
  const totales = useMemo(() => (convs ?? []).reduce((a, c) => ({ total: a.total + c.total, pend: a.pend + c.pendientesDeRevision }), { total: 0, pend: 0 }), [convs]);

  const paginaConv = paginate(convs ?? [], pagConv, CONV_POR_PAGINA);

  const elegir = (id: string) => {
    setSelId(id);
    if (!isDesktop) requestAnimationFrame(() => document.getElementById('panel-detalle')?.scrollIntoView({ block: 'start' }));
  };

  return (
    <section id="empresa" aria-labelledby="panel-title" className="pt-6 pb-14">
      <div className="w-full px-5 sm:px-8 lg:px-10">
        <header className="flex flex-wrap items-center justify-between gap-4 animate-rise">
          <div className="flex min-w-0 items-center gap-4">
            <span aria-hidden="true" className="grid size-12 flex-none place-items-center rounded-input bg-badge text-primary-2">
              <Icon name="building" size={24} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 id="panel-title" className="truncate text-[clamp(1.4rem,3vw,1.9rem)] leading-tight text-onbg">
                  {sesion.razonSocial}
                </h1>
                {sesion.remota && (
                  <div className="group relative flex-none self-center">
                    <button
                      type="button"
                      aria-label="Información sobre privacidad del panel"
                      className="grid size-6 cursor-default place-items-center rounded-full text-muted transition-colors hover:text-primary focus-visible:text-primary"
                    >
                      <Icon name="info" size={18} />
                    </button>
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute left-1/2 top-full z-20 mt-2 w-72 -translate-x-1/2 rounded-card border border-line bg-card p-3.5 text-sm text-ink opacity-0 shadow-card transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      <p className="font-semibold text-title">Privacidad y datos</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        Solo ves las convocatorias y postulantes de tu empresa. Tus decisiones se guardan en tu cuenta y cada postulante aparece únicamente si aceptó compartir sus datos contigo.
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <p className="mono mt-0.5 truncate text-xs text-onbg-muted">
                RUC {sesion.ruc} · {sesion.representante} · {sesion.correo}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="#publicar" className="btn btn-primary">
              <Icon name="send" size={17} />
              Publicar convocatoria
            </a>
            <button type="button" className="btn btn-ghost" onClick={() => onSalir()}>
              Cerrar sesión
            </button>
          </div>
        </header>

        <div role="tablist" aria-label="Secciones del panel" className="mt-6 inline-flex gap-1 rounded-full border border-line bg-card p-1 shadow-card">
          {(['convocatorias', 'pagos'] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={vista === v}
              onClick={() => setVista(v)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-200 ${vista === v ? 'bg-primary text-on-primary' : 'text-ink hover:bg-badge'}`}
            >
              <Icon name={v === 'convocatorias' ? 'briefcase' : 'receipt'} size={16} />
              {v === 'convocatorias' ? 'Convocatorias' : 'Pagos'}
            </button>
          ))}
        </div>

        {vista === 'pagos' && <PagosSection sesion={sesion} onSalir={onSalir} />}

        {!sesion.remota && (
          <div role="note" className="aviso mt-5">
            <strong>Demostración con datos ficticios.</strong> Solo ves las convocatorias y postulantes de tu empresa; las decisiones que guardes quedan en este navegador.{' '}
            <button
              type="button"
              className="cursor-pointer font-semibold text-primary-2 underline"
              onClick={() => {
                restablecerDemo();
                void cargar();
              }}
            >
              Restablecer datos de la demostración
            </button>
          </div>
        )}

        {vista === 'convocatorias' && error && (
          <p role="alert" className="mt-5 text-danger">
            {error}{' '}
            <button type="button" className="cursor-pointer font-semibold underline" onClick={() => void cargar()}>
              Reintentar
            </button>
          </p>
        )}

        {vista === 'convocatorias' && !convs && !error && <p className="mt-8 text-onbg-muted">Cargando tus convocatorias…</p>}

        {vista === 'convocatorias' && convs && convs.length === 0 && (
          <div className="mt-6 animate-rise rounded-card border border-line bg-card p-8 text-center shadow-card">
            <span aria-hidden="true" className="mx-auto mb-3 grid size-12 place-items-center rounded-input bg-badge text-primary-2">
              <Icon name="briefcase" size={24} />
            </span>
            <h2 className="text-lg">Aún no tienes convocatorias</h2>
            <p className="mx-auto mt-1 max-w-md text-muted">Publica la primera y recibe postulaciones con preselección automática.</p>
            <a href="#publicar" className="btn btn-primary mt-4">
              <Icon name="send" size={17} />
              Publicar convocatoria
            </a>
          </div>
        )}

        {vista === 'convocatorias' && convs && convs.length > 0 && (
          <>
            <p className="mt-5 flex flex-wrap gap-2 text-sm text-onbg-muted">
              <span className="rounded-full border border-line bg-card px-3 py-1">
                <strong className="mono text-onbg">{convs.length}</strong> {convs.length === 1 ? 'convocatoria' : 'convocatorias'}
              </span>
              <span className="rounded-full border border-line bg-card px-3 py-1">
                <strong className="mono text-onbg">{totales.total}</strong> postulaciones
              </span>
              <span className={`rounded-full border px-3 py-1 ${totales.pend > 0 ? 'border-focus bg-notice text-title' : 'border-line bg-card'}`}>
                <strong className="mono">{totales.pend}</strong> por revisar
              </span>
            </p>
            <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
              <div className="min-w-0 lg:sticky lg:top-24">
              <ul aria-label="Tus convocatorias" className="space-y-2.5">
                {paginaConv.items.map((c) => {
                  const pub = publicacion(c);
                  const activo = c.id === selId;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        aria-current={activo ? 'true' : undefined}
                        onClick={() => elegir(c.id)}
                        className={`w-full cursor-pointer rounded-card border bg-card p-4 text-left shadow-card transition duration-200 hover:border-focus ${activo ? 'border-focus ring-2 ring-[var(--ring)]' : 'border-line'}`}
                      >
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className={`${BADGE} mono bg-badge text-badge-ink`}>{c.id}</span>
                          <span className={`${BADGE} ${pub.clase}`}>{pub.texto}</span>
                        </span>
                        <span className="mt-2 block text-[0.9rem] font-semibold text-title leading-snug">{c.puesto}</span>
                        <span className="mt-1 block text-xs text-muted">
                          {c.total} {c.total === 1 ? 'postulación' : 'postulaciones'}
                          {c.total > 0 && ` · ${c.preseleccionados} presel. · ${c.revisionManual} rev. · ${c.noPreseleccionados} no presel.`}
                        </span>
                        {c.pendientesDeRevision > 0 && <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary"><span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />{c.pendientesDeRevision} por revisar</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <Paginator pagina={paginaConv} onPage={setPagConv} cosas="convocatorias" />
              </div>

              <div id="panel-detalle" className="min-w-0 scroll-mt-24">
                {sel && <Detalle key={sel.id} sesion={sesion} conv={sel} onCambio={cargar} onSalir={onSalir} />}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Detalle({ sesion, conv, onCambio, onSalir }: { sesion: SesionEmpresa; conv: ConvocatoriaConConteo; onCambio: () => Promise<void>; onSalir: (m?: string) => void }) {
  const [lista, setLista] = useState<PostulacionEmpresa[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [postPorPagina, setPostPorPagina] = useState<typeof POST_POR_PAGINAS[number]>(10);
  const [orden, setOrden] = useState<Orden>('fecha-desc');
  const [vista, setVista] = useState<'lista' | 'mapa'>('lista');
  const [abierta, setAbierta] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [guardado, setGuardado] = useState('');
  const pub = publicacion(conv);

  useEffect(() => {
    let vivo = true;
    listarPostulaciones(sesion, conv.id)
      .then((d) => vivo && setLista(d))
      .catch((e: unknown) => {
        if (!vivo) return;
        if (e instanceof Error && e.message === 'sesion-expirada') onSalir('Tu sesión venció. Vuelve a entrar.');
        else setError('No pudimos cargar las postulaciones.');
      });
    return () => {
      vivo = false;
    };
  }, [sesion, conv.id, onSalir]);

  const guardar = async (id: string, datos: { resultadoFinal: Resultado; nota: string }) => {
    const actualizada = await guardarRevision(sesion, id, datos);
    setLista((l) => l?.map((p) => (p.id === id ? actualizada : p)) ?? l);
    await onCambio();
  };

  /** Abre o descarga el CV pidiéndolo al servidor; la pestaña se abre antes de esperar para que el navegador no la bloquee. */
  const verCv = async (id: string, modo: ModoCv, nombre: string) => {
    const ventana = modo === 'ver' ? window.open('', '_blank') : null;
    try {
      const blob = await obtenerCv(sesion, id);
      const url = URL.createObjectURL(blob);
      if (modo === 'ver') {
        if (ventana) {
          ventana.opener = null;
          ventana.location.href = url;
        } else window.open(url, '_blank');
      } else {
        const a = document.createElement('a');
        a.href = url;
        a.download = `CV - ${nombre}.${blob.type.includes('pdf') ? 'pdf' : blob.type.includes('wordprocessingml') ? 'docx' : 'bin'}`;
        a.click();
      }
      setTimeout(() => URL.revokeObjectURL(url), 120_000);
    } catch (e) {
      ventana?.close();
      if (e instanceof Error && e.message === 'sesion-expirada') onSalir('Tu sesión venció. Vuelve a entrar.');
      throw e;
    }
  };

  const pendientes = (lista ?? []).filter((p) => p.revision === 'Pendiente').length;
  const filtroActivo: Filtro = filtro ?? (pendientes > 0 ? 'pendientes' : 'todos');
  const q = fold(busqueda.trim());

  const filtrados = (lista ?? []).filter(
    (p) =>
      (filtroActivo === 'todos' ? true : filtroActivo === 'pendientes' ? p.revision === 'Pendiente' : vigenteDe(p) === filtroActivo) &&
      (!q || fold(`${p.nombre} ${p.dni} ${p.correo}`).includes(q)),
  );

  const visibles = useMemo(() => {
    const copy = [...filtrados];
    if (orden === 'fecha-desc') copy.sort((a, b) => b.fechaAnalisis.localeCompare(a.fechaAnalisis));
    else if (orden === 'fecha-asc') copy.sort((a, b) => a.fechaAnalisis.localeCompare(b.fechaAnalisis));
    else if (orden === 'nombre-asc') copy.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    else if (orden === 'coincidencia-desc') copy.sort((a, b) => (resumenDe(b).pct ?? -1) - (resumenDe(a).pct ?? -1));
    return copy;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lista, filtroActivo, q, orden]);

  const cuenta = (r: Resultado) => (lista ?? []).filter((p) => vigenteDe(p) === r).length;
  const FILTROS: { id: Filtro; etiqueta: string }[] = [
    { id: 'todos', etiqueta: `Todos (${lista?.length ?? 0})` },
    { id: 'pendientes', etiqueta: `Por revisar (${pendientes})` },
    { id: 'Preseleccionado', etiqueta: `Preseleccionados (${cuenta('Preseleccionado')})` },
    { id: 'Revisión manual', etiqueta: `Rev. manual (${cuenta('Revisión manual')})` },
    { id: 'No preseleccionado', etiqueta: `No presel. (${cuenta('No preseleccionado')})` },
  ];

  const pag = paginate(visibles, pagina, postPorPagina);
  const idx = abierta ? visibles.findIndex((p) => p.id === abierta) : -1;
  const actual = idx >= 0 ? visibles[idx] : null;
  const abrirPorIndice = (i: number) => {
    const p = visibles[i];
    if (!p) return;
    setAbierta(p.id);
    setPagina(Math.floor(i / postPorPagina) + 1);
  };
  const cambiarFiltro = (f: Filtro) => {
    setFiltro(f);
    setPagina(1);
  };

  const barra = [
    { r: 'Preseleccionado' as const, n: cuenta('Preseleccionado'), c: 'bg-ok-ink', t: 'presel.' },
    { r: 'Revisión manual' as const, n: cuenta('Revisión manual'), c: 'bg-notice-line', t: 'rev. manual' },
    { r: 'No preseleccionado' as const, n: cuenta('No preseleccionado'), c: 'bg-danger', t: 'no presel.' },
  ];
  const totalLista = lista?.length ?? 0;

  return (
    <div>
      {/* Cabecera compacta: lo esencial en dos líneas; la descripción se abre bajo demanda. */}
      <div className="rounded-card border border-line bg-card px-5 py-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="truncate text-lg text-title">{conv.puesto}</h2>
            <span className={`${BADGE} bg-badge text-badge-ink`}>{conv.id}</span>
            <span className={`${BADGE} ${pub.clase}`}>{pub.texto}</span>
          </div>
          <p className="text-xs text-muted">
            {fecha(conv.inicio)} – {fecha(conv.cierre)} · tope {conv.tope} · <strong className="text-ink">{conv.total} postulaciones</strong>
            {pendientes > 0 && <> · <strong className="text-primary">{pendientes} por revisar</strong></>}
          </p>
        </div>

        {totalLista > 0 && (
          <div className="mt-2.5">
            <div className="flex h-1.5 overflow-hidden rounded-full bg-skeleton" role="img" aria-label={barra.map((x) => `${x.n} ${x.t}`).join(', ')}>
              {barra.map((x) => x.n > 0 && <span key={x.r} className={x.c} style={{ width: `${(x.n / totalLista) * 100}%` }} />)}
            </div>
            <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
              {barra.map((x) => (
                <span key={x.r} className="inline-flex items-center gap-1"><span aria-hidden="true" className={`size-2 rounded-full ${x.c}`} />{x.n} {x.t}</span>
              ))}
            </p>
          </div>
        )}

        <details className="group mt-2">
          <summary className="cursor-pointer list-none text-xs font-semibold text-primary-2 [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-1 group-open:hidden">Ver descripción y requisitos <Icon name="chevronDown" size={14} /></span>
            <span className="hidden items-center gap-1 group-open:inline-flex">Ocultar descripción <Icon name="chevronDown" size={14} className="rotate-180" /></span>
          </summary>
          <p className="mt-2 text-sm text-ink">{conv.descripcion}</p>
          <div className="mt-2 grid gap-3 text-sm sm:grid-cols-2">
            <div><p className="text-xs font-semibold uppercase text-muted">Obligatorios</p><ul className="mt-1 list-disc pl-4 text-ink">{conv.obligatorios.map((r) => <li key={r}>{r}</li>)}</ul></div>
            {conv.deseables.length > 0 && <div><p className="text-xs font-semibold uppercase text-muted">Deseables</p><ul className="mt-1 list-disc pl-4 text-ink">{conv.deseables.map((r) => <li key={r}>{r}</li>)}</ul></div>}
          </div>
        </details>

        {conv.estadoPago === 'Pendiente de pago' && (
          <p className="aviso mt-3">
            Esta convocatoria aún no se publica: falta el pago{conv.enlaceVence ? ` (el enlace vence el ${fecha(conv.enlaceVence)})` : ''}. No recibe postulaciones hasta entonces.{' '}
            <a className="font-semibold text-primary-2 underline" href="#publicar">
              Ir a pagar
            </a>
          </p>
        )}
        {conv.estadoPago === 'Expirado' && (
          <p className="aviso mt-3">
            El enlace de pago venció y la convocatoria no se publicó.{' '}
            <a className="font-semibold text-primary-2 underline" href="#publicar">
              Generar un enlace nuevo
            </a>
          </p>
        )}
        {conv.estadoPago === 'Activa' && conv.estado === 'Cerrada' && <p className="aviso mt-3">Esta convocatoria está cerrada: ya no recibe postulaciones, pero puedes seguir revisando las que llegaron.</p>}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-danger">
          {error}
        </p>
      )}
      {!lista && !error && <p className="mt-5 text-onbg-muted">Cargando postulaciones…</p>}

      {lista && lista.length === 0 && !error && (
        <p className="mt-5 rounded-card border border-line bg-card p-5 text-muted shadow-card">Todavía no hay postulaciones para esta convocatoria.</p>
      )}

      {lista && lista.length > 0 && (
        <>
          {/* Barra de herramientas */}
          <div className="mt-5 space-y-3">
            {/* Filtros de chip */}
            <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Filtrar postulaciones">
              {FILTROS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={filtroActivo === f.id}
                  onClick={() => cambiarFiltro(f.id)}
                  className={`${CHIP} ${filtroActivo === f.id ? 'border-primary bg-primary text-on-primary' : 'border-input-line bg-card text-ink hover:border-focus'}`}
                >
                  {f.etiqueta}
                </button>
              ))}
            </div>
            <div role="tablist" aria-label="Vista de postulantes" className="inline-flex rounded-full border border-input-line bg-card p-0.5">
              {([['lista', 'Lista'], ['mapa', 'Mapa de calor']] as const).map(([v, t]) => (
                <button key={v} type="button" role="tab" aria-selected={vista === v} onClick={() => setVista(v)} className={`min-h-8 cursor-pointer rounded-full px-3 text-xs font-semibold ${vista === v ? 'bg-primary text-on-primary' : 'text-ink hover:text-primary-2'}`}>
                  {t}
                </button>
              ))}
            </div>
            </div>

            {/* Búsqueda + ordenamiento + por página */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-0 flex-1">
                <label htmlFor="buscar-postulante" className="sr-only">
                  Buscar postulante por nombre, DNI o correo
                </label>
                <input
                  id="buscar-postulante"
                  type="search"
                  className="field min-h-9 py-1.5 text-sm"
                  placeholder="Buscar nombre, DNI o correo…"
                  value={busqueda}
                  onChange={(e) => {
                    setBusqueda(e.target.value);
                    setPagina(1);
                  }}
                  autoComplete="off"
                />
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <label htmlFor="orden-postulantes" className="sr-only">Ordenar por</label>
                <select
                  id="orden-postulantes"
                  className="field min-h-9 py-1.5 text-sm"
                  value={orden}
                  onChange={(e) => { setOrden(e.target.value as Orden); setPagina(1); }}
                >
                  <option value="fecha-desc">Fecha ↓</option>
                  <option value="fecha-asc">Fecha ↑</option>
                  <option value="nombre-asc">Nombre A–Z</option>
                  <option value="coincidencia-desc">Coincidencia ↓</option>
                </select>

                <label htmlFor="por-pagina" className="sr-only">Registros por página</label>
                <select
                  id="por-pagina"
                  className="field min-h-9 py-1.5 text-sm"
                  value={postPorPagina}
                  onChange={(e) => { setPostPorPagina(Number(e.target.value) as typeof POST_POR_PAGINAS[number]); setPagina(1); }}
                >
                  {POST_POR_PAGINAS.map((n) => (
                    <option key={n} value={n}>{n} por página</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {pendientes > 0 && filtroActivo === 'pendientes' && visibles.length > 0 && !q && (
            <button type="button" className="btn btn-primary mt-4" onClick={() => abrirPorIndice(0)}>
              Empezar a revisar ({pendientes})
            </button>
          )}

          {visibles.length === 0 ? (
            <p className="mt-4 rounded-card border border-line bg-card p-5 text-muted shadow-card">
              {filtroActivo === 'pendientes' && !q ? '¡Al día! No tienes postulaciones por revisar.' : 'Ninguna postulación coincide con este filtro.'}{' '}
              {filtroActivo !== 'todos' && (
                <button type="button" className="cursor-pointer font-semibold text-primary-2 underline" onClick={() => { cambiarFiltro('todos'); setBusqueda(''); }}>
                  Ver todas
                </button>
              )}
            </p>
          ) : (
            <>
              {vista === 'mapa' && <MapaCalor items={pag.items} todos={visibles} onAbrir={setAbierta} />}
              {/* Tabla de postulantes */}
              {vista === 'lista' && <div className="mt-4 overflow-x-auto rounded-card border border-line shadow-card">
                <table className="w-full min-w-[640px] border-collapse bg-card text-sm">
                  <thead>
                    <tr className="border-b border-line bg-page text-left">
                      <th scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Postulante</th>
                      <th scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Resultado IA</th>
                      <th scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Coincidencia</th>
                      <th scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Estado RR. HH.</th>
                      <th scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Fecha</th>
                      <th scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted"><span className="sr-only">Acciones</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {pag.items.map((p) => (
                      <PostulanteTabla key={p.id} p={p} onAbrir={() => setAbierta(p.id)} />
                    ))}
                  </tbody>
                </table>
              </div>}

              {/* Paginación mejorada */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className="text-sm text-onbg-muted" aria-live="polite">
                  Mostrando {pag.from}–{pag.to} de {pag.total} postulantes
                </p>
                <Paginator pagina={pag} onPage={setPagina} cosas="postulantes" />
              </div>
            </>
          )}
        </>
      )}

      <p role="status" className={guardado ? 'mt-3 text-sm font-medium text-ok-ink' : 'sr-only'}>
        {guardado}
      </p>

      {actual && (
        <RevisionDrawer
          titulo={actual.nombre}
          subtitulo={`DNI ${actual.dni} · ${actual.correo} · ${actual.telefono}`}
          posicion={`${idx + 1} de ${visibles.length}`}
          onClose={() => setAbierta(null)}
          onAnterior={idx > 0 ? () => abrirPorIndice(idx - 1) : undefined}
          onSiguiente={idx < visibles.length - 1 ? () => abrirPorIndice(idx + 1) : undefined}
        >
          <PostulantePanel
            key={actual.id}
            p={actual}
            onGuardar={guardar}
            onVerCv={cvDisponible(sesion) ? verCv : undefined}
            haySiguiente={idx < visibles.length - 1}
            onSiguiente={() => abrirPorIndice(idx + 1)}
            onGuardado={(siguiente) => {
              // El siguiente se calcula con la lista de antes de guardar, para que el filtro «Por revisar» no lo corra de lugar.
              setGuardado(`Revisión de ${actual.nombre} guardada.`);
              if (siguiente) setAbierta(visibles[idx + 1]?.id ?? null);
            }}
          />
        </RevisionDrawer>
      )}
    </div>
  );
}
