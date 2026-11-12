import { useState, type FormEvent } from 'react';
import { CLAVE_MIN, EMPRESAS_DEMO, crearCuenta, iniciarSesion } from '../lib/panelApi';
import type { SesionEmpresa } from '../types/panel';

const LABEL = 'mb-1 block text-sm font-medium text-title';
type Modo = 'entrar' | 'crear';

export function EmpresaLogin({ onLogin, aviso }: { onLogin: (s: SesionEmpresa) => void; aviso?: string }) {
  const [modo, setModo] = useState<Modo>('entrar');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mostrar, setMostrar] = useState(false);

  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [reg, setReg] = useState({ razonSocial: '', ruc: '', representante: '', telefono: '', correo: '', clave: '' });
  const setR = (k: keyof typeof reg) => (e: { target: { value: string } }) => setReg((r) => ({ ...r, [k]: e.target.value }));

  const resolver = async (p: ReturnType<typeof iniciarSesion>) => {
    setError('');
    setCargando(true);
    const r = await p;
    setCargando(false);
    if (!r.ok) return setError(r.error);
    onLogin(r.sesion);
  };

  const onEntrar = (e: FormEvent) => {
    e.preventDefault();
    void resolver(iniciarSesion(correo, clave));
  };
  const onCrear = (e: FormEvent) => {
    e.preventDefault();
    void resolver(crearCuenta(reg));
  };
  const cambiar = (m: Modo) => {
    setModo(m);
    setError('');
  };

  const tab = (m: Modo, texto: string) => (
    <button
      type="button"
      role="tab"
      id={`tab-${m}`}
      aria-selected={modo === m}
      aria-controls="acceso-panel"
      onClick={() => cambiar(m)}
      className={`min-h-11 flex-1 cursor-pointer border-b-2 px-3 text-sm font-semibold ${modo === m ? 'border-accent text-title' : 'border-transparent text-muted hover:text-title'}`}
    >
      {texto}
    </button>
  );

  const errorP = error && (
    <p id="acceso-error" role="alert" className="mt-3 text-sm text-danger">
      {error}
    </p>
  );
  const claveInput = (id: string, valor: string, onChange: (e: { target: { value: string } }) => void, auto: string) => (
    <div className="flex gap-2">
      <input
        id={id}
        type={mostrar ? 'text' : 'password'}
        autoComplete={auto}
        className="field"
        value={valor}
        onChange={onChange}
        aria-describedby={error ? 'acceso-error' : undefined}
      />
      <button type="button" className="btn btn-ghost flex-none" aria-pressed={mostrar} onClick={() => setMostrar((v) => !v)}>
        {mostrar ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  );

  return (
    <section id="empresa" aria-labelledby="acceso-title" className="pt-10 pb-20">
      <div className="page-wrap max-w-xl">
        <a href="#top" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-onbg underline">
          <span aria-hidden="true">←</span> Volver al inicio
        </a>
        <header>
          <p className="mb-2 text-sm font-semibold tracking-wide text-accent uppercase">Para empresas</p>
          <h1 id="acceso-title" className="text-[clamp(1.8rem,4vw,2.4rem)] text-onbg">
            {modo === 'entrar' ? 'Accede a tu panel' : 'Crea la cuenta de tu empresa'}
          </h1>
          <p className="mt-2 text-onbg-muted">
            {modo === 'entrar'
              ? 'Revisa tus convocatorias y a los postulantes que recibieron, y publica nuevas sin volver a escribir los datos de tu empresa.'
              : 'Registra tu empresa una sola vez. Después publicas convocatorias y revisas a tus postulantes desde tu panel.'}
          </p>
        </header>

        {aviso && (
          <p role="status" className="aviso mt-5">
            {aviso}
          </p>
        )}

        <div className="mt-6 rounded-card border border-line bg-card shadow-card">
          <div role="tablist" aria-label="Acceso de empresas" className="flex border-b border-line">
            {tab('entrar', 'Ya tengo cuenta')}
            {tab('crear', 'Crear cuenta')}
          </div>

          <div id="acceso-panel" role="tabpanel" aria-labelledby={`tab-${modo}`} className="p-5 sm:p-7">
            {modo === 'entrar' ? (
              <form noValidate onSubmit={onEntrar}>
                <label htmlFor="acceso-correo" className={LABEL}>
                  Correo de acceso de tu empresa
                </label>
                <input
                  id="acceso-correo"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className="field"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  aria-describedby={error ? 'acceso-error' : undefined}
                  placeholder="rrhh@tuempresa.com"
                />
                <label htmlFor="acceso-clave" className={`${LABEL} mt-4`}>
                  Contraseña
                </label>
                {claveInput('acceso-clave', clave, (e) => setClave(e.target.value), 'current-password')}
                {errorP}
                <button type="submit" className="btn btn-primary mt-5 w-full sm:w-auto" disabled={cargando}>
                  {cargando ? 'Entrando…' : 'Entrar'}
                </button>
                <p className="mt-4 text-sm text-muted">
                  ¿Aún no tienes cuenta?{' '}
                  <button type="button" className="cursor-pointer font-semibold text-accent underline" onClick={() => cambiar('crear')}>
                    Créala aquí
                  </button>
                </p>
              </form>
            ) : (
              <form noValidate onSubmit={onCrear} className="grid gap-4">
                <div>
                  <label htmlFor="reg-razon" className={LABEL}>
                    Razón social
                  </label>
                  <input id="reg-razon" autoComplete="organization" className="field" value={reg.razonSocial} onChange={setR('razonSocial')} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-ruc" className={LABEL}>
                      RUC
                    </label>
                    <input id="reg-ruc" inputMode="numeric" maxLength={11} className="field" value={reg.ruc} onChange={setR('ruc')} />
                  </div>
                  <div>
                    <label htmlFor="reg-tel" className={LABEL}>
                      Teléfono <span className="font-normal text-muted">(opcional)</span>
                    </label>
                    <input id="reg-tel" type="tel" inputMode="tel" autoComplete="tel" className="field" value={reg.telefono} onChange={setR('telefono')} />
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-rep" className={LABEL}>
                    Persona responsable
                  </label>
                  <input id="reg-rep" autoComplete="name" className="field" value={reg.representante} onChange={setR('representante')} />
                </div>
                <div>
                  <label htmlFor="reg-correo" className={LABEL}>
                    Correo de la empresa
                  </label>
                  <input id="reg-correo" type="email" inputMode="email" autoComplete="email" className="field" value={reg.correo} onChange={setR('correo')} />
                  <p className="mt-1 text-xs text-muted">También será tu correo de facturación.</p>
                </div>
                <div>
                  <label htmlFor="reg-clave" className={LABEL}>
                    Contraseña
                  </label>
                  {claveInput('reg-clave', reg.clave, setR('clave'), 'new-password')}
                  <p className="mt-1 text-xs text-muted">Mínimo {CLAVE_MIN} caracteres.</p>
                </div>
                {errorP}
                <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={cargando}>
                  {cargando ? 'Creando cuenta…' : 'Crear cuenta y entrar'}
                </button>
              </form>
            )}
          </div>
        </div>

        <div role="note" className="aviso mt-5">
          <strong>Versión de demostración.</strong> Las cuentas se guardan solo en este navegador; la verificación del correo y el almacenamiento seguro llegarán con la versión final. Para explorar, entra sin contraseña con una empresa de ejemplo:
          <div className="mt-3 flex flex-wrap gap-2">
            {EMPRESAS_DEMO.map((e) => (
              <button
                key={e.correo}
                type="button"
                disabled={cargando}
                onClick={() => void resolver(iniciarSesion(e.correo))}
                className="min-h-9 cursor-pointer rounded-full border border-input-line bg-card px-3 text-xs font-semibold text-ink hover:border-focus disabled:cursor-not-allowed disabled:opacity-60"
              >
                {e.razonSocial}
                {e.estado === 'Inactivo' ? ' (suspendida)' : ''}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
