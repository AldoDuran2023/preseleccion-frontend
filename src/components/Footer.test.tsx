// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Footer } from './Footer';

afterEach(cleanup);

describe('Footer', () => {
  it('contiene los enlaces de privacidad y ARCO, y la versión de la política', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: 'Política de privacidad' }).getAttribute('href')).toBe('#privacidad');
    expect(screen.getByRole('link', { name: 'Ejercer mis derechos (ARCO)' }).getAttribute('href')).toBe('#derechos');
    expect(screen.getByText(/Versión de la política: v1\.0/)).toBeTruthy();
  });
});
