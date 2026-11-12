// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cerrarSesion, crearCuenta, guardarRevision, iniciarSesion, listarConvocatorias, listarPostulaciones, obtenerCv, obtenerSesion, perfilFacturacion, restablecerDemo, setLatencia, usarServidorDeCuentas } from './panelApi';
import { CONVOCATORIAS, EMPRESAS, POSTULACIONES } from './panelData';
import { rucValido } from './pago';
import type { SesionEmpresa } from '../types/panel';

const TECH = 'rrhh@techandes.example.com';
const AGRO = 'rrhh@agroexport-huaraz.example.com';

async function entrar(correo: string): Promise<SesionEmpresa> {
  const r = await iniciarSesion(correo);
  if (!r.ok) throw new Error(r.error);
  return r.sesion;
}

beforeEach(() => {
  usarServidorDeCuentas('', '');
  setLatencia(0);
  cerrarSesion();
  restablecerDemo();
});

describe('datos de ejemplo', () => {
  it('los RUC son válidos y cada postulación pertenece a la empresa de su convocatoria', () => {
    for (const e of EMPRESAS) expect(rucValido(e.ruc)).toBe(true);
    for (const p of POSTULACIONES) expect(CONVOCATORIAS.find((c) => c.id === p.convocatoriaId)?.empresaId).toBe(p.empresaId);
  });
});

describe('acceso simple', () => {
  it('entra con el correo de una empresa activa y guarda la sesión', async () => {
    const s = await entrar(TECH);
    expect(s.empresaId).toBe('EMP-D01');
    expect(obtenerSesion()?.razonSocial).toBe('TechAndes Soluciones S.A.C.');
    cerrarSesion();
    expect(obtenerSesion()).toBeNull();
  });

  it('ignora mayúsculas y espacios del correo', async () => {
    expect((await entrar('  RRHH@TechAndes.example.com ')).empresaId).toBe('EMP-D01');
  });

  it('rechaza un correo mal escrito o de una empresa que no existe', async () => {
    expect(await iniciarSesion('no-es-un-correo')).toEqual({ ok: false, error: 'Escribe un correo válido.' });
    const r = await iniciarSesion('nadie@example.com');
    expect(r.ok).toBe(false);
    expect(obtenerSesion()).toBeNull();
  });

  it('no deja entrar a una empresa suspendida', async () => {
    const r = await iniciarSesion('contacto@losnevados.example.com');
    expect(r).toEqual({ ok: false, error: 'Tu cuenta está suspendida. Escríbenos para reactivarla.' });
    expect(obtenerSesion()).toBeNull();
  });

  it('entrega los datos de facturación registrados, para no pedirlos de nuevo al publicar', async () => {
    const s = await entrar(AGRO);
    expect(perfilFacturacion(s)).toEqual({ ruc: '20600000226', razonSocial: 'Agroexport Huaraz S.A.', correoFacturacion: 'contabilidad@agroexport-huaraz.example.com' });
  });
});

describe('aislamiento entre empresas', () => {
  it('cada empresa solo lista sus propias convocatorias', async () => {
    const tech = await listarConvocatorias(await entrar(TECH));
    const agro = await listarConvocatorias(await entrar(AGRO));
    expect(tech.map((c) => c.id).sort()).toEqual(['CONV-D01', 'CONV-D02', 'CONV-D03', 'CONV-MWCRBIFD']);
    expect(agro.map((c) => c.id).sort()).toEqual(['CONV-D04', 'CONV-D05']);
  });

  it('rechaza leer las postulaciones de una convocatoria ajena', async () => {
    const tech = await entrar(TECH);
    await expect(listarPostulaciones(tech, 'CONV-D04')).rejects.toThrow('prohibido');
    expect((await listarPostulaciones(tech, 'CONV-D01')).length).toBe(4);
  });

  it('rechaza revisar la postulación de otra empresa', async () => {
    const tech = await entrar(TECH);
    await expect(guardarRevision(tech, 'POST-D07', { resultadoFinal: 'No preseleccionado', nota: '' })).rejects.toThrow('prohibido');
  });

  it('una sesión vencida no puede leer nada', async () => {
    const vencida = { ...(await entrar(TECH)), expiraEn: Date.now() - 1 };
    await expect(listarConvocatorias(vencida)).rejects.toThrow('sesion-expirada');
  });
});

describe('revisión por la empresa', () => {
  it('cambiar el resultado lo marca como modificado y actualiza los conteos', async () => {
    const s = await entrar(TECH);
    const antes = (await listarConvocatorias(s)).find((c) => c.id === 'CONV-D01')!;
    expect(antes.preseleccionados).toBe(2);

    const p = await guardarRevision(s, 'POST-D04', { resultadoFinal: 'Preseleccionado', nota: '  Reconsiderada  ' });
    expect(p.revision).toBe('Modificada');
    expect(p.resultado).toBe('No preseleccionado');
    expect(p.resultadoFinal).toBe('Preseleccionado');
    expect(p.nota).toBe('Reconsiderada');
    expect(p.revisadoPor).toBe('Lucía Quispe Mendoza');

    const despues = (await listarConvocatorias(s)).find((c) => c.id === 'CONV-D01')!;
    expect(despues.preseleccionados).toBe(3);
    expect(despues.pendientesDeRevision).toBe(antes.pendientesDeRevision - 1);
  });

  it('dejar el resultado de la IA lo marca como confirmado, y se puede restablecer', async () => {
    const s = await entrar(TECH);
    expect((await guardarRevision(s, 'POST-D01', { resultadoFinal: 'Preseleccionado', nota: '' })).revision).toBe('Confirmada');
    restablecerDemo();
    expect((await listarPostulaciones(s, 'CONV-D01')).find((p) => p.id === 'POST-D01')?.revision).toBe('Pendiente');
  });
});

describe('crear cuenta', () => {
  const datos = { razonSocial: 'Panadería Sol S.A.C.', ruc: '20512345671', representante: 'Ana Ríos', correo: 'Ana@PanaderiaSol.example.com', telefono: '', clave: 'secreta123' };

  it('registra la empresa, abre la sesión y no ve datos de otras', async () => {
    const r = await crearCuenta(datos);
    if (!r.ok) throw new Error(r.error);
    expect(r.sesion.correo).toBe('ana@panaderiasol.example.com');
    expect(obtenerSesion()?.empresaId).toBe(r.sesion.empresaId);
    expect(await listarConvocatorias(r.sesion)).toEqual([]);
    await expect(listarPostulaciones(r.sesion, 'CONV-D01')).rejects.toThrow('prohibido');
    expect(perfilFacturacion(r.sesion).correoFacturacion).toBe('ana@panaderiasol.example.com');
  });

  it('después entra solo con la contraseña correcta', async () => {
    await crearCuenta(datos);
    cerrarSesion();
    expect(await iniciarSesion(datos.correo, 'otra-clave')).toEqual({ ok: false, error: 'Correo o contraseña incorrectos.' });
    expect(await iniciarSesion(datos.correo)).toEqual({ ok: false, error: 'Escribe tu contraseña.' });
    expect((await iniciarSesion(datos.correo, datos.clave)).ok).toBe(true);
  });

  it('no guarda la contraseña en claro', async () => {
    await crearCuenta(datos);
    expect(window.localStorage.getItem('alfalobo-cuentas')).not.toContain(datos.clave);
  });

  it('valida los datos y rechaza correos o RUC repetidos', async () => {
    expect((await crearCuenta({ ...datos, ruc: '123' })).ok).toBe(false);
    expect(await crearCuenta({ ...datos, clave: 'corta' })).toEqual({ ok: false, error: 'La contraseña debe tener al menos 8 caracteres.' });
    expect((await crearCuenta({ ...datos, correo: 'rrhh@techandes.example.com' })).ok).toBe(false);
    await crearCuenta(datos);
    expect(await crearCuenta({ ...datos, ruc: '20600000226' })).toEqual({ ok: false, error: 'Ya existe una cuenta con ese correo o ese RUC. Entra con tu contraseña.' });
    expect(await crearCuenta({ ...datos, correo: 'otro@x.example.com' })).toEqual({ ok: false, error: 'Ya existe una cuenta con ese RUC.' });
  });
});

describe('cuentas guardadas en Notion (servidor)', () => {
  const datos = { razonSocial: 'Panadería Sol S.A.C.', ruc: '20512345671', representante: 'Ana Ríos', correo: 'ana@panaderiasol.example.com', telefono: '', clave: 'secreta123' };
  const empresa = { empresaId: 'EMP-UX1', razonSocial: datos.razonSocial, ruc: datos.ruc, representante: datos.representante, correo: datos.correo, correoFacturacion: datos.correo };
  const responder = (status: number, cuerpo: unknown) => vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => cuerpo });

  beforeEach(() => usarServidorDeCuentas('https://n8n.test/registro', 'https://n8n.test/acceso'));
  afterEach(() => vi.unstubAllGlobals());

  it('crear cuenta envía la contraseña al servidor (que la hashea) y no la guarda en el navegador', async () => {
    const f = responder(200, { status: 'ok', empresa });
    vi.stubGlobal('fetch', f);
    const r = await crearCuenta(datos);
    if (!r.ok) throw new Error(r.error);
    expect(f.mock.calls[0][0]).toBe('https://n8n.test/registro');
    expect(JSON.parse(f.mock.calls[0][1].body).clave).toBe('secreta123');
    expect(r.sesion.empresaId).toBe('EMP-UX1');
    expect(obtenerSesion()?.remota).toBe(true);
    expect(window.localStorage.getItem('alfalobo-cuentas')).toBeNull();
    expect(JSON.stringify(window.sessionStorage)).not.toContain('secreta123');
  });

  it('entrar consulta al servidor y muestra su mensaje si falla', async () => {
    vi.stubGlobal('fetch', responder(401, { status: 'error', message: 'Correo o contraseña incorrectos.' }));
    expect(await iniciarSesion(datos.correo, 'mala')).toEqual({ ok: false, error: 'Correo o contraseña incorrectos.' });
    expect(obtenerSesion()).toBeNull();
    vi.stubGlobal('fetch', responder(200, { status: 'ok', empresa }));
    expect((await iniciarSesion(datos.correo, 'secreta123')).ok).toBe(true);
  });

  it('las empresas de ejemplo siguen entrando sin llamar al servidor, y un fallo de red da un mensaje claro', async () => {
    const f = vi.fn().mockRejectedValue(new Error('red'));
    vi.stubGlobal('fetch', f);
    expect((await iniciarSesion('rrhh@techandes.example.com')).ok).toBe(true);
    expect(f).not.toHaveBeenCalled();
    const r = await iniciarSesion('otra@empresa.example.com', 'x');
    expect(r.ok).toBe(false);
  });
});

describe('panel con datos de Notion (servidor)', () => {
  const conv = { id: 'CONV-X1', empresaId: 'EMP-UX1', puesto: 'Soporte TI', descripcion: '', obligatorios: [], deseables: [], estado: 'Activa', estadoPago: 'Activa', inicio: '2026-10-04', cierre: '2026-10-06', activacion: null, enlaceVence: null, tope: 0 };
  const post = { id: 'p1', convocatoriaId: 'CONV-X1', empresaId: 'EMP-UX1', nombre: 'Ana', dni: '1', correo: 'a@x.pe', telefono: '', resultado: 'Revisión manual', confianza: 'Media', cumple: true, reqObligatorios: [], reqDeseables: [], observaciones: '', resultadoFinal: null, revision: 'Pendiente', nota: '-', revisadoPor: '', fechaAnalisis: '2026-11-12', fechaRevision: null };
  const sesion = { empresaId: 'EMP-UX1', razonSocial: 'X', ruc: '20512345671', representante: 'Ana', correo: 'x@x.pe', expiraEn: Date.now() + 3600_000, remota: true, token: 't'.repeat(64) };
  const resp = (status: number, cuerpo: unknown) => ({ ok: status < 400, status, json: async () => cuerpo });

  beforeEach(() => usarServidorDeCuentas('', '', 'https://n8n.test/panel'));
  afterEach(() => vi.unstubAllGlobals());

  it('trae convocatorias y postulaciones de Notion con el token, y calcula los conteos', async () => {
    const f = vi.fn().mockResolvedValue(resp(200, { status: 'ok', convocatorias: [conv], postulaciones: [post] }));
    vi.stubGlobal('fetch', f);
    const cs = await listarConvocatorias(sesion);
    expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ accion: 'datos', token: sesion.token });
    expect(cs[0]).toMatchObject({ id: 'CONV-X1', total: 1, revisionManual: 1, pendientesDeRevision: 1 });
    const ps = await listarPostulaciones(sesion, 'CONV-X1');
    expect(ps[0].nota).toBe('');
    expect(f).toHaveBeenCalledTimes(1);
    await expect(listarPostulaciones(sesion, 'CONV-AJENA')).rejects.toThrow('prohibido');
  });

  it('guarda la revisión en el servidor y actualiza lo que ve la empresa', async () => {
    const f = vi
      .fn()
      .mockResolvedValueOnce(resp(200, { status: 'ok', convocatorias: [conv], postulaciones: [post] }))
      .mockResolvedValueOnce(resp(200, { status: 'ok', revision: { resultadoFinal: 'Preseleccionado', nota: 'Buen perfil', revision: 'Modificada', revisadoPor: 'Ana', fechaRevision: '2026-11-12' } }));
    vi.stubGlobal('fetch', f);
    await listarConvocatorias(sesion);
    const p = await guardarRevision(sesion, 'p1', { resultadoFinal: 'Preseleccionado', nota: 'Buen perfil' });
    expect(JSON.parse(f.mock.calls[1][1].body)).toMatchObject({ accion: 'revisar', postulacionId: 'p1', resultadoFinal: 'Preseleccionado', token: sesion.token });
    expect(p).toMatchObject({ resultadoFinal: 'Preseleccionado', revision: 'Modificada', nota: 'Buen perfil' });
    expect((await listarPostulaciones(sesion, 'CONV-X1'))[0].revision).toBe('Modificada');
  });

  it('si el servidor rechaza el token, cierra la sesión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(resp(401, { status: 'error', message: 'sesion-expirada' })));
    await expect(listarConvocatorias(sesion)).rejects.toThrow('sesion-expirada');
    expect(obtenerSesion()).toBeNull();
  });

  it('descarga el CV pidiéndolo al servidor con el token, y traduce los errores', async () => {
    const pdf = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
    const f = vi.fn().mockResolvedValue({ ok: true, status: 200, blob: async () => pdf });
    vi.stubGlobal('fetch', f);
    expect(await obtenerCv(sesion, 'p1')).toBe(pdf);
    expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ accion: 'cv', postulacionId: 'p1', token: sesion.token });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, blob: async () => pdf }));
    await expect(obtenerCv(sesion, 'p1')).rejects.toThrow('sin-cv');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403, blob: async () => pdf }));
    await expect(obtenerCv(sesion, 'p1')).rejects.toThrow('prohibido');
  });

  it('las cuentas de ejemplo no tienen CV que abrir', async () => {
    const demo = { ...sesion, remota: undefined, token: undefined };
    await expect(obtenerCv(demo, 'p1')).rejects.toThrow('sin-cv');
  });
});
