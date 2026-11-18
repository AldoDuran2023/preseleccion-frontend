import { describe, expect, it } from 'vitest';
import { POSTULACIONES } from './panelData';
import { columnasDe, parseReq, resumenDe, valorEn } from './requisitos';

describe('requisitos', () => {
  it('interpreta la línea evaluada', () => {
    expect(parseReq('SQL avanzado: Cumple - 4 años', 'obligatorio')).toMatchObject({ nombre: 'SQL avanzado', cumple: true, evidencia: '4 años' });
    expect(parseReq('Python: No cumple - sin evidencia', 'deseable').cumple).toBe(false);
    expect(parseReq('texto libre', 'deseable').cumple).toBeNull();
  });
  it('resume el cumplimiento', () => {
    const p = POSTULACIONES.find((x) => x.id === 'POST-D01')!;
    expect(resumenDe(p)).toMatchObject({ cumplen: 6, total: 6, pct: 100 });
    const q = POSTULACIONES.find((x) => x.id === 'POST-D03')!;
    expect(resumenDe(q).pct).toBe(33);
  });
  it('arma columnas y valores para el mapa de calor', () => {
    const ps = POSTULACIONES.filter((x) => x.convocatoriaId === 'CONV-D01');
    const cols = columnasDe(ps);
    expect(cols[0].tipo).toBe('obligatorio');
    expect(cols.length).toBe(6);
    const power = cols.find((c) => c.nombre === 'Power BI')!;
    expect(valorEn(ps.find((x) => x.id === 'POST-D03')!, power)).toBe(false);
    expect(valorEn(ps.find((x) => x.id === 'POST-D01')!, power)).toBe(true);
  });
});
