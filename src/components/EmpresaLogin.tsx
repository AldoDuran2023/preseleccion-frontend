import { useState, type FormEvent } from 'react';
import { EMPRESAS_DEMO, iniciarSesion } from '../lib/panelApi';
import type { SesionEmpresa } from '../types/panel';

const LABEL = 'mb-1 block text-sm font-medium text-title';

export function EmpresaLogin({ onLogin, aviso }: { onLogin: (s: SesionEmpresa) => void; aviso?: string }) {
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const entrar = async (c: string) => {
    setError('');
    setCargando(true);
    const r = await iniciarSesion(c);
    setCargando(false);
    if (!r.ok) return setError(r.error);
    onLogin(r.sesion);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void entrar(correo);
  };

  return (
    <section id="empresa" aria-labelledby="acceso-title" className="pt-10 pb-20">
      <div className="page-wrap max-w-xl">
        <a href="#top" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-onbg underline">
          <span aria-hidden="true">←</span> Volver al inicio
        </a>
        <header>
          <p className="mb-2 text-sm font-semibold tracking-wide text-accent uppercase">Para empresas</p>
          <h1 id="acceso-title" className="text-[clamp(1.8rem,4vw,2.4rem)] text-onbg">
            Accede a tu panel
          </h1>
          <p className="mt-2 text-onbg-muted">Revisa tus convocatorias y a los postulantes que recibieron, y publica nuevas sin volver a escribir los datos de tu empresa.</p>
        </header>

        {aviso && (
          <p role="status" className="aviso mt-5">
            {aviso}
          </p>
        )}

        <div role="note" className="aviso mt-5">
          <strong>Acceso de demostración.</strong> Entras con el correo de una empresa registrada, sin código ni contraseña; el acceso con código por correo se implementará después. Entra con una empresa de ejemplo:
          <div className="mt-3 flex flex-wrap gap-2">
            {EMPRESAS_DEMO.map((e) => (
              <button
                key={e.correo}
                type="button"
                disabled={cargando}
                onClick={() => void entrar(e.correo)}
                className="min-h-9 cursor-pointer rounded-full border border-input-line bg-card px-3 text-xs font-semibold text-ink hover:border-focus disabled:cursor-not-allowed disabled:opacity-60"
              >
                {e.razonSocial}
                {e.estado === 'Inactivo' ? ' (suspendida)' : ''}
              </button>
            ))}
          </div>
        </div>

        <form noValidate onSubmit={onSubmit} className="mt-6 rounded-card border border-line bg-card p-5 shadow-card sm:p-7">
          <label htmlFor="acceso-correo" className={LABEL}>
            O escribe el correo de acceso de tu empresa
          </label>
          <input
            id="acceso-correo"
            type="email"
            inputMode="email"
            autoComplete="email"
            className="field"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'acceso-error' : undefined}
            placeholder="rrhh@tuempresa.com"
          />
          {error && (
            <p id="acceso-error" role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary mt-5 w-full sm:w-auto" disabled={cargando}>
            {cargando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </div>
    </section>
  );
}
