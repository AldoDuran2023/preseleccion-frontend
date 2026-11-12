import { describe, expect, it } from 'vitest';
import { pageWindow, paginate } from './paginate';

describe('paginate', () => {
  const lista = Array.from({ length: 10 }, (_, i) => i + 1);
  it('corta en páginas', () => {
    expect(paginate(lista, 2, 4)).toMatchObject({ items: [5, 6, 7, 8], page: 2, pageCount: 3, from: 5, to: 8, total: 10 });
  });
  it('ajusta páginas fuera de rango', () => {
    expect(paginate(lista, 99, 4).page).toBe(3);
    expect(paginate(lista, 0, 4).page).toBe(1);
  });
  it('lista vacía: una página sin elementos', () => {
    expect(paginate([], 1, 4)).toMatchObject({ items: [], pageCount: 1, from: 0, to: 0 });
  });
});

describe('pageWindow', () => {
  it('muestra todo si son pocas', () => expect(pageWindow(2, 3)).toEqual([1, 2, 3]));
  it('abrevia con saltos', () => expect(pageWindow(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]));
  it('no deja saltos de una sola página', () => expect(pageWindow(3, 6)).toEqual([1, 2, 3, 4, null, 6]));
});
