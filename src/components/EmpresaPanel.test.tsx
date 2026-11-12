// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cerrarSesion, restablecerDemo, setLatencia } from '../lib/panelApi';
import { EmpresaPanel } from './EmpresaPanel';

beforeEach(() => {
  setLatencia(0);
  cerrarSesion();
  restablecerDemo();
  window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});
afterEach(cleanup);

async function entrarComo(nombreChip: RegExp) {
  render(<EmpresaPanel />);
  fireEvent.click(screen.getByRole('button', { name: nombreChip }));
}

describe('EmpresaPanel', () => {
  it('pide el acceso y no muestra datos antes de entrar', () => {
    render(<EmpresaPanel />);
    expect(screen.getByRole('heading', { name: 'Accede a tu panel' })).toBeTruthy();
    expect(screen.queryByText(/Analista de Datos/)).toBeNull();
  });

  it('muestra solo las convocatorias y postulantes de la empresa que entró', async () => {
    await entrarComo(/TechAndes/);
    expect(await screen.findByRole('heading', { name: 'TechAndes Soluciones S.A.C.' })).toBeTruthy();
    expect(screen.getByText('Ingeniero DevOps (DEMO)')).toBeTruthy();
    expect(await screen.findByText('Rosa Elena Chávez Paredes')).toBeTruthy();
    expect(screen.queryByText('Jefe de Calidad (DEMO)')).toBeNull();
    expect(screen.queryByText('Gladys Beatriz Huerta Salinas')).toBeNull();
  });

  it('permite guardar la decisión sobre un postulante y cerrar la sesión', async () => {
    await entrarComo(/Agroexport/);
    await screen.findByRole('heading', { name: 'Agroexport Huaraz S.A.' });
    const select = (await screen.findAllByLabelText('Tu decisión'))[0] as HTMLSelectElement;
    fireEvent.change(select, { target: { value: 'No preseleccionado' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Guardar cambio' })[0]);
    await waitFor(() => expect(screen.getAllByText('Revisión guardada.').length).toBeGreaterThan(0));

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(screen.getByRole('heading', { name: 'Accede a tu panel' })).toBeTruthy();
  });

  it('también entra escribiendo el correo', async () => {
    render(<EmpresaPanel />);
    fireEvent.change(screen.getByLabelText(/escribe el correo de acceso/i), { target: { value: 'seleccion@vidasana.example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('heading', { name: 'Clínica Vida Sana E.I.R.L.' })).toBeTruthy();
  });

  it('no deja entrar a una empresa suspendida', async () => {
    await entrarComo(/Constructora/);
    expect(await screen.findByText('Tu cuenta está suspendida. Escríbenos para reactivarla.')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /Constructora Los Nevados/ })).toBeNull();
  });
});
