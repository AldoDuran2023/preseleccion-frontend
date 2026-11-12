export type Resultado = 'Preseleccionado' | 'Revisión manual' | 'No preseleccionado';
export type Revision = 'Pendiente' | 'Confirmada' | 'Modificada';
export type EstadoPago = 'Activa' | 'Pendiente de pago' | 'Expirado' | 'Cerrada' | 'Reembolsado' | 'Rechazado' | 'Contracargo' | 'Borrador';

export interface Empresa {
  id: string;
  razonSocial: string;
  ruc: string;
  representante: string;
  correo: string;
  correoFacturacion: string;
  telefono: string;
  estado: 'Activo' | 'Inactivo';
}

export interface ConvocatoriaEmpresa {
  id: string;
  empresaId: string;
  puesto: string;
  descripcion: string;
  obligatorios: string[];
  deseables: string[];
  /** Visibilidad que decide la empresa. */
  estado: 'Activa' | 'Cerrada';
  /** Estado del cobro; solo «Activa» publica la convocatoria. */
  estadoPago: EstadoPago;
  inicio: string;
  cierre: string;
  activacion: string | null;
  enlaceVence: string | null;
  tope: number;
}

export interface PostulacionEmpresa {
  id: string;
  convocatoriaId: string;
  empresaId: string;
  nombre: string;
  dni: string;
  correo: string;
  telefono: string;
  /** Dictamen de la IA; no se edita. */
  resultado: Resultado;
  confianza: 'Alta' | 'Media' | 'Baja';
  cumple: boolean;
  reqObligatorios: string[];
  reqDeseables: string[];
  observaciones: string;
  /** Decisión de la empresa; si es null, vale el dictamen de la IA. */
  resultadoFinal: Resultado | null;
  revision: Revision;
  nota: string;
  revisadoPor: string;
  fechaAnalisis: string;
  fechaRevision: string | null;
}

/** Sesión simulada de una empresa (en producción será el token firmado por n8n). */
export interface SesionEmpresa {
  empresaId: string;
  razonSocial: string;
  ruc: string;
  representante: string;
  correo: string;
  expiraEn: number;
  /** Cuenta guardada en Notion (no está en los datos de ejemplo locales). */
  remota?: boolean;
  /** Token de sesión emitido por el servidor para las cuentas guardadas en Notion. */
  token?: string;
}
