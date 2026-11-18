import type { PostulacionEmpresa } from '../types/panel';

export type TipoReq = 'obligatorio' | 'deseable';

export interface Req {
  nombre: string;
  /** null = la línea no trae veredicto («Requisito: Cumple - evidencia»). */
  cumple: boolean | null;
  evidencia: string;
  tipo: TipoReq;
}

/** Cada línea viene como «Requisito: Cumple - evidencia»; si no encaja, queda sin veredicto. */
export function parseReq(linea: string, tipo: TipoReq): Req {
  const m = linea.match(/^(.*?): (Cumple|No cumple) - ([\s\S]*)$/);
  return m ? { nombre: m[1].trim(), cumple: m[2] === 'Cumple', evidencia: m[3].trim(), tipo } : { nombre: linea.trim(), cumple: null, evidencia: '', tipo };
}

export const reqsDe = (p: PostulacionEmpresa): Req[] => [...p.reqObligatorios.map((l) => parseReq(l, 'obligatorio')), ...p.reqDeseables.map((l) => parseReq(l, 'deseable'))];

export interface Conteo {
  cumplen: number;
  total: number;
}
export interface Resumen extends Conteo {
  /** 0–100, o null si no hay requisitos evaluados. */
  pct: number | null;
  obligatorios: Conteo;
  deseables: Conteo;
}

const contar = (rs: Req[]): Conteo => {
  const ev = rs.filter((r) => r.cumple !== null);
  return { cumplen: ev.filter((r) => r.cumple).length, total: ev.length };
};

export function resumenDe(p: PostulacionEmpresa): Resumen {
  const rs = reqsDe(p);
  const all = contar(rs);
  return { ...all, pct: all.total ? Math.round((all.cumplen / all.total) * 100) : null, obligatorios: contar(rs.filter((r) => r.tipo === 'obligatorio')), deseables: contar(rs.filter((r) => r.tipo === 'deseable')) };
}

export interface Columna {
  clave: string;
  nombre: string;
  tipo: TipoReq;
}

/** Requisitos distintos de un grupo de postulantes (obligatorios primero), en orden de aparición: las columnas del mapa de calor. */
export function columnasDe(ps: PostulacionEmpresa[]): Columna[] {
  const vistos = new Map<string, Columna>();
  for (const p of ps) for (const r of reqsDe(p)) {
    const clave = `${r.tipo}:${r.nombre.toLowerCase()}`;
    if (!vistos.has(clave)) vistos.set(clave, { clave, nombre: r.nombre, tipo: r.tipo });
  }
  const cols = [...vistos.values()];
  return [...cols.filter((c) => c.tipo === 'obligatorio'), ...cols.filter((c) => c.tipo === 'deseable')];
}

/** Veredicto de un postulante para una columna: true / false / null (sin dato). */
export function valorEn(p: PostulacionEmpresa, col: Columna): boolean | null {
  const r = reqsDe(p).find((x) => x.tipo === col.tipo && x.nombre.toLowerCase() === col.nombre.toLowerCase());
  return r ? r.cumple : null;
}
