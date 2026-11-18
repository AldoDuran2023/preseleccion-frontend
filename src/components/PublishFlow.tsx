import { useRef, useState, type FormEvent } from 'react';
import {
  EMPTY_PUBLICAR,
  ESCENARIOS,
  PUBLICAR_ORDER,
  VIGENCIA_HORAS,
  calcularImporte,
  crearCobroSimulado,
  soles,
  validatePublicar,
  validatePublicarField,
  type Cobro,
  type Escenario,
  type MedioPago,
  type PublicarField,
  type PublicarValues,
} from '../lib/pago';
import { PrecioCobro } from './PrecioCobro';
import { TermsModal } from './TermsModal';
import { PUBLICACION_DIAS, TERMS_VERSION } from '../content/terminosPago';
import { MpCheckoutMock } from './MpCheckoutMock';
import { PaymentResult } from './PaymentResult';
import { PagoRetorno } from './PagoRetorno';
import { readPagoRetorno } from '../hooks/useHashRoute';
import { PAGO_MODO, PAGO_URL } from '../lib/env';
import { crearCobro, guardarPendiente } from '../lib/pagoApi';
import { obtenerSesion, perfilFacturacion } from '../lib/panelApi';
import type { SesionEmpresa } from '../types/panel';
import { PERFILES_REFERENCIA } from '../content/perfilesReferencia';
import { ConfirmDialog } from './ConfirmDialog';
import { Icon } from './Icons';
import { PageHeader } from './PageHeader';

type Step = 'datos' | 'resumen' | 'checkout' | 'resultado' | 'retorno';

/** Con URL de pago configurada se cobra de verdad con Mercado Pago a través de n8n; sin ella, todo se simula en el sitio. */
const REAL = PAGO_URL !== '';

/** La empresa con sesión ya registró su RUC, razón social y correo de facturación: no se le piden de nuevo. */
function valoresIniciales(sesion: SesionEmpresa | null): PublicarValues {
  return sesion ? { ...EMPTY_PUBLICAR, ...perfilFacturacion(sesion), autorizaOutsourcing: true } : EMPTY_PUBLICAR;
}
const STEPS: { id: Step; label: string }[] = [
  { id: 'datos', label: 'Datos' },
  { id: 'resumen', label: 'Resumen' },
  { id: 'checkout', label: 'Pago' },
  { id: 'resultado', label: 'Resultado' },
];

const LABEL = 'mb-1 block text-sm font-medium text-title';
const ERROR = 'mt-1 text-sm text-danger';

export function PublishFlow() {
  const [sesion] = useState(() => obtenerSesion());
  const [retorno] = useState(() => (REAL ? readPagoRetorno() : null));
  const [step, setStep] = useState<Step>(retorno ? 'retorno' : 'datos');
  const [values, setValues] = useState<PublicarValues>(() => valoresIniciales(sesion));
  const [pagando, setPagando] = useState(false);
  const [errorPago, setErrorPago] = useState('');
  const [touched, setTouched] = useState<Partial<Record<PublicarField, boolean>>>({});
  const [cobro, setCobro] = useState<Cobro | null>(null);
  const [escenario, setEscenario] = useState<Escenario>('approved');
  const [termsOpen, setTermsOpen] = useState(false);
  const [acepta, setAcepta] = useState(false);
  const [aceptaError, setAceptaError] = useState(false);
  const [aceptadoEn, setAceptadoEn] = useState<Date | null>(null);
  const [mostrarEscenario, setMostrarEscenario] = useState<Escenario>('approved');
  const formRef = useRef<HTMLFormElement>(null);

  const errors = validatePublicar(values);
  const shown = (f: PublicarField) => (touched[f] ? errors[f] : undefined);
  const set = <K extends keyof PublicarValues>(k: K, v: PublicarValues[K]) => setValues((p) => ({ ...p, [k]: v }));
  /** Perfil de referencia elegido y el que está pendiente de confirmar (si la empresa ya editó lo que dejó el anterior). */
  const [perfilId, setPerfilId] = useState('');
  const [perfilPendiente, setPerfilPendiente] = useState<string | null>(null);

  const camposDe = (perfil: (typeof PERFILES_REFERENCIA)[number] | undefined) => ({
    puesto: perfil?.puesto ?? '',
    descripcion: perfil?.descripcion ?? '',
    requisitos: perfil?.obligatorios.join('\n') ?? '',
    deseables: perfil?.deseables.join('\n') ?? '',
  });
  /** Todos los campos del perfil se cambian a la vez, para que puesto, descripción y requisitos siempre coincidan. */
  const poner = (id: string) => {
    const perfil = PERFILES_REFERENCIA.find((x) => x.id === id);
    setPerfilId(id);
    setPerfilPendiente(null);
    if (perfil) setValues((p) => ({ ...p, ...camposDe(perfil) }));
    setTouched((t) => ({ ...t, puesto: false, descripcion: false, requisitos: false }));
  };
  /** ¿La empresa escribió algo que no viene del perfil actual (o de nada)? Solo entonces se pide confirmar antes de reemplazar. */
  const editado = () => {
    const base = camposDe(PERFILES_REFERENCIA.find((x) => x.id === perfilId));
    return (['puesto', 'descripcion', 'requisitos', 'deseables'] as const).some((k) => values[k].trim() !== base[k].trim() && values[k].trim() !== '');
  };
  const elegirPerfil = (id: string) => {
    if (!id) return;
    if (editado()) setPerfilPendiente(id);
    else poner(id);
  };
  const field = (f: PublicarField) => ({
    id: `pub-${f}`,
    'aria-invalid': shown(f) ? true : undefined,
    'aria-describedby': shown(f) ? `pub-${f}-error` : undefined,
    onBlur: () => setTouched((t) => ({ ...t, [f]: true })),
  });
  const error = (f: PublicarField) =>
    shown(f) ? (
      <p id={`pub-${f}-error`} role="alert" className={ERROR}>
        {errors[f]}
      </p>
    ) : null;

  const go = (s: Step) => {
    setStep(s);
    window.scrollTo(0, 0);
  };

  const onDatos = (e: FormEvent) => {
    e.preventDefault();
    setTouched(Object.fromEntries(PUBLICAR_ORDER.map((f) => [f, true])));
    const first = PUBLICAR_ORDER.find((f) => validatePublicarField(f, values));
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#pub-${first}`)?.focus();
      return;
    }
    go('resumen');
  };

  // Flujo A: crear el cobro (preferencia de Checkout Pro) y llevar a la empresa a Mercado Pago.
  const irAPagar = async () => {
    if (!acepta) {
      setAceptaError(true);
      document.getElementById('pub-acepta')?.focus();
      return;
    }
    setAceptadoEn(new Date());
    if (REAL && sesion) {
      setErrorPago('');
      setPagando(true);
      const r = await crearCobro({ correo: sesion.correo, puesto: values.puesto.trim(), descripcion: values.descripcion.trim(), requisitosObligatorios: values.requisitos.trim(), requisitosDeseables: values.deseables.trim(), perfilReferencia: perfilId }, PAGO_URL);
      setPagando(false);
      if (!r.ok) return setErrorPago(r.message);
      guardarPendiente({ id: r.idConvocatoria, puesto: values.puesto.trim(), correo: values.correoFacturacion });
      window.location.assign(r.initPoint);
      return;
    }
    setCobro(crearCobroSimulado());
    setMostrarEscenario(escenario);
    go('checkout');
  };

  const onPaid = (_medio: MedioPago) => {
    // En la simulación el medio no cambia nada: manda el escenario elegido en el panel.
    setMostrarEscenario(escenario);
    go('resultado');
  };

  const reset = () => {
    if (window.location.hash.includes('?')) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#publicar`);
    setErrorPago('');
    setValues(valoresIniciales(sesion));
    setPerfilId('');
    setPerfilPendiente(null);
    setTouched({});
    setCobro(null);
    setAcepta(false);
    setAceptaError(false);
    go('datos');
  };

  const importe = calcularImporte();
  const bloqueado = REAL && !sesion && step !== 'retorno';
  const vista: Step | 'gate' = bloqueado ? 'gate' : step;
  const idx = STEPS.findIndex((s) => s.id === (step === 'retorno' ? 'resultado' : step));

  return (
    <section id="publicar" aria-labelledby="pub-title" className="pt-6 pb-14">
      <div className="page-wrap max-w-5xl">
        <PageHeader icon="send" title="Publica tu convocatoria" titleId="pub-title" backHref={sesion ? '#empresa' : '#top'} backLabel={sesion ? 'Volver a mi panel' : 'Volver al inicio'}>
          Pagas una sola vez y se activa en cuanto Mercado Pago confirma el pago.
        </PageHeader>

        <ol className="mt-5 flex items-center gap-2 text-sm" aria-label="Pasos">
          {STEPS.map((s, i) => (
            <li key={s.id} aria-current={i === idx ? 'step' : undefined} className={`flex items-center gap-2 ${i < STEPS.length - 1 ? 'flex-1' : ''} ${i <= idx ? 'text-onbg' : 'text-onbg-muted'}`}>
              <span
                className={`mono grid size-8 flex-none place-items-center rounded-full text-xs font-bold transition-colors duration-300 ${
                  i < idx ? 'bg-ok text-ok-ink' : i === idx ? 'bg-primary text-on-primary' : 'border border-input-line'
                }`}
              >
                {i < idx ? <Icon name="check" size={16} /> : i + 1}
              </span>
              <span className={`${i === idx ? 'inline' : 'hidden sm:inline'} font-medium`}>{s.label}</span>
              {i < STEPS.length - 1 && <span aria-hidden="true" className={`h-0.5 flex-1 rounded-full ${i < idx ? 'bg-ok' : 'bg-line'}`} />}
            </li>
          ))}
        </ol>

        <div className={vista === 'datos' ? 'mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8' : 'mt-5 max-w-3xl'}>
          {vista === 'datos' && (
            <div className="lg:col-start-2 lg:row-start-1">
              <PrecioCobro />
            </div>
          )}
          {vista === 'gate' && (
            <div className="rounded-card border border-line bg-card p-6 shadow-card sm:p-8">
              <h2 className="flex items-center gap-2.5 text-[1.05rem]"><span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-badge text-primary-2"><Icon name="lock" size={17} /></span>Inicia sesión para publicar</h2>
              <p className="mt-2 text-muted">
                Para publicar una convocatoria entra con tu empresa. Así no repites tu RUC ni tus datos de facturación, y ves tus convocatorias y postulantes en tu panel.
              </p>
              <a href="#empresa" className="btn btn-primary mt-5">
                Entrar a mi panel
                <Icon name="arrowRight" size={18} />
              </a>
            </div>
          )}

          {perfilPendiente && (
            <ConfirmDialog titulo="¿Cambiar de perfil?" confirmar="Sí, reemplazar" onConfirm={() => poner(perfilPendiente)} onCancel={() => setPerfilPendiente(null)}>
              <p>
                Vas a pasar a <strong>{PERFILES_REFERENCIA.find((x) => x.id === perfilPendiente)?.puesto}</strong>. Se reemplazarán el puesto, la descripción y los requisitos que ya escribiste.
              </p>
            </ConfirmDialog>
          )}

          {vista === 'retorno' && retorno && <PagoRetorno resultado={retorno.resultado} idConvocatoria={retorno.id} onRestart={reset} />}

          {vista === 'datos' && (
            <form ref={formRef} noValidate onSubmit={onDatos} className="animate-rise rounded-card border border-line bg-card p-5 shadow-card sm:p-7 lg:col-start-1 lg:row-start-1">
              <h2 className="flex items-center gap-2.5 text-[1.05rem]"><span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-badge text-primary-2"><Icon name="briefcase" size={17} /></span>Datos de la convocatoria</h2>
              <div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="pub-perfil" className={LABEL}>
                    Partir de un perfil <span className="font-normal text-muted">(opcional)</span>
                  </label>
                  <select id="pub-perfil" className="field" value={perfilId} onChange={(e) => elegirPerfil(e.target.value)}>
                    <option value="">Elegir un perfil de referencia…</option>
                    {PERFILES_REFERENCIA.map((x) => (
                      <option key={x.id} value={x.id}>{x.puesto}</option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-muted">Rellena puesto, descripción y requisitos como punto de partida; puedes editarlos o agregar los tuyos.</p>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="pub-puesto" className={LABEL}>Puesto</label>
                  <input className="field" {...field('puesto')} value={values.puesto} onChange={(e) => set('puesto', e.target.value)} placeholder="Ej. Analista de datos" />
                  {error('puesto')}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="pub-descripcion" className={LABEL}>Descripción</label>
                  <textarea className="field min-h-24" {...field('descripcion')} value={values.descripcion} onChange={(e) => set('descripcion', e.target.value)} />
                  {error('descripcion')}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="pub-requisitos" className={LABEL}>Requisitos obligatorios (uno por línea)</label>
                  <textarea className="field min-h-24" {...field('requisitos')} value={values.requisitos} onChange={(e) => set('requisitos', e.target.value)} />
                  {error('requisitos')}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="pub-deseables" className={LABEL}>
                    Requisitos deseables <span className="font-normal text-muted">(opcional, uno por línea)</span>
                  </label>
                  <textarea id="pub-deseables" className="field min-h-20" value={values.deseables} onChange={(e) => set('deseables', e.target.value)} />
                </div>
              </div>

              {sesion ? (
                <div className="mt-8">
                  <h2 className="flex items-center gap-2.5 text-[1.05rem]"><span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-badge text-primary-2"><Icon name="receipt" size={17} /></span>Datos de facturación</h2>
                  <p className="aviso mt-3">
                    Facturaremos a <strong>{values.razonSocial}</strong> · RUC {values.ruc}. El comprobante irá a {values.correoFacturacion}. Estos datos los registraste una sola vez; no hace falta escribirlos de nuevo.{' '}
                    <a className="font-semibold text-primary-2 underline" href="#empresa">
                      Ir a mi panel
                    </a>
                  </p>
                </div>
              ) : (
              <>
              <h2 className="mt-8 flex items-center gap-2.5 text-[1.05rem]"><span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-badge text-primary-2"><Icon name="receipt" size={17} /></span>Datos de facturación</h2>
              <div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pub-ruc" className={LABEL}>RUC</label>
                  <input className="field" {...field('ruc')} value={values.ruc} inputMode="numeric" maxLength={11} placeholder="11 dígitos" onChange={(e) => set('ruc', e.target.value.replace(/\D/g, '').slice(0, 11))} />
                  {error('ruc')}
                </div>
                <div>
                  <label htmlFor="pub-razonSocial" className={LABEL}>Razón social</label>
                  <input className="field" {...field('razonSocial')} value={values.razonSocial} onChange={(e) => set('razonSocial', e.target.value)} />
                  {error('razonSocial')}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="pub-correoFacturacion" className={LABEL}>Correo de facturación</label>
                  <input className="field" type="email" {...field('correoFacturacion')} value={values.correoFacturacion} onChange={(e) => set('correoFacturacion', e.target.value)} autoComplete="email" />
                  <p className="mt-1 text-sm text-muted">Aquí enviamos el enlace de pago y, luego, el comprobante (factura si tienes RUC).</p>
                  {error('correoFacturacion')}
                </div>
                <div className="sm:col-span-2">
                  <label className={`flex cursor-pointer items-start gap-3 rounded-input border p-3.5 text-sm leading-relaxed text-ink ${values.autorizaOutsourcing ? 'border-focus bg-notice' : 'border-input-line bg-card hover:border-focus'}`}>
                    <input
                      type="checkbox"
                      {...field('autorizaOutsourcing')}
                      checked={values.autorizaOutsourcing}
                      onChange={(e) => {
                        set('autorizaOutsourcing', e.target.checked);
                        setTouched((t) => ({ ...t, autorizaOutsourcing: true }));
                      }}
                      className="mt-0.5 size-5 flex-none cursor-pointer accent-primary-2"
                    />
                    <span>
                      Autorizo al outsourcing contable a emitir mi comprobante y presentarlo ante SUNAT, usando un usuario secundario de Clave SOL. Nunca
                      compartiré mi clave principal.
                    </span>
                  </label>
                  {error('autorizaOutsourcing')}
                </div>
              </div>
              </>
              )}
              <div className="sticky bottom-0 z-10 -mx-5 mt-6 -mb-5 flex items-center justify-between gap-3 rounded-b-card border-t border-line bg-card px-5 py-3 sm:-mx-7 sm:-mb-7 sm:px-7">
                <p className="text-sm text-muted">
                  Total <strong className="text-base text-title">{soles(importe.total)}</strong> <span className="hidden sm:inline">· IGV incluido</span>
                </p>
                <button type="submit" className="btn btn-primary min-h-12 sm:min-w-52">Continuar al pago<Icon name="arrowRight" size={18} /></button>
              </div>
            </form>
          )}

          {vista === 'resumen' && (
            <div className="animate-rise rounded-card border border-line bg-card p-5 shadow-card sm:p-7">
              <h2 className="flex items-center gap-2.5 text-[1.05rem]"><span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-badge text-primary-2"><Icon name="receipt" size={17} /></span>Resumen del cobro</h2>
              <dl className="mt-4 grid gap-2.5 rounded-input bg-glass p-4 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-muted">Convocatoria</dt><dd className="text-right font-medium text-title">{values.puesto}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Facturar a</dt><dd className="text-right font-medium text-title">{values.razonSocial} · RUC {values.ruc}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Concepto</dt><dd className="text-right">Publicación de convocatoria</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Publicación (sin IGV)</dt><dd>{soles(importe.subtotal)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">IGV (18 %)</dt><dd>{soles(importe.igv)}</dd></div>
                <div className="flex justify-between gap-4 border-t border-line pt-2 text-base font-bold text-title"><dt>Total a pagar (IGV incluido)</dt><dd>{soles(importe.total)}</dd></div>
              </dl>
              <p className="mt-4 text-sm text-muted">
                El total incluye el IGV y cubre: publicación por {PUBLICACION_DIAS} días, recepción de postulaciones, preselección automatizada, panel de revisión y tu comprobante electrónico.
              </p>
              <ul className="mt-3 grid gap-1.5 text-sm text-muted">
                <li>• Pagas en Mercado Pago con tarjeta, Yape o PagoEfectivo. Alfa Lobo no ve ni guarda tus datos de pago.</li>
                <li>• El enlace de pago vale {VIGENCIA_HORAS} horas{REAL ? '.' : ` y también se envía a ${values.correoFacturacion}.`}</li>
                <li>• La convocatoria se publica solo cuando el pago queda aprobado, sin suscripción ni cargos automáticos.</li>
                <li>• Si no llega a publicarse por una falla del servicio, se reembolsa (detalle en los términos).</li>
              </ul>
              <div className="mt-4">
                <label className={`flex cursor-pointer items-start gap-3 rounded-input border p-3.5 text-sm leading-relaxed text-ink transition-colors ${aceptaError ? 'border-danger' : acepta ? 'border-focus bg-notice' : 'border-input-line bg-card hover:border-focus'}`}>
                  <input
                    id="pub-acepta"
                    type="checkbox"
                    checked={acepta}
                    aria-invalid={aceptaError || undefined}
                    aria-describedby={aceptaError ? 'pub-acepta-error' : undefined}
                    onChange={(e) => {
                      setAcepta(e.target.checked);
                      if (e.target.checked) setAceptaError(false);
                    }}
                    className="mt-0.5 size-5 flex-none cursor-pointer accent-primary-2"
                  />
                  <span>
                    He leído y acepto los{' '}
                    <a className="font-semibold text-primary-2 underline" href="#terminos" target="_blank" rel="noopener noreferrer">
                      Términos y condiciones de la compra<span className="sr-only"> (se abre en una pestaña nueva)</span>
                    </a>{' '}
                    ({TERMS_VERSION}) y el{' '}
                    <a className="font-semibold text-primary-2 underline" href="#privacidad-pagos-datos" target="_blank" rel="noopener noreferrer">
                      tratamiento de datos del módulo de pago<span className="sr-only"> (se abre en una pestaña nueva)</span>
                    </a>
                    .
                  </span>
                </label>
                {aceptaError && (
                  <p id="pub-acepta-error" role="alert" className={ERROR}>
                    Marca esta casilla para continuar al pago.
                  </p>
                )}
              </div>
              <div className="sticky bottom-0 z-10 -mx-5 mt-6 -mb-5 rounded-b-card border-t border-line bg-card px-5 py-3 sm:-mx-7 sm:-mb-7 sm:px-7">
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <button type="button" className="btn btn-ghost" onClick={() => go('datos')}><Icon name="arrowLeft" size={17} />Editar datos</button>
                  <button type="button" className="btn btn-primary min-h-12 sm:min-w-64" onClick={() => void irAPagar()} disabled={pagando}>
                    {pagando ? 'Generando tu cobro…' : `Pagar ${soles(importe.total)} con Mercado Pago`}
                    {!pagando && <Icon name="lock" size={17} />}
                  </button>
                </div>
                {errorPago && (
                  <p role="alert" className={`${ERROR} text-right`}>
                    {errorPago}
                  </p>
                )}
              </div>
              <p className="mt-3 text-center text-xs text-muted sm:text-right">Te llevaremos a la página segura de Mercado Pago.</p>
            </div>
          )}

          {vista === 'checkout' && cobro && (
            <MpCheckoutMock cobro={cobro} puesto={values.puesto} escenario={escenario} onPay={onPaid} onCancel={() => (escenario === 'expired' ? go('resultado') : go('resumen'))} />
          )}

          {vista === 'resultado' && cobro && (
            <PaymentResult
              escenario={mostrarEscenario}
              cobro={cobro}
              puesto={values.puesto}
              correo={values.correoFacturacion}
              onRetry={irAPagar}
              onRestart={reset}
              aceptado={aceptadoEn ? { version: TERMS_VERSION, fecha: aceptadoEn } : undefined}
            />
          )}
        </div>

        {REAL ? (
          PAGO_MODO === 'produccion' ? null : (
            <div role="note" className="aviso mt-5">
              <strong>Modo de pruebas.</strong> El pago se hace en el entorno de pruebas de Mercado Pago y no se cobra dinero real. Usa la tarjeta de prueba que muestra el panel de Mercado Pago (titular «APRO» para un pago aprobado).
            </div>
          )
        ) : (
        <div role="note" className="aviso mt-5">
          <strong>Simulación de diseño.</strong> No se conecta a Mercado Pago ni a n8n y no se cobra nada. Elige qué resultado quieres ver:
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Resultado a simular">
            {(Object.keys(ESCENARIOS) as Escenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={escenario === k}
                onClick={() => setEscenario(k)}
                className={`min-h-9 cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  escenario === k ? 'border-primary bg-primary text-on-primary' : 'border-input-line bg-card text-ink hover:border-focus'
                }`}
              >
                {ESCENARIOS[k].etiqueta}
              </button>
            ))}
          </div>
        </div>
        )}

      </div>
      {termsOpen && <TermsModal onClose={() => setTermsOpen(false)} />}
    </section>
  );
}
