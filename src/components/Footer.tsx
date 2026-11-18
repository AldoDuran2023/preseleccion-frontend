import { POLICY_VERSION } from '../lib/env';

const LINK = 'inline-flex min-h-11 items-center rounded-full px-3 font-medium text-onbg-muted no-underline transition-colors duration-200 hover:bg-glass hover:text-onbg';

export function Footer() {
  return (
    <footer className="border-t border-line bg-footer py-10 text-center text-sm text-onbg">
      <div className="page-wrap">
        <p>
          <strong>Escuadrón Alfa Lobo</strong> · Universidad Nacional Santiago Antúnez de Mayolo (UNASAM)
        </p>
        <nav aria-label="Información legal" className="mt-2 flex flex-wrap items-center justify-center gap-x-3">
          <a className={LINK} href="#publicar">
            Publicar convocatoria (empresas)
          </a>
          <a className={LINK} href="#empresa">
            Acceso para empresas
          </a>
          <a className={LINK} href="#terminos">
            Términos de la compra
          </a>
          <a className={LINK} href="#privacidad">
            Política de privacidad
          </a>
          <a className={LINK} href="#derechos">
            Ejercer mis derechos (ARCO)
          </a>
        </nav>
        <p className="mt-1 text-xs text-onbg-muted">Versión de la política: {POLICY_VERSION}</p>
        <p className="mt-1 text-xs text-onbg-muted">© {new Date().getFullYear()} Alfa Lobo – Preselección de postulantes</p>
      </div>
    </footer>
  );
}
