import type { ConvocatoriaEmpresa, PostulacionEmpresa, Resultado, SesionEmpresa } from '../types/panel';
import { CONVOCATORIAS, EMPRESAS, POSTULACIONES } from './panelData';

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

/** Acceso simulado: basta el correo de una empresa registrada y activa. En producción será `POST /acceso/...` con código por correo. */
export async function iniciarSesion(correo: string): Promise<ResultadoLogin> {
  await esperar();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) return { ok: false, error: 'Escribe un correo válido.' };
  const empresa = EMPRESAS.find((e) => norm(e.correo) === norm(correo));
  if (!empresa) return { ok: false, error: 'No encontramos una empresa con ese correo. En la demostración usa una de las empresas de ejemplo.' };
  if (empresa.estado !== 'Activo') return { ok: false, error: 'Tu cuenta está suspendida. Escríbenos para reactivarla.' };
  const sesion: SesionEmpresa = {
    empresaId: empresa.id,
    razonSocial: empresa.razonSocial,
    ruc: empresa.ruc,
    representante: empresa.representante,
    correo: empresa.correo,
    expiraEn: Date.now() + SESION_MS,
  };
  try {
    window.sessionStorage.setItem(SESION_KEY, JSON.stringify(sesion));
  } catch {
    /* sin almacenamiento: la sesión vive solo mientras no se recargue */
  }
  return { ok: true, sesion };
}

export function obtenerSesion(): SesionEmpresa | null {
  try {
    const s = JSON.parse(window.sessionStorage.getItem(SESION_KEY) ?? 'null') as SesionEmpresa | null;
    if (!s || s.expiraEn <= Date.now() || !EMPRESAS.some((e) => e.id === s.empresaId && e.estado === 'Activo')) return null;
    return s;
  } catch {
    return null;
  }
}

export function cerrarSesion() {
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
  const e = EMPRESAS.find((x) => x.id === s.empresaId);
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

/** Equivale a `GET /panel/convocatorias`: solo las de la empresa de la sesión. */
export async function listarConvocatorias(s: SesionEmpresa): Promise<ConvocatoriaConConteo[]> {
  exigir(s);
  await esperar();
  const mias = CONVOCATORIAS.filter((c) => c.empresaId === s.empresaId);
  return mias
    .map((c) => {
      const ps = POSTULACIONES.filter((p) => p.convocatoriaId === c.id && p.empresaId === s.empresaId).map(aplicar);
      return {
        ...c,
        total: ps.length,
        preseleccionados: ps.filter((p) => vigente(p) === 'Preseleccionado').length,
        revisionManual: ps.filter((p) => vigente(p) === 'Revisión manual').length,
        noPreseleccionados: ps.filter((p) => vigente(p) === 'No preseleccionado').length,
        pendientesDeRevision: ps.filter((p) => p.revision === 'Pendiente').length,
      };
    })
    .sort((a, b) => b.inicio.localeCompare(a.inicio));
}

/** Equivale a `GET /panel/postulaciones?convocatoria=`: rechaza convocatorias de otra empresa. */
export async function listarPostulaciones(s: SesionEmpresa, convocatoriaId: string): Promise<PostulacionEmpresa[]> {
  exigir(s);
  await esperar();
  const conv = CONVOCATORIAS.find((c) => c.id === convocatoriaId);
  if (!conv || conv.empresaId !== s.empresaId) throw new Error('prohibido');
  return POSTULACIONES.filter((p) => p.convocatoriaId === conv.id && p.empresaId === s.empresaId).map(aplicar);
}

/** Equivale a `POST /panel/revisar`: la empresa decide el resultado final y deja una nota; el dictamen de la IA no cambia. */
export async function guardarRevision(s: SesionEmpresa, postulacionId: string, datos: { resultadoFinal: Resultado; nota: string }): Promise<PostulacionEmpresa> {
  exigir(s);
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
  try {
    window.localStorage.removeItem(REVISIONES_KEY);
  } catch {
    /* nada que limpiar */
  }
}

export const EMPRESAS_DEMO = EMPRESAS.map((e) => ({ razonSocial: e.razonSocial, correo: e.correo, estado: e.estado }));
export const vigenteDe = vigente;
