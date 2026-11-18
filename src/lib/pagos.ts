import type { ComprobanteEmitido, ConvocatoriaEmpresa, EstadoPagoMp, PagoEmpresa } from '../types/panel';
import { calcularImporte } from './pago';

const UNIDADES = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISEIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE', 'VEINTE', 'VEINTIUN', 'VEINTIDOS', 'VEINTITRES', 'VEINTICUATRO', 'VEINTICINCO', 'VEINTISEIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE'];
const DECENAS = ['', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
const CENTENAS = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

function hasta999(n: number): string {
  if (n === 100) return 'CIEN';
  const c = Math.floor(n / 100);
  const r = n % 100;
  const partes: string[] = [];
  if (c) partes.push(CENTENAS[c]);
  if (r < 30) {
    if (r) partes.push(UNIDADES[r]);
  } else {
    const d = DECENAS[Math.floor(r / 10)];
    partes.push(r % 10 ? `${d} Y ${UNIDADES[r % 10]}` : d);
  }
  return partes.join(' ');
}

/** «SON: CIENTO VEINTITRES CON 42/100 SOLES», como exige la representación impresa del comprobante. */
export function importeEnLetras(monto: number): string {
  const cents = Math.round(monto * 100);
  const entero = Math.floor(cents / 100);
  const dec = String(cents % 100).padStart(2, '0');
  let letras: string;
  if (entero === 0) letras = 'CERO';
  else if (entero >= 1_000_000) letras = String(entero);
  else {
    const miles = Math.floor(entero / 1000);
    const resto = entero % 1000;
    const m = miles === 0 ? '' : miles === 1 ? 'MIL' : `${hasta999(miles)} MIL`;
    letras = [m, resto ? hasta999(resto) : ''].filter(Boolean).join(' ');
  }
  return `SON: ${letras} CON ${dec}/100 SOLES`;
}

export const numeroComprobante = (c: ComprobanteEmitido) => `${c.serie}-${c.numero}`;

/** Solo se enlazan archivos por https; nunca una URL arbitraria que venga del servidor. */
export const enlaceSeguro = (url?: string): string | null => {
  if (!url) return null;
  try {
    return new URL(url).protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
};

const ESTADOS: EstadoPagoMp[] = ['Aprobado', 'Pendiente', 'Rechazado', 'Reembolsado', 'Contracargo'];

/** Valida lo que devuelve n8n: descarta filas sin ID y fuerza tipos. */
export function normalizarPagos(raw: unknown): PagoEmpresa[] {
  if (!Array.isArray(raw)) return [];
  const out: PagoEmpresa[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    if (!r || typeof r.id !== 'string' || !r.id) continue;
    const total = Number(r.total);
    if (!Number.isFinite(total)) continue;
    const base = Number.isFinite(Number(r.subtotal)) ? Number(r.subtotal) : calcularImporte(total / 1.18).subtotal;
    const c = r.comprobante as Record<string, unknown> | null | undefined;
    out.push({
      id: r.id,
      convocatoriaId: String(r.convocatoriaId ?? ''),
      puesto: String(r.puesto ?? ''),
      fecha: String(r.fecha ?? ''),
      medio: String(r.medio ?? '—'),
      estado: ESTADOS.includes(r.estado as EstadoPagoMp) ? (r.estado as EstadoPagoMp) : 'Pendiente',
      subtotal: base,
      igv: Number.isFinite(Number(r.igv)) ? Number(r.igv) : Math.round((total - base) * 100) / 100,
      total,
      comprobante: c && typeof c.serie === 'string' && typeof c.numero === 'string'
        ? { tipo: c.tipo === 'Boleta' ? 'Boleta' : 'Factura', serie: c.serie, numero: c.numero, estado: c.estado === 'Anulado' || c.estado === 'Pendiente de emisión' ? c.estado : 'Emitido', pdfUrl: enlaceSeguro(c.pdfUrl as string) ?? undefined, xmlUrl: enlaceSeguro(c.xmlUrl as string) ?? undefined }
        : null,
    });
  }
  return out.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/** Pagos de ejemplo derivados de las convocatorias ficticias que ya pasaron por el cobro. */
export function pagosDemo(convs: ConvocatoriaEmpresa[]): PagoEmpresa[] {
  const medios = ['Tarjeta', 'Yape', 'PagoEfectivo'];
  const estados: Partial<Record<ConvocatoriaEmpresa['estadoPago'], EstadoPagoMp>> = { Activa: 'Aprobado', Reembolsado: 'Reembolsado', Rechazado: 'Rechazado', Contracargo: 'Contracargo' };
  return convs
    .filter((c) => estados[c.estadoPago])
    .map((c, i): PagoEmpresa => {
      const imp = calcularImporte();
      const estado = estados[c.estadoPago]!;
      return {
        id: `DEMO-${1000000 + i * 137}`,
        convocatoriaId: c.id,
        puesto: c.puesto,
        fecha: c.activacion ?? c.inicio,
        medio: medios[i % medios.length],
        estado,
        ...imp,
        comprobante: estado === 'Aprobado' ? { tipo: 'Factura', serie: 'F001', numero: String(i + 1).padStart(6, '0'), estado: 'Emitido' } : null,
        demo: true,
      };
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}
