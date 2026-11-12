import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildFormData, submitApplication, validateApply, type ApplyValues } from './applyForm';

const pdf = () => new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' });
const valid = (): ApplyValues => ({
  convocatoria: 'Analista',
  dni: '12345678',
  nombre: 'Ana Pérez',
  correo: 'ana@correo.com',
  telefono: '987654321',
  cv: pdf(),
  consent: true,
  consentEmpresa: true,
  website: '',
});

afterEach(() => vi.unstubAllGlobals());

describe('validateApply', () => {
  it('acepta datos correctos', () => {
    expect(validateApply(valid())).toEqual({});
  });

  it('señala cada campo inválido', () => {
    const errors = validateApply({ ...valid(), convocatoria: '', dni: '123', nombre: 'A', correo: 'x', telefono: 'abc', cv: null, consent: false, consentEmpresa: false });
    expect(Object.keys(errors).sort()).toEqual(['consent', 'consentEmpresa', 'convocatoria', 'correo', 'cv', 'dni', 'nombre', 'telefono']);
  });

  it('rechaza un CV que no es PDF o es muy pesado', () => {
    expect(validateApply({ ...valid(), cv: new File(['x'], 'cv.docx', { type: 'application/msword' }) }).cv).toMatch(/PDF/);
    const big = new File([new Uint8Array(6 * 1024 * 1024)], 'cv.pdf', { type: 'application/pdf' });
    expect(validateApply({ ...valid(), cv: big }).cv).toMatch(/máximo/);
  });
});

describe('buildFormData', () => {
  it('usa los nombres de campo que espera n8n', () => {
    const fd = buildFormData(valid(), 'v1.0');
    expect(fd.get('Convocatoria')).toBe('Analista');
    expect(fd.get('Número de DNI')).toBe('12345678');
    expect(fd.get('Nombre completo')).toBe('Ana Pérez');
    expect(fd.get('Correo')).toBe('ana@correo.com');
    expect(fd.get('Teléfono')).toBe('987654321');
    expect((fd.get('CV') as File).name).toBe('cv.pdf');
    expect(fd.get('Consentimiento')).toBe('true');
    expect(fd.get('Consentimiento compartir con la empresa')).toBe('true');
    expect(fd.get('ID Convocatoria')).toBeNull();
    expect(buildFormData({ ...valid(), idConvocatoria: 'CONV-007' }, 'v2.0').get('ID Convocatoria')).toBe('CONV-007');
    expect(fd.get('Versión de la política')).toBe('v1.0');
  });
});

describe('submitApplication', () => {
  const reply = (status: number, body: unknown) => vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body });

  it('devuelve ok y duplicate según la respuesta del flujo', async () => {
    vi.stubGlobal('fetch', reply(200, { status: 'ok', message: 'listo' }));
    expect(await submitApplication('https://n8n/x', valid(), 'v1.0')).toEqual({ status: 'ok', message: 'listo' });
    vi.stubGlobal('fetch', reply(409, { status: 'duplicate', message: 'ya' }));
    expect((await submitApplication('https://n8n/x', valid(), 'v1.0')).status).toBe('duplicate');
  });

  it('muestra el mensaje de validación del servidor y trata el resto como error', async () => {
    vi.stubGlobal('fetch', reply(422, { status: 'error', message: 'El DNI debe tener 8 dígitos.' }));
    expect(await submitApplication('https://n8n/x', valid(), 'v1.0')).toEqual({ status: 'error', message: 'El DNI debe tener 8 dígitos.' });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => { throw new Error('no json'); } }));
    expect((await submitApplication('https://n8n/x', valid(), 'v1.0')).status).toBe('error');
  });

  it('informa error de red sin lanzar excepción', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const res = await submitApplication('https://n8n/x', valid(), 'v1.0');
    expect(res.status).toBe('error');
    expect(res.message).toMatch(/conectarnos/);
  });
});
