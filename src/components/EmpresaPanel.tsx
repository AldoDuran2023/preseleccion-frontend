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
import type { PostulacionEmpresa, Resultado, SesionEmpresa } from '../types/panel';
import { EmpresaLogin } from './EmpresaLogin';
import { Paginator } from './Paginator';
import { PostulanteFila, PostulantePanel, fecha, type ModoCv } from './PostulanteCard';
import { RevisionDrawer } from './RevisionDrawer';

const BADGE = 'rounded-md px-2 py-0.5 text-xs font-semibold';
const CHIP = 'min-h-9 cursor-pointer rounded-full border px-3 text-xs font-semibold';

/** Lo que ve la empresa sobre la publicación de cada convocatoria. */
function publicacion(c: ConvocatoriaConConteo): { texto: string; clase: string } {
  if (c.estadoPago === 'Activa') return c.estado === 'Activa' ? { texto: 'Publicada', clase: 'bg-ok text-ok-ink' } : { texto: 'Cerrada', clase: 'bg-badge text-badge-ink' };
  if (c.estadoPago === 'Pendiente de pago') return { texto: 'Pendiente de pago', clase: 'border border-notice-line/40 bg-notice text-ink' };
  if (c.estadoPago === 'Expirado') return { texto: 'Cobro vencido', clase: 'border border-danger/40 bg-card text-danger' };
  return { texto: c.estadoPago, clase: 'bg-badge text-badge-ink' };
}

const CONV_POR_PAGINA = 5;
const POST_POR_PAGINA = 8;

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
    <section id="empresa" aria-labelledby="panel-title" className="pt-10 pb-20">
      <div className="page-wrap">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold tracking-wide text-accent uppercase">Panel de empresa</p>
            <h1 id="panel-title" className="text-[clamp(1.6rem,3.5vw,2.2rem)] text-onbg">
              {sesion.razonSocial}
            </h1>
            <p className="mt-1 text-sm text-onbg-muted">
              RUC {sesion.ruc} · {sesion.representante} · {sesion.correo}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="#publicar" className="btn btn-outline">
              Publicar convocatoria
            </a>
            <button type="button" className="btn btn-ghost" onClick={() => onSalir()}>
              Cerrar sesión
            </button>
          </div>
        </header>

        {sesion.remota ? (
          <p role="note" className="aviso mt-5">
            Solo ves las convocatorias y postulantes de tu empresa. Tus decisiones se guardan en tu cuenta y cada postulante se muestra solo si aceptó compartir sus datos con la empresa.
          </p>
        ) : (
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

        {error && (
          <p role="alert" className="mt-5 text-danger">
            {error}{' '}
            <button type="button" className="cursor-pointer font-semibold underline" onClick={() => void cargar()}>
              Reintentar
            </button>
          </p>
        )}

        {!convs && !error && <p className="mt-8 text-onbg-muted">Cargando tus convocatorias…</p>}

        {convs && convs.length === 0 && (
          <div className="mt-8 rounded-card border border-line bg-card p-6 shadow-card">
            <h2 className="text-lg">Aún no tienes convocatorias</h2>
            <p className="mt-1 text-muted">Publica la primera y recibe postulaciones con preselección automática.</p>
            <a href="#publicar" className="btn btn-primary mt-4">
              Publicar convocatoria
            </a>
          </div>
        )}

        {convs && convs.length > 0 && (
          <>
            <p className="mt-5 text-sm text-onbg-muted">
              {convs.length} {convs.length === 1 ? 'convocatoria' : 'convocatorias'} · {totales.total} postulaciones · <strong className="text-onbg">{totales.pend} por revisar</strong>
            </p>
            <div className="mt-4 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
              <div className="min-w-0">
              <ul aria-label="Tus convocatorias" className="space-y-3">
                {paginaConv.items.map((c) => {
                  const pub = publicacion(c);
                  const activo = c.id === selId;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        aria-current={activo ? 'true' : undefined}
                        onClick={() => elegir(c.id)}
                        className={`w-full cursor-pointer rounded-card border bg-card p-4 text-left shadow-card transition hover:border-focus ${activo ? 'border-focus ring-2 ring-[var(--ring)]' : 'border-line'}`}
                      >
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className={`${BADGE} bg-badge text-badge-ink`}>{c.id}</span>
                          <span className={`${BADGE} ${pub.clase}`}>{pub.texto}</span>
                        </span>
                        <span className="mt-2 block text-base font-semibold text-title">{c.puesto}</span>
                        <span className="mt-1 block text-sm text-muted">
                          {c.total} {c.total === 1 ? 'postulación' : 'postulaciones'}
                          {c.total > 0 && ` · ${c.preseleccionados} presel. · ${c.revisionManual} a revisar · ${c.noPreseleccionados} no presel.`}
                        </span>
                        {c.pendientesDeRevision > 0 && <span className="mt-1 block text-xs font-semibold text-primary-2">{c.pendientesDeRevision} por revisar</span>}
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
  // Al entrar se muestra lo que falta por revisar; si ya no queda nada, todo.
  const filtroActivo: Filtro = filtro ?? (pendientes > 0 ? 'pendientes' : 'todos');
  const q = fold(busqueda.trim());
  const visibles = (lista ?? []).filter(
    (p) =>
      (filtroActivo === 'todos' ? true : filtroActivo === 'pendientes' ? p.revision === 'Pendiente' : vigenteDe(p) === filtroActivo) &&
      (!q || fold(`${p.nombre} ${p.dni} ${p.correo}`).includes(q)),
  );
  const cuenta = (r: Resultado) => (lista ?? []).filter((p) => vigenteDe(p) === r).length;
  const FILTROS: { id: Filtro; etiqueta: string }[] = [
    { id: 'pendientes', etiqueta: `Por revisar (${pendientes})` },
    { id: 'todos', etiqueta: `Todos (${lista?.length ?? 0})` },
    { id: 'Preseleccionado', etiqueta: `Preseleccionados (${cuenta('Preseleccionado')})` },
    { id: 'Revisión manual', etiqueta: `Revisión manual (${cuenta('Revisión manual')})` },
    { id: 'No preseleccionado', etiqueta: `No preseleccionados (${cuenta('No preseleccionado')})` },
  ];
  const pag = paginate(visibles, pagina, POST_POR_PAGINA);
  const idx = abierta ? visibles.findIndex((p) => p.id === abierta) : -1;
  const actual = idx >= 0 ? visibles[idx] : null;
  const abrirPorIndice = (i: number) => {
    const p = visibles[i];
    if (!p) return;
    setAbierta(p.id);
    setPagina(Math.floor(i / POST_POR_PAGINA) + 1);
  };
  const cambiarFiltro = (f: Filtro) => {
    setFiltro(f);
    setPagina(1);
  };

  return (
    <div>
      <div className="rounded-card border border-line bg-card p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`${BADGE} bg-badge text-badge-ink`}>{conv.id}</span>
          <span className={`${BADGE} ${pub.clase}`}>{pub.texto}</span>
        </div>
        <h2 className="mt-2 text-xl text-title">{conv.puesto}</h2>
        <p className="mt-1 text-sm text-muted">
          {fecha(conv.inicio)} – {fecha(conv.cierre)} · tope de {conv.tope} postulaciones
        </p>
        <p className="mt-3 text-sm text-ink">{conv.descripcion}</p>

        {conv.estadoPago === 'Pendiente de pago' && (
          <p className="aviso mt-4">
            Esta convocatoria aún no se publica: falta el pago{conv.enlaceVence ? ` (el enlace vence el ${fecha(conv.enlaceVence)})` : ''}. No recibe postulaciones hasta entonces.{' '}
            <a className="font-semibold text-primary-2 underline" href="#publicar">
              Ir a pagar
            </a>
          </p>
        )}
        {conv.estadoPago === 'Expirado' && (
          <p className="aviso mt-4">
            El enlace de pago venció y la convocatoria no se publicó.{' '}
            <a className="font-semibold text-primary-2 underline" href="#publicar">
              Generar un enlace nuevo
            </a>
          </p>
        )}
        {conv.estadoPago === 'Activa' && conv.estado === 'Cerrada' && <p className="aviso mt-4">Esta convocatoria está cerrada: ya no recibe postulaciones, pero puedes seguir revisando las que llegaron.</p>}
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
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Filtrar postulaciones">
              {FILTROS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={filtroActivo === f.id}
                  onClick={() => cambiarFiltro(f.id)}
                  className={`${CHIP} ${filtroActivo === f.id ? 'border-primary bg-primary text-white' : 'border-input-line bg-card text-ink hover:border-focus'}`}
                >
                  {f.etiqueta}
                </button>
              ))}
            </div>
            <div className="w-full sm:w-64">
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
              <ul aria-label="Postulantes" className="m-0 mt-4 grid list-none gap-2.5 p-0">
                {pag.items.map((p) => (
                  <PostulanteFila key={p.id} p={p} onAbrir={() => setAbierta(p.id)} />
                ))}
              </ul>
              <Paginator pagina={pag} onPage={setPagina} cosas="postulantes" />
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
