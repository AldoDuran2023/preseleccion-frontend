// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cerrarSesion, restablecerDemo, setLatencia, usarServidorDeCuentas } from '../lib/panelApi';
import { EmpresaPanel } from './EmpresaPanel';

beforeEach(() => {
  usarServidorDeCuentas('', '');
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
    // Los postulantes se listan en una tabla; la revisión se hace en un panel lateral.
    fireEvent.click((await screen.findAllByRole('button', { name: /^Revisar/ }))[0]);
    const panel = await screen.findByRole('dialog');
    fireEvent.click(within(panel).getByRole('radio', { name: /^No preseleccionado/ }));
    fireEvent.click(within(panel).getByRole('button', { name: /Guardar cambio/ }));
    await waitFor(() => expect(screen.getAllByText(/Revisión de .* guardada\./).length).toBeGreaterThan(0));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(screen.getByRole('heading', { name: 'Accede a tu panel' })).toBeTruthy();
  });

  it('muestra el mapa de calor de requisitos y abre al postulante desde él', async () => {
    await entrarComo(/TechAndes/);
    await screen.findByText('Rosa Elena Chávez Paredes');
    fireEvent.click(screen.getByRole('tab', { name: 'Mapa de calor' }));
    expect(screen.getByRole('table', { name: /Mapa de calor/ })).toBeTruthy();
    expect(screen.getAllByText('No cumple').length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole('button', { name: /Rosa Elena/ })[0]);
    expect(await screen.findByRole('dialog')).toBeTruthy();
  });

  it('crea una cuenta nueva, ve el panel vacío y luego entra con su contraseña', async () => {
    render(<EmpresaPanel />);
    fireEvent.click(screen.getByRole('tab', { name: 'Crear cuenta' }));
    expect(screen.getByRole('heading', { name: 'Crea la cuenta de tu empresa' })).toBeTruthy();
    const poner = (l: RegExp, v: string) => fireEvent.change(screen.getByLabelText(l), { target: { value: v } });
    poner(/razón social/i, 'Panadería Sol S.A.C.');
    poner(/^RUC/, '123');
    poner(/persona responsable/i, 'Ana Ríos');
    poner(/correo de la empresa/i, 'ana@panaderiasol.example.com');
    poner(/^Contraseña/, 'secreta123');
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta y entrar' }));
    expect(await screen.findByText('El RUC debe tener 11 dígitos y ser válido.')).toBeTruthy();

    poner(/^RUC/, '20512345671');
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta y entrar' }));
    expect(await screen.findByRole('heading', { name: 'Panadería Sol S.A.C.' })).toBeTruthy();
    expect(await screen.findByRole('heading', { name: 'Aún no tienes convocatorias' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    fireEvent.change(screen.getByLabelText(/correo de acceso/i), { target: { value: 'ana@panaderiasol.example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Escribe tu contraseña.')).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^Contraseña/), { target: { value: 'secreta123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('heading', { name: 'Panadería Sol S.A.C.' })).toBeTruthy();
  });

  it('también entra escribiendo el correo', async () => {
    render(<EmpresaPanel />);
    fireEvent.change(screen.getByLabelText(/correo de acceso/i), { target: { value: 'seleccion@vidasana.example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('heading', { name: 'Clínica Vida Sana E.I.R.L.' })).toBeTruthy();
  });

  it('no deja entrar a una empresa suspendida', async () => {
    await entrarComo(/Constructora/);
    expect(await screen.findByText('Tu cuenta está suspendida. Escríbenos para reactivarla.')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /Constructora Los Nevados/ })).toBeNull();
  });
});
