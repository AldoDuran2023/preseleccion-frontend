export const MAX_CV_MB = 2;
const MAX_CV_BYTES = MAX_CV_MB * 1024 * 1024;

export interface ApplyValues {
  convocatoria: string;
  /** ID de la convocatoria (CONV-…). Se envía siempre que se elige una: el flujo rechaza el solo nombre si hay avisos con el mismo puesto. */
  idConvocatoria?: string;
  dni: string;
  nombre: string;
  correo: string;
  telefono: string;
  cv: File | null;
  consent: boolean;
  /** Consentimiento aparte para entregar la postulación a la empresa de la convocatoria. */
  consentEmpresa: boolean;
  /** Campo trampa: las personas no lo ven, los bots sí lo rellenan. */
  website: string;
}

export type ApplyField = 'convocatoria' | 'dni' | 'nombre' | 'correo' | 'telefono' | 'cv' | 'consent' | 'consentEmpresa';
export type ApplyErrors = Partial<Record<ApplyField, string>>;

export const EMPTY_VALUES: ApplyValues = { convocatoria: '', dni: '', nombre: '', correo: '', telefono: '', cv: null, consent: false, consentEmpresa: false, website: '' };

const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);

export function validateField(field: ApplyField, v: ApplyValues): string {
  switch (field) {
    case 'convocatoria':
      return v.convocatoria ? '' : 'Elige la convocatoria a la que postulas.';
    case 'dni':
      return /^\d{8}$/.test(v.dni.trim()) ? '' : 'El DNI debe tener 8 dígitos.';
    case 'nombre':
      return v.nombre.trim().length >= 3 ? '' : 'Escribe tu nombre completo.';
    case 'correo':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.correo.trim()) ? '' : 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    case 'telefono':
      return /^\+?[0-9 ]{7,15}$/.test(v.telefono.trim()) ? '' : 'Escribe un teléfono válido, solo números.';
    case 'cv':
      if (!v.cv) return 'Adjunta tu CV en PDF.';
      if (!isPdf(v.cv)) return 'El CV debe estar en formato PDF.';
      if (v.cv.size > MAX_CV_BYTES) return `El CV pesa demasiado; el máximo es ${MAX_CV_MB} MB.`;
      return '';
    case 'consent':
      return v.consent ? '' : 'Para postular debes aceptar el tratamiento de tus datos.';
    case 'consentEmpresa':
      return v.consentEmpresa ? '' : 'Para postular debes autorizar que tu postulación se entregue a la empresa de la convocatoria.';
  }
}

export const FIELD_ORDER: ApplyField[] = ['convocatoria', 'dni', 'nombre', 'correo', 'telefono', 'cv', 'consent', 'consentEmpresa'];

export function validateApply(v: ApplyValues): ApplyErrors {
  const errors: ApplyErrors = {};
  for (const f of FIELD_ORDER) {
    const msg = validateField(f, v);
    if (msg) errors[f] = msg;
  }
  return errors;
}

/** Los nombres de campo son los que espera el flujo de n8n (los mismos del antiguo formulario). */
export function buildFormData(v: ApplyValues, policyVersion: string): FormData {
  const fd = new FormData();
  fd.append('Convocatoria', v.convocatoria);
  if (v.idConvocatoria) fd.append('ID Convocatoria', v.idConvocatoria);
  fd.append('Número de DNI', v.dni.trim());
  fd.append('Nombre completo', v.nombre.trim());
  fd.append('Correo', v.correo.trim());
  fd.append('Teléfono', v.telefono.trim());
  if (v.cv) fd.append('CV', v.cv, v.cv.name);
  fd.append('Consentimiento', String(v.consent));
  fd.append('Consentimiento compartir con la empresa', String(v.consentEmpresa));
  fd.append('Versión de la política', policyVersion);
  fd.append('website', v.website);
  return fd;
}

export interface ApplyResult {
  status: 'ok' | 'duplicate' | 'error';
  message: string;
}

const TIMEOUT_MS = 120_000;

export async function submitApplication(url: string, v: ApplyValues, policyVersion: string): Promise<ApplyResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { method: 'POST', body: buildFormData(v, policyVersion), signal: controller.signal });
    let data: { status?: string; message?: string } = {};
    try {
      data = await res.json();
    } catch {
      /* respuesta sin JSON */
    }
    if (data.status === 'ok' || data.status === 'duplicate') return { status: data.status, message: data.message ?? '' };
    return { status: 'error', message: data.message || 'No pudimos registrar tu postulación. Inténtalo nuevamente.' };
  } catch (e) {
    const aborted = e instanceof DOMException && e.name === 'AbortError';
    return {
      status: 'error',
      message: aborted ? 'La solicitud tardó demasiado. Inténtalo nuevamente.' : 'No pudimos conectarnos con el servidor. Revisa tu conexión e inténtalo nuevamente.',
    };
  } finally {
    clearTimeout(timer);
  }
}
