export interface Convocatoria {
  key: string;
  idConvocatoria: string;
  puesto: string;
  estado: string;
  descripcion: string;
  obligatorios: string[];
  deseables: string[];
}

export type LoadStatus = 'loading' | 'success' | 'empty' | 'error';
