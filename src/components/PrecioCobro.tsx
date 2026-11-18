import { PUBLICACION_DIAS, REEMBOLSO_DIAS } from '../content/terminosPago';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { Icon } from './Icons';
import { IGV, VIGENCIA_HORAS, calcularImporte, soles } from '../lib/pago';

/** Qué compra la empresa con el pago; coincide con la sección «Qué incluye el servicio» de los términos. */
export const INCLUYE = [
  `Convocatoria visible ${PUBLICACION_DIAS} días desde que se activa.`,
  'Recepción de postulaciones con CV y datos de contacto.',
  'Preselección automatizada de cada postulante.',
  'Panel para revisar, anotar y ver el CV de cada postulante.',
  'Factura electrónica (con RUC) por correo, en PDF y XML.',
];

function Detalle() {
  const { subtotal, igv, total } = calcularImporte();
  return (
    <>
      <dl className="grid gap-1.5 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Publicación</dt>
          <dd>{soles(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">IGV ({Math.round(IGV * 100)} %)</dt>
          <dd>{soles(igv)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-line pt-1.5 font-bold text-title">
          <dt>Total a pagar</dt>
          <dd>{soles(total)}</dd>
        </div>
      </dl>
      <p className="mt-1.5 text-xs text-muted">En soles (PEN). Es lo que verás en Mercado Pago; sin cargos adicionales de Alfa Lobo.</p>

      <h3 className="mt-4 text-sm text-title">Qué cubre este pago</h3>
      <ul className="mt-2 grid gap-1.5 text-sm text-ink">
        {INCLUYE.map((t) => (
          <li key={t} className="flex gap-2">
            <Icon name="check" size={16} className="mt-0.5 flex-none text-ok-ink" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        <strong className="font-semibold text-ink">No incluye</strong> garantía de postulantes ni de cubrir el puesto; la decisión de contratar es tuya.
      </p>
      <p className="mt-3 text-xs text-muted">
        Pago único, sin suscripción ni cargos automáticos. Reembolso en {REEMBOLSO_DIAS} días si no se publica por una falla nuestra. Enlace de pago válido {VIGENCIA_HORAS} h.
      </p>
    </>
  );
}

/**
 * Precio y cobertura del pago. En escritorio es una columna fija al costado del formulario;
 * en móvil es una franja con el precio que se despliega, para no empujar el formulario fuera de pantalla.
 */
export function PrecioCobro() {
  const desktop = useMediaQuery('(min-width: 1024px)');
  const { total } = calcularImporte();

  if (desktop) {
    return (
      <aside aria-labelledby="precio-title" className="sticky top-20 animate-rise rounded-card border border-line bg-card p-6 shadow-card">
        <h2 id="precio-title" className="text-sm font-semibold text-muted">
          Precio por convocatoria
        </h2>
        <p className="mono mt-1 text-4xl leading-none font-semibold tracking-tight text-title">{soles(total)}</p>
        <p className="mt-1.5 mb-4 text-sm font-medium text-ink">IGV incluido · pago único</p>
        <Detalle />
      </aside>
    );
  }
  return (
    <details className="group rounded-card border border-line bg-card shadow-card">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-xs font-semibold text-muted">Precio por convocatoria</span>
          <span className="text-xl font-bold text-title">{soles(total)}</span> <span className="text-sm text-ink">IGV incluido · pago único</span>
        </span>
        <span className="flex-none text-sm font-semibold text-primary-2">
          Qué incluye <Icon name="chevronDown" size={16} className="inline-block align-middle transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </span>
      </summary>
      <div className="border-t border-line px-4 py-4">
        <Detalle />
      </div>
    </details>
  );
}
