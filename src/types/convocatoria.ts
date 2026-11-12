export interface Convocatoria {
  key: string;
  idConvocatoria: string;
  puesto: string;
  /** Razón social de la empresa que publica; vacío si la convocatoria no tiene empresa asociada. */
  empresa?: string;
  estado: string;
  descripcion: string;
  obligatorios: string[];
  deseables: string[];
}

export type LoadStatus = 'loading' | 'success' | 'empty' | 'error';
