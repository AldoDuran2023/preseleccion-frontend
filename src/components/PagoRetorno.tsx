import { useEffect, useState } from 'react';
import type { ResultadoRetorno } from '../hooks/useHashRoute';
import { ESTADO_URL } from '../lib/env';
import { calcularImporte, type Cobro, type Escenario } from '../lib/pago';
import { consultarEstado, leerPendiente } from '../lib/pagoApi';
import { PaymentResult } from './PaymentResult';

const INTERVALO_MS = 3000;
const MAX_CONSULTAS = 15;

/** El estado de pago de Notion se traduce al resultado que ve la empresa; `null` significa «todavía no hay respuesta definitiva». */
export function escenarioDe(estadoPago: string | null): Escenario | null {
  if (estadoPago === 'Activa') return 'approved';
  if (estadoPago === 'Rechazado') return 'rejected';
  if (estadoPago === 'Expirado') return 'expired';
  return null;
}

interface Props {
  resultado: ResultadoRetorno;
  idConvocatoria: string;
  onRestart: () => void;
}

/**
 * Pantalla a la que Mercado Pago devuelve a la empresa. El parámetro de la URL es solo una pista y se puede falsificar:
 * el resultado que se muestra sale de consultar a n8n el estado del pago (que n8n confirmó contra la API de Mercado Pago).
 */
export function PagoRetorno({ resultado, idConvocatoria, onRestart }: Props) {
  const [escenario, setEscenario] = useState<Escenario | null>(resultado === 'failure' ? 'rejected' : null);
  const pendiente = leerPendiente(idConvocatoria);

  useEffect(() => {
    if (resultado === 'failure') return;
    let vivo = true;
    let consultas = 0;
    let timer: ReturnType<typeof setTimeout>;
    const consultar = async () => {
      const e = escenarioDe(await consultarEstado(idConvocatoria, ESTADO_URL));
      if (!vivo) return;
      consultas += 1;
      if (e) return setEscenario(e);
      if (consultas >= MAX_CONSULTAS) return setEscenario('pending');
      timer = setTimeout(() => void consultar(), INTERVALO_MS);
    };
    void consultar();
    return () => {
      vivo = false;
      clearTimeout(timer);
    };
  }, [resultado, idConvocatoria]);

  if (!escenario) {
    return (
      <div role="status" aria-live="polite" className="animate-rise rounded-card border border-line bg-card p-8 text-center shadow-card">
        <span aria-hidden="true" className="mx-auto mb-4 block size-10 animate-spin rounded-full border-4 border-line border-t-primary motion-reduce:animate-none" />
        <h2 className="text-[1.4rem]">Verificando tu pago con Mercado Pago</h2>
        <p className="mx-auto mt-2 max-w-lg text-muted">Esto tarda unos segundos. No cierres esta página.</p>
      </div>
    );
  }

  const cobro: Cobro = { externalReference: idConvocatoria, preferenceId: '', initPoint: '', importe: calcularImporte(), venceEn: new Date() };
  return <PaymentResult real escenario={escenario} cobro={cobro} puesto={pendiente?.puesto ?? idConvocatoria} correo={pendiente?.correo ?? ''} onRetry={onRestart} onRestart={onRestart} />;
}
