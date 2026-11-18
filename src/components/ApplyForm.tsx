import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { readApplyId, readApplyPuesto } from '../hooks/useHashRoute';
import { APPLY_URL, POLICY_VERSION } from '../lib/env';
import {
  EMPTY_VALUES,
  FIELD_ORDER,
  MAX_CV_MB,
  submitApplication,
  validateApply,
  validateField,
  type ApplyErrors,
  type ApplyField,
  type ApplyResult,
  type ApplyValues,
} from '../lib/applyForm';
import type { Convocatoria, LoadStatus } from '../types/convocatoria';
import { Icon } from './Icons';
import { PageHeader } from './PageHeader';
import { StateBox } from './StateBox';
import { SubmissionProgress } from './SubmissionProgress';

interface Props {
  items: Convocatoria[];
  status: LoadStatus;
  onRetry: () => void;
}

const LABEL = 'mb-1 block text-sm font-medium text-title';
const ERROR = 'mt-1 text-sm text-danger';

const formatSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export function ApplyForm({ items, status, onRetry }: Props) {
  const activas = useMemo(() => {
    const a = items.filter((c) => c.estado.trim().toLowerCase() === 'activa');
    return a.length ? a : items;
  }, [items]);

  // Se elige por ID (único): dos avisos pueden llamarse igual. Un enlace antiguo solo con el puesto vale si coincide con uno solo.
  const [values, setValues] = useState<ApplyValues>(() => ({ ...EMPTY_VALUES, convocatoria: readApplyPuesto(), idConvocatoria: readApplyId() }));
  const [touched, setTouched] = useState<Partial<Record<ApplyField, boolean>>>({});
  const [result, setResult] = useState<ApplyResult | null>(null);
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // La convocatoria preseleccionada solo vale si sigue disponible.
  const porId = values.idConvocatoria ? activas.find((c) => c.idConvocatoria === values.idConvocatoria) : undefined;
  const porPuesto = !values.idConvocatoria && values.convocatoria ? activas.filter((c) => c.puesto === values.convocatoria) : [];
  const elegida = porId ?? (porPuesto.length === 1 ? porPuesto[0] : undefined);
  const current: ApplyValues = { ...values, convocatoria: elegida?.puesto ?? '', idConvocatoria: elegida?.idConvocatoria ?? '' };
  const convocatoria = current.convocatoria;
  const errors: ApplyErrors = validateApply(current);
  const shown = (f: ApplyField) => (touched[f] ? errors[f] : undefined);

  const set = <K extends keyof ApplyValues>(key: K, value: ApplyValues[K]) => setValues((v) => ({ ...v, [key]: value }));
  const blur = (f: ApplyField) => setTouched((t) => ({ ...t, [f]: true }));

  const field = (f: ApplyField) => ({
    id: `apply-${f}`,
    'aria-invalid': shown(f) ? true : undefined,
    'aria-describedby': shown(f) ? `apply-${f}-error` : undefined,
    onBlur: () => blur(f),
  });
  const error = (f: ApplyField) =>
    shown(f) ? (
      <p id={`apply-${f}-error`} role="alert" className={ERROR}>
        {errors[f]}
      </p>
    ) : null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const all = Object.fromEntries(FIELD_ORDER.map((f) => [f, true])) as Record<ApplyField, boolean>;
    setTouched(all);
    const first = FIELD_ORDER.find((f) => validateField(f, current));
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#apply-${first}`)?.focus();
      return;
    }
    setSending(true);
    setResult(null);
    window.scrollTo(0, 0);
    const res = await submitApplication(APPLY_URL, current, POLICY_VERSION);
    if (res.status !== 'error') {
      // Un instante con todos los pasos completos antes de mostrar el resultado.
      setSentOk(true);
      await new Promise((r) => window.setTimeout(r, 800));
      setSentOk(false);
    }
    setSending(false);
    setResult(res);
    if (res.status !== 'error') window.scrollTo(0, 0);
  };

  // Mientras se analiza, avisar si intenta cerrar o recargar la pestaña.
  useEffect(() => {
    if (!sending) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [sending]);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    set('cv', e.target.files?.[0] ?? null);
    blur('cv');
  };

  if (result && result.status !== 'error') {
    const ok = result.status === 'ok';
    return (
      <section aria-labelledby="apply-result" className="pt-6 pb-10">
        <div className="page-wrap max-w-2xl">
          <div role="status" className="animate-rise rounded-card border border-line bg-card p-10 text-center shadow-card">
            <span className={`mx-auto mb-4 grid size-14 place-items-center rounded-full ${ok ? 'bg-ok text-ok-ink' : 'bg-badge text-primary-2'}`}>
              <Icon name={ok ? 'check' : 'list'} size={28} />
            </span>
            <h1 id="apply-result" className="text-[1.5rem]">
              {ok ? 'Postulación registrada' : 'Ya postulaste a esta convocatoria'}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-muted">{result.message}</p>
            <a className="btn btn-primary mt-6" href="#convocatorias">
              Volver a las convocatorias
              <Icon name="arrowRight" size={18} />
            </a>
          </div>
        </div>
      </section>
    );
  }

  const noOffers = status === 'empty' || status === 'error';

  return (
    <section id="postular" aria-labelledby="apply-title" className="pt-6 pb-10">
      <div className="page-wrap max-w-5xl">
        <PageHeader icon="send" title="Completa tu postulación" titleId="apply-title">
          Son unos minutos. Todos los campos son obligatorios.
        </PageHeader>

        {sending && <SubmissionProgress puesto={convocatoria} done={sentOk} />}

        {noOffers ? (
          <StateBox
            variant={status === 'error' ? 'error' : 'empty'}
            title={status === 'error' ? 'No pudimos cargar las convocatorias' : 'No hay convocatorias activas'}
            message="Necesitamos la lista de convocatorias para que puedas elegir una."
            actions={
              <button type="button" className="btn btn-primary" onClick={onRetry}>
                Reintentar
              </button>
            }
          />
        ) : (
          <form ref={formRef} noValidate onSubmit={onSubmit} aria-busy={sending} hidden={sending} className="mt-5 rounded-card border border-line bg-card p-5 shadow-card sm:p-7">
            {result?.status === 'error' && (
              <p role="alert" className="mb-5 rounded-input border border-danger bg-notice px-4 py-3 text-sm text-ink">
                <strong className="text-danger">No se envió tu postulación.</strong> {result.message}
              </p>
            )}

            <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
              <div className="grid content-start gap-x-4 gap-y-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <h2 className="mb-3 flex items-center gap-2.5 text-[1.02rem] text-title">
                  <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-badge text-primary-2"><Icon name="briefcase" size={17} /></span>
                  Convocatoria
                </h2>
                  <label htmlFor="apply-convocatoria" className="sr-only">
                    Convocatoria
                  </label>
                  <select
                    className="field"
                    {...field('convocatoria')}
                    value={current.idConvocatoria}
                    disabled={status === 'loading'}
                    onChange={(e) => setValues((v) => ({ ...v, idConvocatoria: e.target.value, convocatoria: '' }))}
                  >
                    <option value="">{status === 'loading' ? 'Cargando convocatorias…' : 'Selecciona una convocatoria'}</option>
                    {activas.map((c) => (
                      <option key={c.key} value={c.idConvocatoria}>
                        {[c.puesto, c.empresa, c.idConvocatoria].filter(Boolean).join(' · ')}
                      </option>
                    ))}
                  </select>
                  {error('convocatoria')}
                </div>

                <div className="mt-2 sm:col-span-2">
                  <h2 className="mb-3 flex items-center gap-2.5 text-[1.02rem] text-title">
                  <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-badge text-primary-2"><Icon name="user" size={17} /></span>
                  Tus datos
                </h2>
                </div>
                <div>
                  <label htmlFor="apply-dni" className={LABEL}>
                    Número de DNI
                  </label>
                  <input
                    className="field"
                    {...field('dni')}
                    value={values.dni}
                    onChange={(e) => set('dni', e.target.value.replace(/\D/g, '').slice(0, 8))}
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={8}
                    placeholder="8 dígitos"
                  />
                  {error('dni')}
                </div>
                <div>
                  <label htmlFor="apply-telefono" className={LABEL}>
                    Teléfono
                  </label>
                  <input
                    className="field"
                    {...field('telefono')}
                    value={values.telefono}
                    onChange={(e) => set('telefono', e.target.value)}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="987654321"
                  />
                  {error('telefono')}
                </div>
                <div>
                  <label htmlFor="apply-nombre" className={LABEL}>
                    Nombre completo
                  </label>
                  <input
                    className="field"
                    {...field('nombre')}
                    value={values.nombre}
                    onChange={(e) => set('nombre', e.target.value)}
                    autoComplete="name"
                    placeholder="Como figura en tu DNI"
                  />
                  {error('nombre')}
                </div>
                <div>
                  <label htmlFor="apply-correo" className={LABEL}>
                    Correo electrónico
                  </label>
                  <input
                    className="field"
                    {...field('correo')}
                    value={values.correo}
                    onChange={(e) => set('correo', e.target.value)}
                    type="email"
                    autoComplete="email"
                    placeholder="nombre@correo.com"
                  />
                  {error('correo')}
                </div>
              </div>

              <div className="grid content-start gap-3.5">
                <div>
                  <h2 className="mb-3 flex items-center gap-2.5 text-[1.02rem] text-title">
                  <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-badge text-primary-2"><Icon name="file" size={17} /></span>
                  Tu CV
                </h2>
                  <label htmlFor="apply-cv" className={LABEL}>
                    Tu CV (PDF, máximo {MAX_CV_MB} MB)
                  </label>
                  <input
                    {...field('cv')}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={onFile}
                    className="field cursor-pointer border-dashed py-2 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-on-primary"
                  />
                  {values.cv && !errors.cv && (
                    <p className="mt-1 text-sm text-muted">
                      {values.cv.name} · {formatSize(values.cv.size)}
                    </p>
                  )}
                  {error('cv')}
                </div>

                {/* Campo trampa anti-spam: oculto para personas y lectores de pantalla. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>
                    No rellenar
                    <input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set('website', e.target.value)} />
                  </label>
                </div>

                <div className="mt-2">
                  <h2 className="mb-3 flex items-center gap-2.5 text-[1.02rem] text-title">
                  <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-badge text-primary-2"><Icon name="shield" size={17} /></span>
                  Tu consentimiento
                </h2>
                </div>
                <div>
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-input border p-3 text-[0.82rem] leading-snug text-ink transition-colors ${
                      values.consent ? 'border-focus bg-notice' : 'border-input-line bg-card hover:border-focus'
                    }`}
                  >
                    <input
                      type="checkbox"
                      {...field('consent')}
                      checked={values.consent}
                      onChange={(e) => {
                        set('consent', e.target.checked);
                        blur('consent');
                      }}
                      className="mt-0.5 size-5 flex-none cursor-pointer accent-primary-2"
                    />
                    <span>
                      Acepto el tratamiento de mis datos personales para la preselección de personal y su envío a proveedores en el extranjero (OpenAI, Notion,
                      Google y n8n), según la{' '}
                      <a className="font-semibold text-primary-2 underline" href="#privacidad" target="_blank" rel="noopener noreferrer">
                        Política de privacidad<span className="sr-only"> (se abre en una pestaña nueva)</span>
                      </a>{' '}
                      ({POLICY_VERSION}).
                    </span>
                  </label>
                  {error('consent')}
                </div>
                <div>
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-input border p-3 text-[0.82rem] leading-snug text-ink transition-colors ${
                      values.consentEmpresa ? 'border-focus bg-notice' : 'border-input-line bg-card hover:border-focus'
                    }`}
                  >
                    <input
                      type="checkbox"
                      {...field('consentEmpresa')}
                      checked={values.consentEmpresa}
                      onChange={(e) => {
                        set('consentEmpresa', e.target.checked);
                        blur('consentEmpresa');
                      }}
                      className="mt-0.5 size-5 flex-none cursor-pointer accent-primary-2"
                    />
                    <span>
                      Autorizo que mi postulación (datos de contacto, CV y resultado de la preselección) se entregue a la empresa que publicó esta convocatoria, para
                      su proceso de selección. Solo ella la verá.
                    </span>
                  </label>
                  {error('consentEmpresa')}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-stretch gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">{sending ? 'Enviando… analizar tu CV puede tardar unos segundos.' : 'Revisaremos tu postulación y te escribiremos al correo indicado.'}</p>
              <button type="submit" className="btn btn-primary min-h-12 sm:min-w-56" disabled={sending}>
                {sending ? 'Enviando…' : 'Enviar postulación'}
                {!sending && <Icon name="send" size={18} />}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
