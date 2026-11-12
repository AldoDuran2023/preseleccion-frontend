/**
 * Módulo de pago (SIMULACIÓN). Modela el flujo del documento «Módulo de pago con Mercado Pago»:
 * la EMPRESA paga un cobro único por publicar una convocatoria (Checkout Pro) y n8n activa la convocatoria
 * solo si el pago queda aprobado. Aquí no se llama a Mercado Pago ni a n8n: todo es local, para validar el diseño.
 */

/** Precio base por convocatoria, sin IGV. Valor de ejemplo del proyecto académico. */
export const PRECIO_BASE = 69;
export const IGV = 0.18;
export const VIGENCIA_HORAS = 48;

export type EstadoMp = 'approved' | 'pending' | 'in_process' | 'rejected' | 'cancelled' | 'in_mediation' | 'refunded' | 'charged_back';
export type EstadoPago = 'Pendiente' | 'Activa' | 'Rechazado' | 'Expirado' | 'Reembolsado' | 'Contracargo';
export type MedioPago = 'tarjeta' | 'yape' | 'pagoefectivo';

/** Traducción del estado de Mercado Pago al Estado_pago de Notion (Flujo B del documento). */
export function traducirEstado(mp: EstadoMp): EstadoPago {
  switch (mp) {
    case 'approved':
      return 'Activa';
    case 'pending':
    case 'in_process':
    case 'in_mediation':
      return 'Pendiente';
    case 'rejected':
    case 'cancelled':
      return 'Rechazado';
    case 'refunded':
      return 'Reembolsado';
    case 'charged_back':
      return 'Contracargo';
  }
}

export interface Importe {
  subtotal: number;
  igv: number;
  total: number;
}

export function calcularImporte(base = PRECIO_BASE): Importe {
  const cents = Math.round(base * 100);
  const igv = Math.round(cents * IGV);
  return { subtotal: cents / 100, igv: igv / 100, total: (cents + igv) / 100 };
}

export const soles = (n: number) => `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export interface PublicarValues {
  puesto: string;
  descripcion: string;
  /** Requisitos obligatorios, uno por línea. */
  requisitos: string;
  /** Requisitos deseables, uno por línea (opcional). */
  deseables: string;
  ruc: string;
  razonSocial: string;
  correoFacturacion: string;
  /** Autorización al outsourcing contable (usuario secundario de Clave SOL). */
  autorizaOutsourcing: boolean;
}

export type PublicarField = keyof PublicarValues;
export type PublicarErrors = Partial<Record<PublicarField, string>>;

export const EMPTY_PUBLICAR: PublicarValues = {
  puesto: '',
  descripcion: '',
  requisitos: '',
  deseables: '',
  ruc: '',
  razonSocial: '',
  correoFacturacion: '',
  autorizaOutsourcing: false,
};

export const PUBLICAR_ORDER: PublicarField[] = ['puesto', 'descripcion', 'requisitos', 'ruc', 'razonSocial', 'correoFacturacion', 'autorizaOutsourcing'];

/** RUC peruano: 11 dígitos con dígito verificador (módulo 11). */
export function rucValido(ruc: string): boolean {
  if (!/^\d{11}$/.test(ruc)) return false;
  if (!/^(10|15|16|17|20)/.test(ruc)) return false;
  const pesos = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const suma = pesos.reduce((acc, p, i) => acc + p * Number(ruc[i]), 0);
  const dv = (11 - (suma % 11)) % 10;
  return dv === Number(ruc[10]);
}

export function validatePublicarField(f: PublicarField, v: PublicarValues): string {
  switch (f) {
    case 'puesto':
      return v.puesto.trim().length >= 3 ? '' : 'Escribe el nombre del puesto.';
    case 'descripcion':
      return v.descripcion.trim().length >= 20 ? '' : 'Describe el puesto en al menos 20 caracteres.';
    case 'requisitos':
      return v.requisitos.split('\n').some((l) => l.trim()) ? '' : 'Agrega al menos un requisito (uno por línea).';
    case 'deseables':
      return '';
    case 'ruc':
      return rucValido(v.ruc.trim()) ? '' : 'El RUC debe tener 11 dígitos y ser válido.';
    case 'razonSocial':
      return v.razonSocial.trim().length >= 3 ? '' : 'Escribe la razón social.';
    case 'correoFacturacion':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.correoFacturacion.trim()) ? '' : 'Escribe un correo válido, por ejemplo facturacion@empresa.com.';
    case 'autorizaOutsourcing':
      return v.autorizaOutsourcing ? '' : 'Debes autorizar al outsourcing contable para emitir tu comprobante.';
  }
}

export function validatePublicar(v: PublicarValues): PublicarErrors {
  const errors: PublicarErrors = {};
  for (const f of PUBLICAR_ORDER) {
    const msg = validatePublicarField(f, v);
    if (msg) errors[f] = msg;
  }
  return errors;
}

export type Escenario = 'approved' | 'pending' | 'rejected' | 'expired';

export interface Cobro {
  /** ID de la convocatoria; viaja como `external_reference`. */
  externalReference: string;
  /** ID de preferencia de Checkout Pro (ficticio). */
  preferenceId: string;
  /** `init_point` (ficticio): no apunta a Mercado Pago. */
  initPoint: string;
  importe: Importe;
  venceEn: Date;
}

/** Equivale al Flujo A: registra la convocatoria «Pendiente» y crea la preferencia de pago. Devuelve datos ficticios. */
export function crearCobroSimulado(now = new Date(), seq = Math.floor(Math.random() * 9000) + 1000): Cobro {
  return {
    externalReference: `CONV-${seq}`,
    preferenceId: `${100000000 + seq}-${Math.random().toString(36).slice(2, 10)}`,
    initPoint: 'https://www.mercadopago.com.pe/checkout/v1/redirect?pref_id=SIMULADO',
    importe: calcularImporte(),
    venceEn: new Date(now.getTime() + VIGENCIA_HORAS * 3600 * 1000),
  };
}

export const ESCENARIOS: Record<Escenario, { etiqueta: string; mp: EstadoMp | null }> = {
  approved: { etiqueta: 'Pago aprobado', mp: 'approved' },
  pending: { etiqueta: 'Pago pendiente (PagoEfectivo / en revisión)', mp: 'pending' },
  rejected: { etiqueta: 'Pago rechazado', mp: 'rejected' },
  expired: { etiqueta: 'Enlace vencido', mp: null },
};
