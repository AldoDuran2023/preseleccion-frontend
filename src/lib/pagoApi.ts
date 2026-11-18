/**
 * Cliente del flujo de pago real (n8n + Mercado Pago). Las URL salen de `env.ts`; si no hay URL de pago, el sitio
 * conserva la simulación de `pago.ts`. Ninguna clave vive aquí: el Access Token solo existe en n8n.
 */

export interface DatosPublicacion {
  /** Correo de acceso de la empresa (en producción lo sustituirá el token de sesión). */
  correo: string;
  puesto: string;
  descripcion: string;
  /** Requisitos obligatorios, uno por línea. */
  requisitosObligatorios: string;
  /** Requisitos deseables, uno por línea (opcional). */
  requisitosDeseables?: string;
  /** ID del perfil de referencia elegido al publicar (opcional, para estadísticas). */
  perfilReferencia?: string;
}

export type ResultadoCobro =
  | { ok: true; idConvocatoria: string; initPoint: string; venceEn: string; total: number }
  | { ok: false; message: string };

const MENSAJE_GENERICO = 'No pudimos generar el cobro en este momento. Intenta de nuevo en unos minutos.';

/** Solo se redirige a páginas de Mercado Pago por https; nunca a una URL arbitraria que venga de la respuesta. */
export function esEnlaceMp(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && /(^|\.)mercadopago\.com(\.pe)?$/.test(u.hostname);
  } catch {
    return false;
  }
}

/** Flujo A: registra la convocatoria «Pendiente de pago» y crea la preferencia de Checkout Pro. */
export async function crearCobro(datos: DatosPublicacion, url: string, timeoutMs = 30_000): Promise<ResultadoCobro> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
      signal: controller.signal,
    });
    const json = (await res.json().catch(() => null)) as { status?: string; message?: string; idConvocatoria?: string; initPoint?: string; venceEn?: string; total?: number } | null;
    if (!res.ok || !json || json.status !== 'ok') return { ok: false, message: json?.message || MENSAJE_GENERICO };
    if (!json.idConvocatoria || !json.initPoint || !esEnlaceMp(json.initPoint)) return { ok: false, message: MENSAJE_GENERICO };
    return { ok: true, idConvocatoria: json.idConvocatoria, initPoint: json.initPoint, venceEn: json.venceEn ?? '', total: Number(json.total ?? 0) };
  } catch {
    return { ok: false, message: MENSAJE_GENERICO };
  } finally {
    clearTimeout(timer);
  }
}

/** Módulo D: estado de pago de una convocatoria, o `null` si no se pudo consultar. */
export async function consultarEstado(idConvocatoria: string, url: string): Promise<string | null> {
  try {
    const res = await fetch(`${url}?id=${encodeURIComponent(idConvocatoria)}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = (await res.json()) as { estadoPago?: string };
    return json.estadoPago ?? null;
  } catch {
    return null;
  }
}

const PENDIENTE_KEY = 'alfalobo-pago-pendiente';

/** Mercado Pago devuelve a la empresa con una carga nueva de la página: se recuerda qué se estaba pagando. */
export function guardarPendiente(p: { id: string; puesto: string; correo: string }) {
  try {
    window.sessionStorage.setItem(PENDIENTE_KEY, JSON.stringify(p));
  } catch {
    /* sin almacenamiento: la página de resultado mostrará solo el ID */
  }
}

export function leerPendiente(id: string): { id: string; puesto: string; correo: string } | null {
  try {
    const p = JSON.parse(window.sessionStorage.getItem(PENDIENTE_KEY) ?? 'null') as { id: string; puesto: string; correo: string } | null;
    return p && p.id === id ? p : null;
  } catch {
    return null;
  }
}
