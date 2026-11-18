import type { ConvocatoriaEmpresa, Empresa, PagoEmpresa, PostulacionEmpresa, Resultado, SesionEmpresa } from '../types/panel';
import { CONVOCATORIAS, EMPRESAS, POSTULACIONES } from './panelData';
import { ACCESO_URL, PANEL_URL, REGISTRO_URL } from './env';
import { rucValido } from './pago';
import { normalizarPagos, pagosDemo } from './pagos';

/**
 * Capa de acceso del panel de empresas. HOY es una SIMULACIÓN local con datos ficticios (ver panelData.ts);
 * cada función corresponde a un endpoint de n8n que se construirá después, y los componentes solo usan este archivo.
 * El acceso es deliberadamente simple (basta el correo de una empresa registrada, sin código ni contraseña): el acceso
 * real, con código por correo y token firmado, se implementará después y sustituirá solo `iniciarSesion`.
 * La regla de oro se conserva igual que en producción: la empresa sale de la sesión, nunca de un parámetro del navegador,
 * y toda lectura o escritura comprueba que el dato sea de esa empresa.
 */

const SESION_MS = 2 * 3600 * 1000;
const SESION_KEY = 'alfalobo-empresa-sesion';
const REVISIONES_KEY = 'alfalobo-panel-revisiones';

let latencia = 160;
/** Para los tests: sin espera artificial. */
export function setLatencia(ms: number) {
  latencia = ms;
}
const esperar = () => new Promise<void>((r) => setTimeout(r, latencia));

const norm = (c: string) => c.trim().toLowerCase();

interface Revision {
  resultadoFinal: Resultado;
  nota: string;
  revision: 'Confirmada' | 'Modificada';
  revisadoPor: string;
  fechaRevision: string;
}

function leerRevisiones(): Record<string, Revision> {
  try {
    return JSON.parse(window.localStorage.getItem(REVISIONES_KEY) ?? '{}') as Record<string, Revision>;
  } catch {
    return {};
  }
}
function escribirRevisiones(r: Record<string, Revision>) {
  try {
    window.localStorage.setItem(REVISIONES_KEY, JSON.stringify(r));
  } catch {
    /* sin almacenamiento: la edición vive solo en esta carga */
  }
}
let enMemoria: Record<string, Revision> | null = null;
const revisiones = () => (enMemoria ??= leerRevisiones());

function aplicar(p: PostulacionEmpresa): PostulacionEmpresa {
  const r = revisiones()[p.id];
  return r ? { ...p, resultadoFinal: r.resultadoFinal, nota: r.nota, revision: r.revision, revisadoPor: r.revisadoPor, fechaRevision: r.fechaRevision } : p;
}

export type ResultadoLogin = { ok: true; sesion: SesionEmpresa } | { ok: false; error: string };

/* ---- Cuentas creadas desde el sitio (simulado en este navegador; en producción vivirán en Notion vía n8n) ---- */

interface CuentaRegistrada extends Empresa {
  sal: string;
  clave: string;
}
const CUENTAS_KEY = 'alfalobo-cuentas';
export const CLAVE_MIN = 8;

function leerCuentas(): CuentaRegistrada[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(CUENTAS_KEY) ?? '[]') as CuentaRegistrada[];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function escribirCuentas(c: CuentaRegistrada[]) {
  try {
    window.localStorage.setItem(CUENTAS_KEY, JSON.stringify(c));
  } catch {
    /* sin almacenamiento: la cuenta vive solo mientras no se recargue */
  }
}
let cuentasMem: CuentaRegistrada[] | null = null;
const cuentas = () => (cuentasMem ??= leerCuentas());
const todas = (): Empresa[] => [...EMPRESAS, ...cuentas()];

/** Huella con sal. Es una simulación local: no sustituye el almacenamiento seguro de contraseñas del servidor real. */
async function huella(clave: string, sal: string): Promise<string> {
  const datos = new TextEncoder().encode(`${sal}:${clave}`);
  const subtle = globalThis.crypto?.subtle;
  if (subtle) {
    const h = new Uint8Array(await subtle.digest('SHA-256', datos));
    return Array.from(h, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381;
  for (const b of datos) h = ((h << 5) + h + b) >>> 0;
  return h.toString(16);
}
const nuevaSal = () => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');

let urls = { registro: REGISTRO_URL, acceso: ACCESO_URL, panel: PANEL_URL };
/** Para los tests: elegir el servidor de cuentas ('' = cuentas locales del navegador). */
export function usarServidorDeCuentas(registro: string, acceso: string, panel = '') {
  urls = { registro, acceso, panel };
  datosRemotos = null;
}

interface EmpresaServidor {
  empresaId: string;
  razonSocial: string;
  ruc: string;
  representante: string;
  correo: string;
  correoFacturacion?: string;
}

/** POST JSON al servidor; devuelve el cuerpo y el código HTTP, o null si no hubo conexión. */
async function postJson<T>(url: string, cuerpo: Record<string, string>): Promise<{ status: number; json: T | null } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45_000);
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo), signal: controller.signal });
    return { status: res.status, json: (await res.json().catch(() => null)) as T | null };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function llamar(url: string, cuerpo: Record<string, string>): Promise<ResultadoLogin> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo), signal: controller.signal });
    const j = (await res.json().catch(() => null)) as { status?: string; message?: string; empresa?: EmpresaServidor; token?: string } | null;
    if (res.ok && j?.status === 'ok' && j.empresa) {
      const e = j.empresa;
      return { ok: true, sesion: abrirSesion({ id: e.empresaId, razonSocial: e.razonSocial, ruc: e.ruc, representante: e.representante, correo: e.correo, correoFacturacion: e.correoFacturacion ?? e.correo, telefono: '', estado: 'Activo' }, true, j.token) };
    }
    return { ok: false, error: j?.message || 'No pudimos completar la solicitud. Inténtalo de nuevo.' };
  } catch {
    return { ok: false, error: 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.' };
  } finally {
    clearTimeout(timer);
  }
}

const CORREO_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function abrirSesion(e: Empresa, remota = false, token?: string): SesionEmpresa {
  const sesion: SesionEmpresa = {
    empresaId: e.id,
    razonSocial: e.razonSocial,
    ruc: e.ruc,
    representante: e.representante,
    correo: e.correo,
    expiraEn: Date.now() + SESION_MS,
    ...(remota ? { remota: true, token } : {}),
  };
  try {
    window.sessionStorage.setItem(SESION_KEY, JSON.stringify(sesion));
  } catch {
    /* sin almacenamiento: la sesión vive solo mientras no se recargue */
  }
  return sesion;
}

export interface DatosRegistro {
  razonSocial: string;
  ruc: string;
  representante: string;
  correo: string;
  telefono: string;
  clave: string;
}

/** Crea la cuenta de una empresa y abre su sesión. Equivale a un futuro `POST /empresas` (que la guardará en Notion). */
export async function crearCuenta(d: DatosRegistro): Promise<ResultadoLogin> {
  await esperar();
  const razonSocial = d.razonSocial.trim();
  const ruc = d.ruc.trim();
  const representante = d.representante.trim();
  const correo = norm(d.correo);
  if (razonSocial.length < 3) return { ok: false, error: 'Escribe la razón social de tu empresa.' };
  if (!rucValido(ruc)) return { ok: false, error: 'El RUC debe tener 11 dígitos y ser válido.' };
  if (representante.length < 3) return { ok: false, error: 'Escribe el nombre de la persona responsable.' };
  if (!CORREO_RE.test(correo)) return { ok: false, error: 'Escribe un correo válido.' };
  if (d.clave.length < CLAVE_MIN) return { ok: false, error: `La contraseña debe tener al menos ${CLAVE_MIN} caracteres.` };
  if (EMPRESAS.some((e) => norm(e.correo) === correo || e.ruc === ruc)) return { ok: false, error: 'Ya existe una cuenta con ese correo o ese RUC. Entra con tu contraseña.' };
  if (urls.registro) return llamar(urls.registro, { razonSocial, ruc, representante, correo, telefono: d.telefono.trim(), clave: d.clave });
  if (todas().some((e) => norm(e.correo) === correo)) return { ok: false, error: 'Ya existe una cuenta con ese correo. Entra con tu contraseña.' };
  if (todas().some((e) => e.ruc === ruc)) return { ok: false, error: 'Ya existe una cuenta con ese RUC.' };
  const sal = nuevaSal();
  const cuenta: CuentaRegistrada = {
    id: `EMP-U${Date.now().toString(36).toUpperCase()}`,
    razonSocial,
    ruc,
    representante,
    correo,
    correoFacturacion: correo,
    telefono: d.telefono.trim(),
    estado: 'Activo',
    sal,
    clave: await huella(d.clave, sal),
  };
  cuentas().push(cuenta);
  escribirCuentas(cuentas());
  return { ok: true, sesion: abrirSesion(cuenta) };
}

/**
 * Acceso. Las empresas de ejemplo entran solo con el correo (demostración); las cuentas creadas en el sitio piden su contraseña.
 * En producción será código por correo o contraseña verificada en el servidor, con token firmado.
 */
export async function iniciarSesion(correo: string, clave = ''): Promise<ResultadoLogin> {
  await esperar();
  if (!CORREO_RE.test(correo.trim())) return { ok: false, error: 'Escribe un correo válido.' };
  const propia = cuentas().find((e) => norm(e.correo) === norm(correo));
  if (propia) {
    if (!clave) return { ok: false, error: 'Escribe tu contraseña.' };
    if ((await huella(clave, propia.sal)) !== propia.clave) return { ok: false, error: 'Correo o contraseña incorrectos.' };
    return { ok: true, sesion: abrirSesion(propia) };
  }
  const empresa = EMPRESAS.find((e) => norm(e.correo) === norm(correo));
  if (!empresa && urls.acceso) return llamar(urls.acceso, { correo: norm(correo), clave });
  if (!empresa) return { ok: false, error: 'No encontramos una cuenta con ese correo. Puedes crearla gratis en la pestaña «Crear cuenta».' };
  if (empresa.estado !== 'Activo') return { ok: false, error: 'Tu cuenta está suspendida. Escríbenos para reactivarla.' };
  return { ok: true, sesion: abrirSesion(empresa) };
}

export function obtenerSesion(): SesionEmpresa | null {
  try {
    const s = JSON.parse(window.sessionStorage.getItem(SESION_KEY) ?? 'null') as SesionEmpresa | null;
    if (!s || s.expiraEn <= Date.now() || (!s.remota && !todas().some((e) => e.id === s.empresaId && e.estado === 'Activo'))) return null;
    return s;
  } catch {
    return null;
  }
}

export function cerrarSesion() {
  datosRemotos = null;
  try {
    window.sessionStorage.removeItem(SESION_KEY);
  } catch {
    /* nada que limpiar */
  }
}

function exigir(s: SesionEmpresa): SesionEmpresa {
  if (s.expiraEn <= Date.now()) throw new Error('sesion-expirada');
  return s;
}

/** Datos de facturación que la empresa registró una sola vez; con sesión iniciada no se vuelven a pedir al publicar. */
export function perfilFacturacion(s: SesionEmpresa): { ruc: string; razonSocial: string; correoFacturacion: string } {
  const e = todas().find((x) => x.id === s.empresaId);
  return { ruc: s.ruc, razonSocial: s.razonSocial, correoFacturacion: e?.correoFacturacion ?? s.correo };
}

export interface ConvocatoriaConConteo extends ConvocatoriaEmpresa {
  total: number;
  preseleccionados: number;
  revisionManual: number;
  noPreseleccionados: number;
  pendientesDeRevision: number;
}

const vigente = (p: PostulacionEmpresa): Resultado => p.resultadoFinal ?? p.resultado;

function conConteo(c: ConvocatoriaEmpresa, ps: PostulacionEmpresa[]): ConvocatoriaConConteo {
  return {
    ...c,
    total: ps.length,
    preseleccionados: ps.filter((p) => vigente(p) === 'Preseleccionado').length,
    revisionManual: ps.filter((p) => vigente(p) === 'Revisión manual').length,
    noPreseleccionados: ps.filter((p) => vigente(p) === 'No preseleccionado').length,
    pendientesDeRevision: ps.filter((p) => p.revision === 'Pendiente').length,
  };
}

/* ---- Datos reales del panel (cuentas guardadas en Notion): el servidor verifica el token y filtra por empresa ---- */

interface DatosPanel {
  convocatorias: ConvocatoriaEmpresa[];
  postulaciones: PostulacionEmpresa[];
}
let datosRemotos: DatosPanel | null = null;

async function pedirPanel<T>(s: SesionEmpresa, cuerpo: Record<string, string>): Promise<T> {
  const r = await postJson<{ status?: string; message?: string } & T>(urls.panel, { ...cuerpo, token: s.token ?? '' });
  if (!r) throw new Error('sin-conexion');
  if (r.status === 401) {
    cerrarSesion();
    throw new Error('sesion-expirada');
  }
  if (r.status === 403) throw new Error('prohibido');
  if (r.status < 200 || r.status >= 300 || r.json?.status !== 'ok') throw new Error(r.json?.message || 'error-servidor');
  return r.json as T;
}

const limpiarNota = (p: PostulacionEmpresa): PostulacionEmpresa => (p.nota === '-' ? { ...p, nota: '' } : p);

async function cargarPanel(s: SesionEmpresa): Promise<DatosPanel> {
  const d = await pedirPanel<DatosPanel>(s, { accion: 'datos' });
  datosRemotos = { convocatorias: d.convocatorias, postulaciones: d.postulaciones.map(limpiarNota) };
  return datosRemotos;
}

const usaServidor = (s: SesionEmpresa) => !!s.remota && !!urls.panel;

/** ¿Se puede abrir el CV real desde esta sesión? Solo con cuentas guardadas en Notion; las de ejemplo no tienen archivos. */
export const cvDisponible = (s: SesionEmpresa) => usaServidor(s);

/** Descarga el CV de una postulación a través del servidor, que comprueba que sea de la empresa de la sesión. */
export async function obtenerCv(s: SesionEmpresa, postulacionId: string): Promise<Blob> {
  exigir(s);
  if (!usaServidor(s)) throw new Error('sin-cv');
  let res: Response;
  try {
    res = await fetch(urls.panel, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: 'cv', postulacionId, token: s.token ?? '' }) });
  } catch {
    throw new Error('sin-conexion');
  }
  if (res.status === 401) {
    cerrarSesion();
    throw new Error('sesion-expirada');
  }
  if (res.status === 403) throw new Error('prohibido');
  if (res.status === 404) throw new Error('sin-cv');
  if (!res.ok) throw new Error('error-servidor');
  return res.blob();
}

/** Equivale a `GET /panel/convocatorias`: solo las de la empresa de la sesión. */
export async function listarConvocatorias(s: SesionEmpresa): Promise<ConvocatoriaConConteo[]> {
  exigir(s);
  if (usaServidor(s)) {
    const d = await cargarPanel(s);
    return d.convocatorias.map((c) => conConteo(c, d.postulaciones.filter((p) => p.convocatoriaId === c.id))).sort((a, b) => b.inicio.localeCompare(a.inicio));
  }
  await esperar();
  const mias = CONVOCATORIAS.filter((c) => c.empresaId === s.empresaId);
  return mias.map((c) => conConteo(c, POSTULACIONES.filter((p) => p.convocatoriaId === c.id && p.empresaId === s.empresaId).map(aplicar))).sort((a, b) => b.inicio.localeCompare(a.inicio));
}

/** Equivale a `POST /panel` con `accion: 'pagos'`: los pagos de la empresa de la sesión (n8n los filtra por el token). */
export async function listarPagos(s: SesionEmpresa): Promise<PagoEmpresa[]> {
  exigir(s);
  if (usaServidor(s)) {
    const r = await pedirPanel<{ pagos?: unknown }>(s, { accion: 'pagos' });
    return normalizarPagos(r.pagos);
  }
  await esperar();
  return pagosDemo(CONVOCATORIAS.filter((c) => c.empresaId === s.empresaId));
}

/** Equivale a `GET /panel/postulaciones?convocatoria=`: rechaza convocatorias de otra empresa. */
export async function listarPostulaciones(s: SesionEmpresa, convocatoriaId: string): Promise<PostulacionEmpresa[]> {
  exigir(s);
  if (usaServidor(s)) {
    const d = datosRemotos ?? (await cargarPanel(s));
    if (!d.convocatorias.some((c) => c.id === convocatoriaId)) throw new Error('prohibido');
    return d.postulaciones.filter((p) => p.convocatoriaId === convocatoriaId);
  }
  await esperar();
  const conv = CONVOCATORIAS.find((c) => c.id === convocatoriaId);
  if (!conv || conv.empresaId !== s.empresaId) throw new Error('prohibido');
  return POSTULACIONES.filter((p) => p.convocatoriaId === conv.id && p.empresaId === s.empresaId).map(aplicar);
}

/** Equivale a `POST /panel/revisar`: la empresa decide el resultado final y deja una nota; el dictamen de la IA no cambia. */
export async function guardarRevision(s: SesionEmpresa, postulacionId: string, datos: { resultadoFinal: Resultado; nota: string }): Promise<PostulacionEmpresa> {
  exigir(s);
  if (usaServidor(s)) {
    const actual = (datosRemotos ?? (await cargarPanel(s))).postulaciones.find((p) => p.id === postulacionId);
    if (!actual) throw new Error('prohibido');
    const r = await pedirPanel<{ revision: Pick<PostulacionEmpresa, 'resultadoFinal' | 'nota' | 'revision' | 'revisadoPor' | 'fechaRevision'> }>(s, { accion: 'revisar', postulacionId, resultadoFinal: datos.resultadoFinal, nota: datos.nota });
    const nueva: PostulacionEmpresa = { ...actual, ...r.revision };
    datosRemotos = { ...datosRemotos!, postulaciones: datosRemotos!.postulaciones.map((p) => (p.id === postulacionId ? nueva : p)) };
    return nueva;
  }
  await esperar();
  const base = POSTULACIONES.find((p) => p.id === postulacionId);
  if (!base || base.empresaId !== s.empresaId) throw new Error('prohibido');
  const r: Revision = {
    resultadoFinal: datos.resultadoFinal,
    nota: datos.nota.trim().slice(0, 500),
    revision: datos.resultadoFinal === base.resultado ? 'Confirmada' : 'Modificada',
    revisadoPor: s.representante,
    fechaRevision: new Date().toISOString().slice(0, 10),
  };
  revisiones()[base.id] = r;
  escribirRevisiones(revisiones());
  return aplicar(base);
}

/** Solo para la demostración: vuelve a los datos originales. */
export function restablecerDemo() {
  enMemoria = {};
  cuentasMem = [];
  try {
    window.localStorage.removeItem(REVISIONES_KEY);
    window.localStorage.removeItem(CUENTAS_KEY);
  } catch {
    /* nada que limpiar */
  }
}

export const EMPRESAS_DEMO = EMPRESAS.map((e) => ({ razonSocial: e.razonSocial, correo: e.correo, estado: e.estado }));
export const vigenteDe = vigente;
