// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { cerrarSesion, guardarRevision, iniciarSesion, listarConvocatorias, listarPostulaciones, obtenerSesion, perfilFacturacion, restablecerDemo, setLatencia } from './panelApi';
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
