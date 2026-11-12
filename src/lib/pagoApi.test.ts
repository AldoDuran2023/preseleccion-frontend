// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { consultarEstado, crearCobro, esEnlaceMp, guardarPendiente, leerPendiente } from './pagoApi';

const datos = { correo: 'rrhh@techandes.example.com', puesto: 'Analista', descripcion: 'Descripción suficiente del puesto', requisitosObligatorios: 'SQL', requisitosDeseables: 'Power BI\nPython' };
const respuesta = (body: unknown, ok = true) => ({ ok, status: ok ? 200 : 424, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe('esEnlaceMp', () => {
  it('solo acepta https de Mercado Pago', () => {
    expect(esEnlaceMp('https://www.mercadopago.com.pe/checkout/v1/redirect?pref_id=1')).toBe(true);
    expect(esEnlaceMp('https://sandbox.mercadopago.com.pe/checkout/v1/redirect')).toBe(true);
    expect(esEnlaceMp('http://www.mercadopago.com.pe/x')).toBe(false);
    expect(esEnlaceMp('https://mercadopago.com.pe.evil.com/x')).toBe(false);
    expect(esEnlaceMp('https://evil.com/mercadopago.com.pe')).toBe(false);
    expect(esEnlaceMp('javascript:alert(1)')).toBe(false);
  });
});

describe('crearCobro', () => {
  it('devuelve el enlace de pago y envía los datos como JSON', async () => {
    const f = vi.fn().mockResolvedValue(respuesta({ status: 'ok', idConvocatoria: 'CONV-X1', initPoint: 'https://www.mercadopago.com.pe/checkout/v1/redirect?pref_id=9', venceEn: '2026-11-13T00:00:00Z', total: 81.42 }));
    vi.stubGlobal('fetch', f);
    const r = await crearCobro(datos, 'https://n8n/x');
    expect(r).toEqual({ ok: true, idConvocatoria: 'CONV-X1', initPoint: 'https://www.mercadopago.com.pe/checkout/v1/redirect?pref_id=9', venceEn: '2026-11-13T00:00:00Z', total: 81.42 });
    const [url, init] = f.mock.calls[0];
    expect(url).toBe('https://n8n/x');
    expect(JSON.parse(init.body)).toEqual(datos);
  });

  it('muestra el mensaje de n8n cuando la solicitud es inválida', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta({ status: 'error', message: 'No encontramos una empresa activa con ese correo.' }, false)));
    expect(await crearCobro(datos, 'https://n8n/x')).toEqual({ ok: false, message: 'No encontramos una empresa activa con ese correo.' });
  });

  it('no redirige a un enlace que no sea de Mercado Pago', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta({ status: 'ok', idConvocatoria: 'CONV-X1', initPoint: 'https://evil.com/pagar', total: 81.42 })));
    const r = await crearCobro(datos, 'https://n8n/x');
    expect(r.ok).toBe(false);
  });

  it('da un mensaje genérico si la respuesta no es JSON o la red falla', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => { throw new Error('html'); } }));
    expect((await crearCobro(datos, 'https://n8n/x')).ok).toBe(false);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const r = await crearCobro(datos, 'https://n8n/x');
    expect(r).toEqual({ ok: false, message: expect.stringContaining('No pudimos generar el cobro') });
  });
});

describe('consultarEstado y pendiente', () => {
  it('lee el estado de pago o devuelve null si falla', async () => {
    const f = vi.fn().mockResolvedValue(respuesta({ idConvocatoria: 'CONV-X1', estadoPago: 'Activa' }));
    vi.stubGlobal('fetch', f);
    expect(await consultarEstado('CONV-X1', 'https://n8n/estado')).toBe('Activa');
    expect(f.mock.calls[0][0]).toBe('https://n8n/estado?id=CONV-X1');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('x')));
    expect(await consultarEstado('CONV-X1', 'https://n8n/estado')).toBeNull();
  });

  it('recuerda lo que se estaba pagando solo para esa convocatoria', () => {
    guardarPendiente({ id: 'CONV-X1', puesto: 'Analista', correo: 'a@b.co' });
    expect(leerPendiente('CONV-X1')?.puesto).toBe('Analista');
    expect(leerPendiente('CONV-OTRA')).toBeNull();
  });
});
