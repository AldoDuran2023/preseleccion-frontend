import { ThemeToggle } from './ThemeToggle';

const NAV_LINK =
  'inline-flex min-h-11 items-center rounded-input px-2.5 text-sm font-medium text-onbg-muted no-underline transition duration-150 hover:bg-glass hover:text-onbg sm:px-3.5 sm:text-[0.95rem]';

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-header">
      <div className="page-wrap flex min-h-16 items-center gap-3">
        <a href="#top" aria-label="Alfa Lobo – inicio" className="mr-auto inline-flex min-h-11 items-center gap-2.5 font-semibold text-onbg no-underline">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} width="36" height="36" alt="" />
          <span>
            Alfa Lobo<small className="hidden font-normal text-onbg-muted sm:inline"> · Preselección</small>
          </span>
        </a>
        <nav aria-label="Principal" className="flex gap-1">
          <a href="#convocatorias" className={NAV_LINK}>Convocatorias</a>
          <a href="#como-funciona" className={NAV_LINK}>Cómo funciona</a>
          <a href="#publicar" className={`${NAV_LINK} max-sm:hidden`}>Publicar</a>
          <a href="#empresa" className={`${NAV_LINK} max-sm:hidden`}>Empresas</a>
          <a href="#antes-de-postular" className={`${NAV_LINK} max-sm:hidden`}>Privacidad</a>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
