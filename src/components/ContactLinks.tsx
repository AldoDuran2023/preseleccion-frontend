import { ARCO_FORM_URL, CONTACT_EMAIL } from '../lib/env';

export function ArcoButton({ className = 'btn btn-primary', label = 'Presentar solicitud' }: { className?: string; label?: string }) {
  if (!ARCO_FORM_URL) {
    return <p className="text-sm text-danger">El formulario de solicitudes aún no está configurado.</p>;
  }
  return (
    <a className={className} href={ARCO_FORM_URL} target="_blank" rel="noopener noreferrer">
      {label}
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}

export function ContactEmail({ subject }: { subject?: string }) {
  if (!CONTACT_EMAIL) return <span>(correo de contacto aún no configurado)</span>;
  const href = `mailto:${CONTACT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
  return (
    <a className="font-semibold text-primary-2 underline" href={href}>
      {CONTACT_EMAIL}
    </a>
  );
}
