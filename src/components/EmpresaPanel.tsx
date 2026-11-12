import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  cerrarSesion,
  guardarRevision,
  listarConvocatorias,
  listarPostulaciones,
  obtenerSesion,
  restablecerDemo,
  vigenteDe,
  type ConvocatoriaConConteo,
} from '../lib/panelApi';
import type { PostulacionEmpresa, Resultado, SesionEmpresa } from '../types/panel';
import { EmpresaLogin } from './EmpresaLogin';
import { PostulanteCard, fecha } from './PostulanteCard';

const BADGE = 'rounded-md px-2 py-0.5 text-xs font-semibold';
const CHIP = 'min-h-9 cursor-pointer rounded-full border px-3 text-xs font-semibold';

/** Lo que ve la empresa sobre la publicación de cada convocatoria. */
function publicacion(c: ConvocatoriaConConteo): { texto: string; clase: string } {
  if (c.estadoPago === 'Activa') return c.estado === 'Activa' ? { texto: 'Publicada', clase: 'bg-ok text-ok-ink' } : { texto: 'Cerrada', clase: 'bg-badge text-badge-ink' };
  if (c.estadoPago === 'Pendiente de pago') return { texto: 'Pendiente de pago', clase: 'border border-notice-line/40 bg-notice text-ink' };
  if (c.estadoPago === 'Expirado') return { texto: 'Cobro vencido', clase: 'border border-danger/40 bg-card text-danger' };
  return { texto: c.estadoPago, clase: 'bg-badge text-badge-ink' };
}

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
              <ul aria-label="Tus convocatorias" className="space-y-3">
                {convs.map((c) => {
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
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [error, setError] = useState('');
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

  const visibles = (lista ?? []).filter((p) => (filtro === 'todos' ? true : filtro === 'pendientes' ? p.revision === 'Pendiente' : vigenteDe(p) === filtro));
  const FILTROS: { id: Filtro; etiqueta: string }[] = [
    { id: 'todos', etiqueta: `Todos (${lista?.length ?? 0})` },
    { id: 'pendientes', etiqueta: `Por revisar (${(lista ?? []).filter((p) => p.revision === 'Pendiente').length})` },
    { id: 'Preseleccionado', etiqueta: 'Preseleccionados' },
    { id: 'Revisión manual', etiqueta: 'Revisión manual' },
    { id: 'No preseleccionado', etiqueta: 'No preseleccionados' },
  ];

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
          <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Filtrar postulaciones">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={filtro === f.id}
                onClick={() => setFiltro(f.id)}
                className={`${CHIP} ${filtro === f.id ? 'border-primary bg-primary text-white' : 'border-input-line bg-card text-ink hover:border-focus'}`}
              >
                {f.etiqueta}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-4">
            {visibles.map((p) => (
              <PostulanteCard key={p.id} p={p} onGuardar={guardar} />
            ))}
            {visibles.length === 0 && <p className="text-onbg-muted">Ninguna postulación coincide con este filtro.</p>}
          </div>
        </>
      )}
    </div>
  );
}
