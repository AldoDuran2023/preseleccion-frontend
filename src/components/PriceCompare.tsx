import { PRECIO_BASE, calcularImporte, soles } from '../lib/pago';
import { PUBLICACION_DIAS } from '../content/terminosPago';

interface Row {
  plataforma: string;
  precio: string;
  vigencia: string;
  nota: string;
  propio?: boolean;
}

const ROWS: Row[] = [
  { plataforma: 'Alfa Lobo', precio: `${soles(PRECIO_BASE)} + IGV`, vigencia: `${PUBLICACION_DIAS} días`, nota: 'Incluye preselección automatizada de CVs', propio: true },
  { plataforma: 'Computrabajo (planes de pago)', precio: 'desde S/ 77 + IGV', vigencia: '60 días', nota: 'Sitio oficial de empresas' },
  { plataforma: 'Computrabajo (estándar / premium)', precio: 'S/ 126 / S/ 200', vigencia: '—', nota: 'Guía de terceros, probablemente desactualizada' },
  { plataforma: 'Bumeran (aviso básico)', precio: 'S/ 399 + IGV', vigencia: '30 días', nota: 'Guía de terceros; verificar en el sitio' },
  { plataforma: 'Bumeran / Computrabajo (gratis)', precio: 'S/ 0', vigencia: '30 días', nota: 'Con límites de avisos y menor visibilidad' },
  { plataforma: 'LinkedIn / Indeed', precio: 'Pago por clic', vigencia: 'Según presupuesto', nota: 'Sin tarifa pública para Perú' },
];

export function PriceCompare() {
  const total = calcularImporte().total;
  return (
    <details className="group mt-5 rounded-card border border-line bg-card shadow-card">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-sm font-semibold text-title [&::-webkit-details-marker]:hidden">
        <span>¿Por qué {soles(total)}? Comparativa con el mercado</span>
        <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none">▾</span>
      </summary>
      <div className="border-t border-line px-5 py-4 text-sm text-ink">
        <div className="overflow-x-auto rounded-input border border-line">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <caption className="sr-only">Comparativa de precios de publicación de empleos en Perú</caption>
            <thead className="bg-badge text-badge-ink">
              <tr>
                {['Plataforma', 'Precio por aviso', 'Vigencia', 'Nota'].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.plataforma} className={`border-t border-line align-top ${r.propio ? 'bg-notice font-semibold' : ''}`}>
                  <th scope="row" className="px-3 py-2 font-semibold text-title">{r.plataforma}</th>
                  <td className="px-3 py-2">{r.precio}</td>
                  <td className="px-3 py-2">{r.vigencia}</td>
                  <td className="px-3 py-2 font-normal text-muted">{r.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-3 grid gap-1 text-muted">
          <li>• Queda por debajo del primer plan de pago de Computrabajo y muy por debajo de Bumeran.</li>
          <li>• El precio se justifica por la preselección automatizada; sin ella, existen opciones gratuitas.</li>
          <li>• Cifras referenciales de fuentes públicas (algunas de terceros): confirmar antes de operar.</li>
        </ul>
      </div>
    </details>
  );
}
