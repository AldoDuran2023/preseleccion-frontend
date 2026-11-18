import { traducirEstado, soles, type Cobro, type Escenario, type EstadoPago } from '../lib/pago';
import { Icon } from './Icons';

interface Props {
  escenario: Escenario;
  cobro: Cobro;
  puesto: string;
  correo: string;
  onRetry: () => void;
  onRestart: () => void;
  /** Versión de los términos aceptados y cuándo, para dejar constancia. */
  aceptado?: { version: string; fecha: Date };
  /** Pago real con Mercado Pago (no simulado): no se prometen correos ni comprobantes que todavía no se envían. */
  real?: boolean;
}

const TEXTO_REAL: Partial<Record<Escenario, string>> = {
  approved: 'Ya se publica en el sitio. El comprobante electrónico se emitirá cuando se active el módulo de facturación.',
  pending: 'Tu convocatoria seguirá en «Pendiente» y no se publicará hasta que Mercado Pago confirme el pago. Puedes revisar su estado en tu panel.',
};

const COPY: Record<Escenario, { titulo: string; texto: (c: string) => string; icono: string; tono: 'ok' | 'wait' | 'bad' }> = {
  approved: {
    titulo: 'Pago aprobado: tu convocatoria está activa',
    texto: (c) => `Ya se publica en el sitio. Enviamos la confirmación a ${c}; el comprobante electrónico llegará a ese correo cuando lo emita el outsourcing contable.`,
    icono: 'check',
    tono: 'ok',
  },
  pending: {
    titulo: 'Pago pendiente de confirmación',
    texto: (c) => `Tu convocatoria seguirá en «Pendiente» y no se publicará hasta que Mercado Pago confirme el pago. Te avisaremos a ${c}.`,
    icono: 'clock',
    tono: 'wait',
  },
  rejected: {
    titulo: 'No se pudo procesar el pago',
    texto: () => 'Mercado Pago rechazó el pago; no se te cobró nada. Puedes generar un nuevo enlace e intentarlo con otro medio de pago.',
    icono: 'stop',
    tono: 'bad',
  },
  expired: {
    titulo: 'El enlace de pago venció',
    texto: () => 'El cobro quedó «Expirado». Genera un nuevo enlace de pago para publicar tu convocatoria.',
    icono: 'clock',
    tono: 'bad',
  },
};

const ESTADO_FINAL: Record<Escenario, EstadoPago> = {
  approved: traducirEstado('approved'),
  pending: traducirEstado('pending'),
  rejected: traducirEstado('rejected'),
  expired: 'Expirado',
};

const PILL: Record<'ok' | 'wait' | 'bad', string> = {
  ok: 'bg-ok text-ok-ink',
  wait: 'bg-badge text-badge-ink',
  bad: 'border border-danger text-danger',
};

export function PaymentResult({ escenario, cobro, puesto, correo, onRetry, onRestart, aceptado, real }: Props) {
  const c = COPY[escenario];
  const ok = escenario === 'approved';
  const texto = real && TEXTO_REAL[escenario] ? TEXTO_REAL[escenario] : c.texto(correo);
  const steps: { texto: string; hecho: boolean }[] = [
    { texto: 'Convocatoria registrada como «Pendiente» y cobro generado', hecho: true },
    ...(real ? [] : [{ texto: 'Enlace de pago enviado por correo a la empresa', hecho: true }]),
    { texto: escenario === 'expired' ? 'Enlace vencido sin pago' : 'Pago procesado por Mercado Pago', hecho: escenario !== 'expired' },
    { texto: 'Notificación validada (firma x-signature) y estado consultado en la API', hecho: escenario !== 'expired' },
    { texto: ok ? 'Convocatoria activa y visible en el sitio' : 'Convocatoria sin publicar', hecho: ok },
    { texto: real ? 'Comprobante electrónico (SUNAT): disponible cuando se active la facturación' : 'Comprobante electrónico (SUNAT) emitido por el outsourcing contable', hecho: false },
  ];

  return (
    <div role="status" className="animate-rise rounded-card border border-line bg-card p-6 shadow-card sm:p-8">
      <div className="mx-auto max-w-lg">
        <div className="flex items-center gap-4">
          <span className={`grid size-12 flex-none place-items-center rounded-input ${PILL[c.tono]}`}>
            <Icon name={c.icono} size={26} />
          </span>
          <h2 className="text-[1.3rem] leading-tight text-balance">{c.titulo}</h2>
        </div>
        <p className="mt-3 text-muted">{texto}</p>
      </div>

      <dl className="mx-auto mt-6 grid max-w-lg gap-2.5 rounded-input bg-glass p-4 text-sm">
        {[
          ['Convocatoria', puesto],
          ['Referencia (external_reference)', cobro.externalReference],
          ['Monto', soles(cobro.importe.total)],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-medium text-title">{v}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Estado_pago</dt>
          <dd>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${PILL[c.tono]}`}>{ESTADO_FINAL[escenario]}</span>
          </dd>
        </div>
      </dl>

      {aceptado && (
        <p className="mx-auto mt-3 max-w-lg text-xs text-muted">
          Aceptaste los{' '}
          <a className="underline" href="#terminos" target="_blank" rel="noopener noreferrer">
            Términos y condiciones<span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>{' '}
          ({aceptado.version}) el {aceptado.fecha.toLocaleString('es-PE', { dateStyle: 'long', timeStyle: 'short' })}.
        </p>
      )}

      <ol className="mx-auto mt-6 grid max-w-lg gap-2.5 text-sm" aria-label="Seguimiento del cobro">
        {steps.map((s) => (
          <li key={s.texto} className={`flex items-start gap-3 ${s.hecho ? 'text-ink' : 'text-muted'}`}>
            <span
              aria-hidden="true"
              className={`mt-0.5 grid size-5 flex-none place-items-center rounded-full text-xs font-bold ${s.hecho ? 'bg-ok text-ok-ink' : 'border border-input-line'}`}
            >
              {s.hecho ? <Icon name="check" size={13} /> : ''}
            </span>
            <span>
              {s.texto}
              <span className="sr-only">{s.hecho ? ' (completado)' : ' (no completado)'}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mx-auto mt-7 flex max-w-lg flex-wrap gap-3">
        {ok || escenario === 'pending' ? (
          <a className="btn btn-primary" href={real ? '#empresa' : '#convocatorias'}>
            {real ? 'Ver mi panel' : 'Ver convocatorias'}
            <Icon name="arrowRight" size={18} />
          </a>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Generar nuevo enlace de pago
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={onRestart}>
          Publicar otra convocatoria
        </button>
      </div>
    </div>
  );
}
