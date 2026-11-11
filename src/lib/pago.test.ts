import { describe, expect, it } from 'vitest';
import { calcularImporte, rucValido, traducirEstado, validatePublicar, EMPTY_PUBLICAR } from './pago';

describe('traducirEstado', () => {
  it('solo activa la convocatoria con pago aprobado', () => {
    expect(traducirEstado('approved')).toBe('Activa');
    for (const s of ['pending', 'in_process', 'in_mediation'] as const) expect(traducirEstado(s)).toBe('Pendiente');
    for (const s of ['rejected', 'cancelled'] as const) expect(traducirEstado(s)).toBe('Rechazado');
    expect(traducirEstado('refunded')).toBe('Reembolsado');
    expect(traducirEstado('charged_back')).toBe('Contracargo');
  });
});

describe('calcularImporte', () => {
  it('suma el IGV del 18 %', () => {
    expect(calcularImporte(50)).toEqual({ subtotal: 50, igv: 9, total: 59 });
  });
});

describe('rucValido', () => {
  it('valida longitud, prefijo y dígito verificador', () => {
    expect(rucValido('20131312955')).toBe(true);
    expect(rucValido('20131312954')).toBe(false);
    expect(rucValido('1234')).toBe(false);
    expect(rucValido('30131312955')).toBe(false);
  });
});

describe('validatePublicar', () => {
  it('exige todos los campos', () => {
    expect(Object.keys(validatePublicar(EMPTY_PUBLICAR))).toHaveLength(7);
  });
});
