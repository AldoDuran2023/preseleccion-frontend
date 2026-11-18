import { describe, expect, it } from 'vitest';
import { enlaceSeguro, importeEnLetras, normalizarPagos } from './pagos';

describe('pagos', () => {
  it('escribe el importe en letras', () => {
    expect(importeEnLetras(81.42)).toBe('SON: OCHENTA Y UN CON 42/100 SOLES');
    expect(importeEnLetras(100)).toBe('SON: CIEN CON 00/100 SOLES');
    expect(importeEnLetras(1234.5)).toBe('SON: MIL DOSCIENTOS TREINTA Y CUATRO CON 50/100 SOLES');
  });
  it('solo enlaza https', () => {
    expect(enlaceSeguro('https://x.pe/a.pdf')).toBe('https://x.pe/a.pdf');
    expect(enlaceSeguro('javascript:alert(1)')).toBeNull();
  });
  it('normaliza y descarta filas inválidas', () => {
    const r = normalizarPagos([{ id: 'P1', total: 81.42, fecha: '2026-11-01', estado: 'Aprobado', comprobante: { serie: 'F001', numero: '000001', pdfUrl: 'http://x' } }, { total: 1 }]);
    expect(r).toHaveLength(1);
    expect(r[0].comprobante?.pdfUrl).toBeUndefined();
    expect(r[0].igv).toBeCloseTo(12.42, 2);
  });
});
