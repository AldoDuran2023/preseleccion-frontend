import { useState } from 'react';
import type { Convocatoria } from '../types/convocatoria';
import { applyHash } from '../hooks/useHashRoute';
import { APPLY_URL } from '../lib/env';
import { Icon } from './Icons';
import { PrivacyModal } from './PrivacyModal';
import { RequirementList } from './RequirementList';

const BADGE = 'rounded-full px-3 py-1 text-xs font-semibold';

export function ApplyButton({ puesto, formUrl, id }: { puesto: string; formUrl: string; id?: string }) {
  const [open, setOpen] = useState(false);
  if (!formUrl && !APPLY_URL) return <p className="text-sm text-danger">El formulario aún no está configurado.</p>;
  return (
    <>
      <button type="button" className="btn btn-primary min-h-12 w-full text-center" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Postular a este puesto
        <Icon name="arrowRight" size={18} />
      </button>
      {open && (
        <PrivacyModal
          puesto={puesto}
          formUrl={formUrl}
          onContinue={APPLY_URL ? () => (window.location.hash = applyHash(puesto, id)) : undefined}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

interface Props {
  convocatoria: Convocatoria;
  formUrl: string;
  /** En escritorio el botón va justo bajo el título; en el panel móvil va fijo al pie. */
  showApply?: boolean;
  headingId?: string;
}

export function OfferDetail({ convocatoria: c, formUrl, showApply = true, headingId }: Props) {
  const activa = c.estado.trim().toLowerCase() === 'activa';
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <span className={`${BADGE} mono bg-badge text-badge-ink`}>{c.idConvocatoria}</span>
          <span className={`${BADGE} ${activa ? 'bg-ok text-ok-ink' : 'bg-badge text-badge-ink'}`}>{c.estado}</span>
        </div>
        <h3 id={headingId} className="text-[1.4rem] lg:text-[1.6rem]">
          {c.puesto}
        </h3>
        {c.empresa && (
          <p className="-mt-1 text-[0.95rem] text-muted">
            Empresa: <strong className="font-semibold text-title">{c.empresa}</strong>
          </p>
        )}
        {showApply && <ApplyButton puesto={c.puesto} id={c.idConvocatoria} formUrl={formUrl} />}
      </header>

      <section>
        <h4 className="mb-2 text-sm font-semibold text-title">Sobre el puesto</h4>
        <p className="text-[0.95rem] leading-relaxed whitespace-pre-line text-muted">{c.descripcion}</p>
      </section>

      <RequirementList title="Requisitos obligatorios" items={c.obligatorios} marker="✓" />
      <RequirementList title="Requisitos deseables" items={c.deseables} marker="★" />
    </div>
  );
}
