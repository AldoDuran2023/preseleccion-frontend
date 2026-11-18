import { useCallback, useEffect, useMemo, useState } from 'react';
import { listarPagos } from '../lib/panelApi';
import { soles } from '../lib/pago';
import { enlaceSeguro, numeroComprobante } from '../lib/pagos';
import type { EstadoPagoMp, PagoEmpresa, SesionEmpresa } from '../types/panel';
import { ComprobanteModal } from './ComprobanteModal';
import { Icon } from './Icons';
import { fecha } from './PostulanteCard';

const BADGE = 'rounded-full px-2.5 py-0.5 text-xs font-semibold';
const CLASE: Record<EstadoPagoMp, string> = {
  Aprobado: 'bg-ok text-ok-ink',
  Pendiente: 'border border-notice-line/40 bg-notice text-ink',
  Rechazado: 'border border-danger/40 bg-card text-danger',
  Reembolsado: 'bg-badge text-badge-ink',
  Contracargo: 'border border-danger/40 bg-card text-danger',
};

interface Props {
  sesion: SesionEmpresa;
  onSalir: (mensaje?: string) => void;
}

export function PagosSection({ sesion, onSalir }: Props) {
  const [pagos, setPagos] = useState<PagoEmpresa[] | null>(null);
  const [error, setError] = useState('');
  const [abierto, setAbierto] = useState<PagoEmpresa | null>(null);

  const cargar = useCallback(async () => {
    setError('');
    try {
      setPagos(await listarPagos(sesion));
    } catch (e) {
      if (e instanceof Error && e.message === 'sesion-expirada') onSalir('Tu sesión venció. Vuelve a entrar.');
      else setError('No pudimos cargar tus pagos.');
    }
  }, [sesion, onSalir]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const pagado = useMemo(() => (pagos ?? []).filter((p) => p.estado === 'Aprobado').reduce((a, p) => a + p.total, 0), [pagos]);

  return (
    <div className="mt-6 animate-rise">
      {error && (
        <p role="alert" className="text-danger">
          {error}{' '}
          <button type="button" className="cursor-pointer font-semibold underline" onClick={() => void cargar()}>
            Reintentar
          </button>
        </p>
      )}
      {!pagos && !error && <p className="text-onbg-muted">Cargando tus pagos…</p>}
      {pagos && pagos.length === 0 && (
        <div className="rounded-card border border-line bg-card p-8 text-center shadow-card">
          <span aria-hidden="true" className="mx-auto mb-3 grid size-12 place-items-center rounded-input bg-badge text-primary-2">
            <Icon name="receipt" size={24} />
          </span>
          <h2 className="text-lg">Aún no tienes pagos</h2>
          <p className="mt-1 text-muted">Aquí verás cada pago de publicación y su comprobante.</p>
        </div>
      )}
      {pagos && pagos.length > 0 && (
        <>
          <dl className="grid gap-3 sm:grid-cols-3">
            {[
              ['Total pagado', soles(pagado), 'IGV incluido'],
              ['Pagos', String(pagos.length), pagos.length === 1 ? 'registrado' : 'registrados'],
              ['Con comprobante', String(pagos.filter((p) => p.comprobante).length), 'emitidos'],
            ].map(([k, v, n]) => (
              <div key={k} className="rounded-card border border-line bg-card px-5 py-4 shadow-card">
                <dt className="text-xs font-medium text-muted">{k}</dt>
                <dd className="mono mt-1 text-2xl font-semibold text-title">{v}</dd>
                <dd className="text-xs text-muted">{n}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 overflow-x-auto rounded-card border border-line bg-card shadow-card">
            <table className="w-full min-w-[760px] border-collapse bg-card text-sm">
              <caption className="sr-only">Pagos de la empresa</caption>
              <thead>
                <tr className="border-b border-line bg-glass text-left">
                  {['Fecha', 'Convocatoria', 'Medio', 'Importe', 'Estado', 'Comprobante'].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted">
                      {h}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-2.5">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {pagos.map((p) => {
                  const pdf = enlaceSeguro(p.comprobante?.pdfUrl);
                  return (
                    <tr key={p.id}>
                      <td className="px-4 py-3 whitespace-nowrap text-ink">{fecha(p.fecha)}</td>
                      <td className="px-4 py-3">
                        <span className="block font-medium text-title">{p.puesto}</span>
                        <span className="mono text-xs text-muted">
                          {p.convocatoriaId} · pago {p.id}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink">{p.medio}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-semibold text-title">{soles(p.total)}</span>
                        <span className="block text-xs text-muted">IGV {soles(p.igv)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`${BADGE} ${CLASE[p.estado]}`}>{p.estado}</span>
                      </td>
                      <td className="px-4 py-3 text-ink">
                        {p.comprobante ? (
                          <>
                            <span className="block">{p.comprobante.tipo} {numeroComprobante(p.comprobante)}</span>
                            <span className="text-xs text-muted">{p.comprobante.estado}</span>
                          </>
                        ) : p.estado === 'Aprobado' ? (
                          <span className="text-xs text-muted">En emisión</span>
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button type="button" className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-input-line bg-card px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-focus hover:text-primary-2" onClick={() => setAbierto(p)}>
                          <Icon name="receipt" size={15} />
                          Ver constancia
                        </button>
                        {pdf && (
                          <a className="ml-3 font-semibold text-primary-2 underline" href={pdf} target="_blank" rel="noopener noreferrer">
                            PDF
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      {abierto && <ComprobanteModal pago={abierto} sesion={sesion} onClose={() => setAbierto(null)} />}
    </div>
  );
}
