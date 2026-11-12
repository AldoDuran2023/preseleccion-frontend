import { describe, expect, it } from 'vitest';
import { normalizeNotionItems } from './normalizeNotionItems';

describe('normalizeNotionItems', () => {
  it('lee el modo simplificado property_*', () => {
    const [c] = normalizeNotionItems([
      {
        id: '2111b686-b6d8-4948-af28-90724736557f',
        property_puesto: 'Desarrollador Frontend',
        property_id_convocatoria: 'CONV-7',
        property_estado: 'Activa',
        property_descripcion: 'Trabajo con React.',
        property_requisitos_obligatorios: 'React\nTypeScript',
        property_requisitos_deseables: 'Vitest',
      },
    ]);
    expect(c).toMatchObject({
      puesto: 'Desarrollador Frontend',
      idConvocatoria: 'CONV-7',
      estado: 'Activa',
      descripcion: 'Trabajo con React.',
      obligatorios: ['React', 'TypeScript'],
      deseables: ['Vitest'],
    });
  });

  it('lee la estructura cruda de Notion (properties)', () => {
    const [c] = normalizeNotionItems({
      data: [
        {
          json: {
            id: '2111b686-b6d8-4948-af28-90724736557f',
            properties: {
              Puesto: { type: 'title', title: [{ plain_text: 'Analista ' }, { plain_text: 'de Datos' }] },
              'ID Convocatoria': { type: 'unique_id', unique_id: { prefix: 'CONV', number: 12 } },
              Estado: { type: 'status', status: { name: 'En revisión' } },
              Descripción: { type: 'rich_text', rich_text: [{ plain_text: 'Analiza datos.' }] },
              'Requisitos obligatorios': { type: 'rich_text', rich_text: [{ plain_text: 'SQL\nPython' }] },
              'Requisitos deseables': { type: 'select', select: { name: 'Power BI' } },
            },
          },
        },
      ],
    });
    expect(c).toMatchObject({
      puesto: 'Analista de Datos',
      idConvocatoria: 'CONV-12',
      estado: 'En revisión',
      descripcion: 'Analiza datos.',
      obligatorios: ['SQL', 'Python'],
      deseables: ['Power BI'],
    });
  });

  it('devuelve [] para arreglo vacío o entradas inválidas', () => {
    expect(normalizeNotionItems([])).toEqual([]);
    expect(normalizeNotionItems({ items: [] })).toEqual([]);
    expect(normalizeNotionItems(null)).toEqual([]);
  });

  it('descarta filas sin puesto y numera los ID faltantes', () => {
    const result = normalizeNotionItems([
      { property_puesto: 'A' },
      { property_descripcion: 'sin puesto' },
      { property_puesto: 'B' },
    ]);
    expect(result.map((r) => r.puesto)).toEqual(['A', 'B']);
    expect(result.map((r) => r.idConvocatoria)).toEqual(['CONV-01', 'CONV-02']);
  });

  it('aplica valores por defecto', () => {
    const [c] = normalizeNotionItems({ property_puesto: 'Solo puesto' });
    expect(c.estado).toBe('Activa');
    expect(c.descripcion).toBe('Convocatoria abierta para evaluación de perfil.');
    expect(c.obligatorios).toEqual([]);
  });

  it('acepta un objeto único', () => {
    expect(normalizeNotionItems({ property_puesto: 'Único' })).toHaveLength(1);
  });

  it('divide requisitos por saltos, "•" y "·" y quita viñetas', () => {
    const [c] = normalizeNotionItems([
      {
        property_puesto: 'X',
        property_requisitos_obligatorios: '- Git\n* Docker\n\n  • Linux · Redes\r\n-   SQL  ',
      },
    ]);
    expect(c.obligatorios).toEqual(['Git', 'Docker', 'Linux', 'Redes', 'SQL']);
  });

  it('lee la empresa que publica y la omite si viene vacía o como un id de Notion', () => {
    const [a, b, c] = normalizeNotionItems([
      { property_puesto: 'Soporte TI', empresa: 'Prueba Clave S.A.C.' },
      { property_puesto: 'Sin empresa', empresa: '' },
      { property_puesto: 'Id crudo', empresa: '41615e86-aedb-8119-bc6a-e69f73b80eb5' },
    ]);
    expect(a.empresa).toBe('Prueba Clave S.A.C.');
    expect(b.empresa).toBeUndefined();
    expect(c.empresa).toBeUndefined();
  });
});
