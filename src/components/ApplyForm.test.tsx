// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Convocatoria } from '../types/convocatoria';

const conv = (puesto: string, estado = 'Activa'): Convocatoria => ({ key: puesto, idConvocatoria: puesto, puesto, estado, descripcion: '', obligatorios: [], deseables: [] });
const items = [conv('Analista'), conv('Diseñador'), conv('Antiguo', 'Cerrada')];

async function load() {
  vi.stubEnv('VITE_N8N_APPLY_URL', 'https://n8n.example/webhook/postular');
  vi.resetModules();
  return (await import('./ApplyForm')).ApplyForm;
}

beforeEach(() => {
  window.location.hash = '#postular?c=Diseñador';
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('ApplyForm', () => {
  it('preselecciona la convocatoria elegida y solo ofrece las activas', async () => {
    const ApplyForm = await load();
    render(<ApplyForm items={items} status="success" onRetry={() => {}} />);
    const select = screen.getByLabelText('Convocatoria') as HTMLSelectElement;
    expect(select.value).toBe('Diseñador');
    expect([...select.options].map((o) => o.value)).toEqual(['', 'Analista', 'Diseñador']);
  });

  it('no envía nada si hay errores y los muestra', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const ApplyForm = await load();
    render(<ApplyForm items={items} status="success" onRetry={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Enviar postulación' }));
    expect(await screen.findByText('El DNI debe tener 8 dígitos.')).toBeTruthy();
    expect(screen.getByText(/debes aceptar el tratamiento/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('envía la postulación al webhook y muestra la confirmación', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ status: 'ok', message: 'Registrada' }) });
    vi.stubGlobal('fetch', fetchMock);
    window.scrollTo = vi.fn();
    const ApplyForm = await load();
    render(<ApplyForm items={items} status="success" onRetry={() => {}} />);

    fireEvent.change(screen.getByLabelText('Número de DNI'), { target: { value: '12345678' } });
    fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value: '987654321' } });
    fireEvent.change(screen.getByLabelText('Nombre completo'), { target: { value: 'Ana Pérez' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'ana@correo.com' } });
    fireEvent.change(screen.getByLabelText(/Tu CV/), { target: { files: [new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' })] } });
    screen.getAllByRole('checkbox').forEach((box) => fireEvent.click(box));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar postulación' }));

    expect(await screen.findByText('Estamos procesando tu postulación')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('Postulación registrada')).toBeTruthy(), { timeout: 3000 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://n8n.example/webhook/postular');
    expect((init.body as FormData).get('Convocatoria')).toBe('Diseñador');
    expect((init.body as FormData).get('ID Convocatoria')).toBe('Diseñador');
  });

  it('distingue avisos con el mismo puesto y envía siempre el ID elegido', async () => {
    const dup = (id: string): Convocatoria => ({ key: id, idConvocatoria: id, puesto: 'Fullstack', empresa: 'Alfa', estado: 'Activa', descripcion: '', obligatorios: [], deseables: [] });
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ status: 'ok', message: 'Registrada' }) });
    vi.stubGlobal('fetch', fetchMock);
    window.scrollTo = vi.fn();
    window.location.hash = '#postular?c=Fullstack&id=CONV-B';
    const ApplyForm = await load();
    render(<ApplyForm items={[dup('CONV-A'), dup('CONV-B')]} status="success" onRetry={() => {}} />);
    const select = screen.getByLabelText('Convocatoria') as HTMLSelectElement;
    expect(select.value).toBe('CONV-B');
    fireEvent.change(screen.getByLabelText('Número de DNI'), { target: { value: '12345678' } });
    fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value: '987654321' } });
    fireEvent.change(screen.getByLabelText('Nombre completo'), { target: { value: 'Ana Pérez' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'ana@correo.com' } });
    fireEvent.change(screen.getByLabelText(/Tu CV/), { target: { files: [new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' })] } });
    fireEvent.click(screen.getByLabelText(/Acepto el tratamiento/));
    fireEvent.click(screen.getByLabelText(/Autorizo que mi postulación/));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar postulación' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1), { timeout: 3000 });
    expect((fetchMock.mock.calls[0][1].body as FormData).get('ID Convocatoria')).toBe('CONV-B');
  });
});
