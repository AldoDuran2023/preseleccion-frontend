// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function load(estados: (string | null)[]) {
  vi.stubEnv('VITE_N8N_ESTADO_URL', 'https://n8n.example/webhook/estado-convocatoria');
  let i = 0;
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation(async () => {
      const e = estados[Math.min(i++, estados.length - 1)];
      return e === null ? { ok: false, json: async () => ({}) } : { ok: true, json: async () => ({ estadoPago: e }) };
    }),
  );
  vi.resetModules();
  return (await import('./PagoRetorno')).PagoRetorno;
}

describe('PagoRetorno', () => {
  it('muestra «aprobado» cuando n8n confirma que la convocatoria está activa', async () => {
    const PagoRetorno = await load(['Activa']);
    render(<PagoRetorno resultado="success" idConvocatoria="CONV-X1" onRestart={() => {}} />);
    expect(await screen.findByText('Pago aprobado: tu convocatoria está activa')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver mi panel' }).getAttribute('href')).toBe('#empresa');
  });

  it('no se fía del parámetro de la URL: «success» sin confirmación de n8n no dice aprobado', async () => {
    const PagoRetorno = await load(['Pendiente de pago']);
    render(<PagoRetorno resultado="success" idConvocatoria="CONV-X1" onRestart={() => {}} />);
    expect(screen.getByText('Verificando tu pago con Mercado Pago')).toBeTruthy();
    expect(screen.queryByText('Pago aprobado: tu convocatoria está activa')).toBeNull();
  });

  it('muestra el rechazo de inmediato cuando Mercado Pago devuelve «failure»', async () => {
    const PagoRetorno = await load(['Activa']);
    render(<PagoRetorno resultado="failure" idConvocatoria="CONV-X1" onRestart={() => {}} />);
    expect(screen.getByText('No se pudo procesar el pago')).toBeTruthy();
  });
});
