import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { EMISOR_DIRECCION, EMISOR_RAZON, EMISOR_RUC } from '../lib/env';
import { Icon } from './Icons';
import { soles } from '../lib/pago';
import { enlaceSeguro, importeEnLetras, numeroComprobante } from '../lib/pagos';
import type { PagoEmpresa, SesionEmpresa } from '../types/panel';

const fechaLarga = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

interface Props {
  pago: PagoEmpresa;
  sesion: SesionEmpresa;
  onClose: () => void;
}

/**
 * Constancia de pago con los datos que SUNAT pide en la representación impresa (emisor, adquirente, descripción, valor de venta,
 * IGV, importe total y en letras). NO es el comprobante tributario: la factura o boleta oficial (con firma digital, hash y CDR)
 * la emite el outsourcing contable; si ya existe, se enlazan su PDF y XML.
 */
export function ComprobanteModal({ pago, sesion, onClose }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onCloseRef.current();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, []);

  const c = pago.comprobante;
  const pdf = enlaceSeguro(c?.pdfUrl);
  const xml = enlaceSeguro(c?.xmlUrl);
  const aprobado = pago.estado === 'Aprobado';

  return createPortal(
    <div className="fixed inset-0 z-50 flex animate-fade items-start justify-center overflow-y-auto bg-black/65 p-4 print:static print:bg-transparent print:p-0" onClick={onClose}>
      <div
        ref={panel}
        id="comprobante-imprimible"
        role="dialog"
        aria-modal="true"
        aria-labelledby="comp-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="my-6 w-full max-w-2xl rounded-card border border-line bg-card p-6 shadow-card focus:outline-none print:my-0 print:max-w-none print:border-0 print:shadow-none"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="font-semibold text-title">{EMISOR_RAZON}</p>
            <p className="text-sm text-muted">RUC {EMISOR_RUC || '—'}</p>
            {EMISOR_DIRECCION && <p className="text-sm text-muted">{EMISOR_DIRECCION}</p>}
          </div>
          <div className="rounded-input border border-line px-4 py-2 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{c ? `${c.tipo} electrónica` : 'Constancia de pago'}</p>
            <p id="comp-title" className="text-lg font-semibold text-title">
              {c ? numeroComprobante(c) : pago.id}
            </p>
          </div>
        </div>

        {pago.demo && <p className="aviso mt-4 print:border print:border-line">Documento de demostración con datos ficticios: no tiene validez tributaria.</p>}
        {!aprobado && <p className="aviso mt-4">Este pago figura como «{pago.estado}»: no genera comprobante a nombre de tu empresa.</p>}

        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <Dato t="Fecha de pago" v={fechaLarga(pago.fecha)} />
          <Dato t="Moneda" v="Soles (PEN)" />
          <Dato t="Cliente" v={sesion.razonSocial} />
          <Dato t="RUC del cliente" v={sesion.ruc} />
          <Dato t="Medio de pago" v={pago.medio} />
          <Dato t="ID de pago (Mercado Pago)" v={pago.id} />
        </dl>

        <table className="mt-5 w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-line bg-page text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-3 py-2">Cant.</th>
              <th className="px-3 py-2">Unid.</th>
              <th className="px-3 py-2">Descripción</th>
              <th className="px-3 py-2 text-right">V. unitario</th>
              <th className="px-3 py-2 text-right">Importe</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line">
              <td className="px-3 py-2">1</td>
              <td className="px-3 py-2">ZZ</td>
              <td className="px-3 py-2">Publicación de convocatoria «{pago.puesto}» ({pago.convocatoriaId})</td>
              <td className="px-3 py-2 text-right">{soles(pago.subtotal)}</td>
              <td className="px-3 py-2 text-right">{soles(pago.subtotal)}</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-3 ml-auto w-full max-w-xs space-y-1 text-sm">
          <Fila t="Op. gravada" v={soles(pago.subtotal)} />
          <Fila t="IGV (18%)" v={soles(pago.igv)} />
          <Fila t="Importe total" v={soles(pago.total)} fuerte />
        </div>
        <p className="mt-3 text-xs text-muted">{importeEnLetras(pago.total)}</p>

        <p className="mt-4 text-xs text-muted">
          {c
            ? 'Representación del comprobante de pago electrónico. El documento oficial es el PDF/XML emitido y presentado ante SUNAT; puede consultarlo en sunat.gob.pe.'
            : aprobado
              ? 'Constancia de pago. El comprobante electrónico (factura) se emite por el outsourcing contable y llegará al correo de facturación en PDF y XML.'
              : 'Constancia informativa.'}
        </p>

        <div className="mt-5 flex flex-wrap gap-2 print:hidden">
          <button type="button" className="btn btn-primary inline-flex items-center gap-2" onClick={() => window.print()}>
            <Icon name="print" size={16} />
            Imprimir / guardar PDF
          </button>
          {pdf && (
            <a className="btn btn-outline" href={pdf} target="_blank" rel="noopener noreferrer">
              Factura PDF
            </a>
          )}
          {xml && (
            <a className="btn btn-outline" href={xml} target="_blank" rel="noopener noreferrer">
              Factura XML
            </a>
          )}
          <button type="button" className="btn btn-ghost ml-auto" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const Dato = ({ t, v }: { t: string; v: string }) => (
  <div>
    <dt className="text-xs text-muted">{t}</dt>
    <dd className="font-medium text-ink">{v}</dd>
  </div>
);
const Fila = ({ t, v, fuerte }: { t: string; v: string; fuerte?: boolean }) => (
  <div className={`flex justify-between ${fuerte ? 'border-t border-line pt-1 font-semibold text-title' : 'text-ink'}`}>
    <span>{t}</span>
    <span>{v}</span>
  </div>
);
