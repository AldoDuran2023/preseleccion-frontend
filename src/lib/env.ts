export const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL ?? '';
export const FORM_URL = import.meta.env.VITE_N8N_FORM_URL ?? '';
export const ARCO_FORM_URL = import.meta.env.VITE_N8N_ARCO_FORM_URL ?? '';
export const POLICY_VERSION = import.meta.env.VITE_POLICY_VERSION || 'v2.0';
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? '';
export const RETENTION_MONTHS = import.meta.env.VITE_RETENTION_MONTHS || '6';
export const APPLY_URL = import.meta.env.VITE_N8N_APPLY_URL ?? '';
/** Webhook POST que crea la convocatoria y el cobro en Mercado Pago. Vacío = el pago se simula en el sitio. */
export const PAGO_URL = import.meta.env.VITE_N8N_PAGO_URL ?? '';
/** Webhook GET que devuelve el estado de pago de una convocatoria (`?id=CONV-…`). */
export const ESTADO_URL = import.meta.env.VITE_N8N_ESTADO_URL ?? '';
/** `prueba` (sandbox de Mercado Pago: se muestra un aviso con la tarjeta de prueba) o `produccion`. */
export const PAGO_MODO = import.meta.env.VITE_PAGO_MODO || 'prueba';
/** Webhooks POST de cuentas de empresa (crear cuenta / entrar). Vacíos = las cuentas se guardan solo en este navegador. */
export const REGISTRO_URL = import.meta.env.VITE_N8N_REGISTRO_URL ?? '';
export const ACCESO_URL = import.meta.env.VITE_N8N_ACCESO_URL ?? '';
/** Webhook POST del panel de empresas (datos y revisiones desde Notion, con el token de sesión). Vacío = datos de ejemplo locales. */
export const PANEL_URL = import.meta.env.VITE_N8N_PANEL_URL ?? '';
/** Datos del emisor (Alfa Lobo) que se imprimen en la constancia de pago. */
export const EMISOR_RUC = import.meta.env.VITE_EMISOR_RUC ?? '';
export const EMISOR_RAZON = import.meta.env.VITE_EMISOR_RAZON || 'Alfa Lobo';
export const EMISOR_DIRECCION = import.meta.env.VITE_EMISOR_DIRECCION ?? '';
