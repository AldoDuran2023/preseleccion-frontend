import type { ReactNode } from 'react';
import { Icon } from './Icons';

interface Props {
  /** Nombre del icono (ver Icons.tsx). */
  icon: string;
  title: string;
  titleId: string;
  /** Texto de apoyo corto bajo el título. */
  children?: ReactNode;
  /** Etiquetas pequeñas (versión, fecha…). */
  chips?: string[];
  backHref?: string;
  backLabel?: string;
}

/** Encabezado común de las vistas internas: volver, icono, título y una línea de apoyo. */
export function PageHeader({ icon, title, titleId, children, chips, backHref = '#top', backLabel = 'Volver al inicio' }: Props) {
  return (
    <>
      <a href={backHref} className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-medium text-onbg no-underline transition-colors duration-200 hover:border-focus hover:text-primary-2">
        <Icon name="arrowLeft" size={16} />
        {backLabel}
      </a>
      <header className="animate-rise">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="grid size-11 flex-none place-items-center rounded-input bg-badge text-primary-2 sm:size-12">
            <Icon name={icon} size={24} />
          </span>
          <h1 id={titleId} className="text-[clamp(1.6rem,3.4vw,2.1rem)] leading-tight text-balance text-onbg">
            {title}
          </h1>
        </div>
        {children && <p className="mt-2.5 max-w-2xl text-[0.98rem] text-onbg-muted">{children}</p>}
        {chips && chips.length > 0 && (
          <p className="mono mt-3 flex flex-wrap gap-2 text-xs text-onbg">
            {chips.map((c) => (
              <span key={c} className="rounded-full border border-line bg-card px-3 py-1">
                {c}
              </span>
            ))}
          </p>
        )}
      </header>
    </>
  );
}
