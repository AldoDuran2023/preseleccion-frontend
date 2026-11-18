import { useEffect, useState } from 'react';
import { useActiveSection } from '../hooks/useActiveSection';
import { Icon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

const LINKS = [
  { id: 'convocatorias', href: '#convocatorias', label: 'Avisos', icon: 'briefcase' },
  { id: 'como-funciona', href: '#como-funciona', label: 'Cómo postular', icon: 'send' },
  { id: 'antes-de-postular', href: '#antes-de-postular', label: 'Privacidad', icon: 'shield' },
];

const LINK = 'inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[0.92rem] font-medium no-underline transition-colors duration-200';

/** Cabecera con la sección activa resaltada, accesos con icono y menú desplegable en celular. */
export function Header() {
  const active = useActiveSection(LINKS.map((l) => l.id));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-header backdrop-blur-md">
      <div className="page-wrap flex min-h-16 items-center gap-2">
        <a href="#top" aria-label="Alfa Lobo – inicio" className="mr-auto inline-flex min-h-11 items-center gap-2.5 rounded-full pr-3 font-semibold text-onbg no-underline">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} width="34" height="34" alt="" />
          <span className="text-[1.05rem] tracking-tight">Alfa Lobo</span>
        </a>

        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a key={l.id} href={l.href} aria-current={active === l.id ? 'location' : undefined} className={`${LINK} ${active === l.id ? 'bg-badge text-badge-ink' : 'text-onbg-muted hover:bg-glass hover:text-onbg'}`}>
              <Icon name={l.icon} size={17} />
              {l.label}
            </a>
          ))}
        </nav>

        <a href="#empresa" className="btn btn-ghost hidden min-h-10 px-4 py-1.5 text-sm md:inline-flex">
          <Icon name="building" size={17} />
          Para empresas
        </a>
        <ThemeToggle />
        <button
          type="button"
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-input-line bg-card text-onbg transition-colors duration-200 hover:border-focus md:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? 'close' : 'menu'} size={20} />
        </button>
      </div>

      {open && (
        <nav id="menu-movil" aria-label="Menú" className="animate-rise border-t border-line bg-card md:hidden">
          <ul className="page-wrap m-0 grid list-none gap-1 py-3">
            {[...LINKS, { id: 'publicar', href: '#publicar', label: 'Publicar convocatoria', icon: 'edit' }, { id: 'empresa', href: '#empresa', label: 'Acceso para empresas', icon: 'building' }].map((l) => (
              <li key={l.id}>
                <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 rounded-input px-3 text-[0.98rem] font-medium text-onbg no-underline hover:bg-glass">
                  <span className="grid size-9 place-items-center rounded-full bg-badge text-badge-ink">
                    <Icon name={l.icon} size={18} />
                  </span>
                  {l.label}
                  <Icon name="arrowRight" size={16} className="ml-auto text-muted" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
