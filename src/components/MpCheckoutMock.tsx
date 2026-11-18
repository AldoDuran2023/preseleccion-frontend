import { useState } from 'react';
import { Icon } from './Icons';
import { soles, type Cobro, type Escenario, type MedioPago } from '../lib/pago';

interface Props {
  cobro: Cobro;
  puesto: string;
  escenario: Escenario;
  onPay: (medio: MedioPago) => void;
  onCancel: () => void;
}

const MEDIOS: { id: MedioPago; titulo: string; detalle: string }[] = [
  { id: 'tarjeta', titulo: 'Tarjeta de crédito o débito', detalle: 'Visa, Mastercard, American Express, Diners' },
  { id: 'yape', titulo: 'Yape', detalle: 'Aprobación inmediata con tu código' },
  { id: 'pagoefectivo', titulo: 'PagoEfectivo', detalle: 'Paga en agentes o banca por internet (queda pendiente)' },
];

/**
 * Maqueta de la página de Checkout Pro. Es un sitio de Mercado Pago real en producción: aquí solo se dibuja para
 * validar cómo se vería el salto. Sin marca oficial; al integrar se usan los recursos de marca de Mercado Pago.
 */
export function MpCheckoutMock({ cobro, puesto, escenario, onPay, onCancel }: Props) {
  const [medio, setMedio] = useState<MedioPago>('tarjeta');
  const [paying, setPaying] = useState(false);
  const expired = escenario === 'expired';

  const pay = () => {
    setPaying(true);
    window.setTimeout(() => onPay(medio), 900);
  };

  return (
    <div className="animate-rise overflow-hidden rounded-card border border-line bg-card shadow-card" aria-label="Simulación de la página de Mercado Pago">
      <div className="flex items-center gap-2 border-b border-line bg-skeleton px-3 py-2 text-xs text-muted">
        <Icon name="lock" size={14} />
        <span className="mono truncate">www.mercadopago.com.pe/checkout/v1/redirect?pref_id={cobro.preferenceId}</span>
      </div>

      <div className="bg-[#ffe600] px-5 py-3 text-[#2d3277]">
        <span className="text-lg font-bold tracking-tight">mercado pago</span>
        <span className="ml-2 text-xs font-medium opacity-80">(maqueta · sin marca oficial)</span>
      </div>

      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[1fr_16rem]">
        <div>
          {expired ? (
            <div role="alert" className="aviso border-danger">
              <strong className="text-danger">Este enlace de pago venció.</strong> Solicita uno nuevo desde Alfa Lobo.
            </div>
          ) : (
            <>
              <h2 className="text-lg">¿Cómo quieres pagar?</h2>
              <fieldset className="mt-3 grid gap-2.5">
                <legend className="sr-only">Medio de pago</legend>
                {MEDIOS.map((m) => (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-input border p-4 transition-colors ${
                      medio === m.id ? 'border-focus bg-notice' : 'border-input-line bg-card hover:border-focus'
                    }`}
                  >
                    <input type="radio" name="medio" className="mt-1 size-4 accent-primary-2" checked={medio === m.id} onChange={() => setMedio(m.id)} />
                    <span>
                      <span className="block text-sm font-semibold text-title">{m.titulo}</span>
                      <span className="block text-sm text-muted">{m.detalle}</span>
                    </span>
                  </label>
                ))}
              </fieldset>

              {medio === 'tarjeta' && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2" aria-label="Datos de tarjeta de ejemplo">
                  <input className="field sm:col-span-2" disabled value="4509 9535 6623 3704" aria-label="Número de tarjeta (ejemplo)" readOnly />
                  <input className="field" disabled value="11/30" aria-label="Vencimiento (ejemplo)" readOnly />
                  <input className="field" disabled value="123" aria-label="Código de seguridad (ejemplo)" readOnly />
                  <p className="text-xs text-muted sm:col-span-2">
                    Los datos de tarjeta los captura Mercado Pago (PCI DSS); nuestro sitio nunca los ve ni los guarda.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <aside className="h-fit rounded-card border border-line bg-glass p-5 text-sm">
          <p className="font-semibold text-title">Resumen</p>
          <p className="mt-1 text-muted">Publicación de convocatoria</p>
          <p className="truncate text-muted">{puesto}</p>
          <dl className="mt-3 grid gap-1">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{soles(cobro.importe.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>IGV (18 %)</dt>
              <dd>{soles(cobro.importe.igv)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-1.5 text-base font-bold text-title">
              <dt>Total</dt>
              <dd>{soles(cobro.importe.total)}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn-primary mt-4 min-h-12 w-full" onClick={expired ? onCancel : pay} disabled={paying}>
            {expired ? 'Volver al sitio' : paying ? 'Procesando…' : `Pagar ${soles(cobro.importe.total)}`}
          </button>
          {!expired && (
            <p className="mt-3 text-center text-xs text-muted">
              <Icon name="lock" size={12} className="mr-1 inline align-[-1px]" />Pago seguro procesado por Mercado Pago. Compra sujeta a los{' '}
              <a className="underline" href="#terminos" target="_blank" rel="noopener noreferrer">
                términos<span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
              .
            </p>
          )}
          {!expired && (
            <button type="button" className="mt-2 min-h-11 w-full cursor-pointer text-sm font-medium text-muted underline" onClick={onCancel} disabled={paying}>
              Cancelar y volver
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
