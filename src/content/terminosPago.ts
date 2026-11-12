import type { PolicySection } from './privacidad';

/**
 * Términos y condiciones de la compra (publicación de convocatorias) y privacidad del módulo de pago.
 * BORRADOR académico redactado a partir del documento «Módulo de pago con Mercado Pago» y del módulo de tributación:
 * los plazos y montos marcados como «de ejemplo» deben confirmarse con el equipo y con asesoría legal antes de operar.
 */

export const TERMS_VERSION = 'v2.0';
export const TERMS_UPDATED = '2026-11-11';
export const TERMS_INTRO =
  'Estos términos regulan la compra del servicio de publicación de convocatorias en Alfa Lobo. Al marcar la casilla de aceptación en el resumen del cobro y pagar, la empresa declara haberlos leído y aceptado.';

/** Valores de ejemplo reutilizados en el texto. */
export const PUBLICACION_DIAS = 30;
export const REEMBOLSO_DIAS = 7;

export function termsSections(vigenciaHoras: number, total: string): PolicySection[] {
  return [
    {
      id: 'partes',
      title: 'Partes y objeto',
      lead: 'Quién vende, quién compra y qué se compra.',
      paragraphs: [
        'El vendedor es el grupo Escuadrón Alfa Lobo, del proyecto académico de la Universidad Nacional Santiago Antúnez de Mayolo (UNASAM). El comprador es la empresa que registra una convocatoria y paga por publicarla.',
        'Se compra una publicación única: la convocatoria queda visible en el sitio y recibe postulaciones durante su vigencia. Cada convocatoria requiere su propio pago.',
      ],
    },
    {
      id: 'servicio',
      title: 'Qué incluye el servicio',
      lead: 'Publicación y preselección de postulantes, no contratación.',
      paragraphs: [`La publicación incluye, durante ${PUBLICACION_DIAS} días (valor de ejemplo) desde su activación:`],
      items: [
        'Visibilidad de la convocatoria en la lista pública del sitio.',
        'Recepción de postulaciones con CV y datos de contacto.',
        'Preselección automatizada de postulantes (preseleccionado, revisión manual, no preseleccionado) como apoyo a la decisión.',
        'Un panel con tu cuenta, donde ves las postulaciones a tus convocatorias con su resultado y su CV, y donde puedes revisar y modificar el resultado de cada postulante.',
      ],
      closing: [
        'La preselección es una ayuda: la decisión de contratar es siempre de la empresa. Alfa Lobo no garantiza un número de postulantes ni que la empresa logre cubrir el puesto. Cada convocatoria puede tener un tope de postulaciones, que se informa antes de pagar.',
      ],
    },
    {
      id: 'cuenta',
      title: 'Cuenta de empresa y acceso',
      lead: 'Tus datos se registran una vez y entras con un código por correo.',
      paragraphs: [
        'Para usar el servicio la empresa crea una cuenta con su RUC, razón social, representante, correo de acceso y correo de facturación. Esos datos se registran una sola vez y se reutilizan en cada convocatoria, sin volver a pedirlos.',
        'El acceso se hace con un código de un solo uso que se envía al correo de acceso; no hay contraseña. La empresa es responsable de quién puede leer ese correo y de lo que se haga con su cuenta.',
      ],
      items: [
        'Cada empresa solo ve sus propias convocatorias y las postulaciones a ellas.',
        'Si la empresa cambia sus datos de facturación, los comprobantes ya emitidos conservan los datos con los que se pagó.',
        'Alfa Lobo puede suspender una cuenta ante uso indebido o incumplimiento de estos términos.',
      ],
    },
    {
      id: 'postulantes',
      title: 'Datos de los postulantes: roles y compromisos',
      lead: 'La empresa decide sobre la selección; Alfa Lobo procesa por su encargo.',
      paragraphs: [
        'Los postulantes entregan sus datos para postular a las convocatorias de la empresa. La empresa decide sobre su proceso de selección y, por eso, es responsable del tratamiento de esos datos para ese fin. Alfa Lobo los procesa por encargo de la empresa para operar la plataforma, preseleccionar y almacenar el CV.',
        'Al aceptar estos términos, la empresa encarga a Alfa Lobo ese tratamiento y se compromete a:',
      ],
      items: [
        'Usar los datos solo para el proceso de selección de la convocatoria a la que el postulante se presentó.',
        'No cederlos, venderlos ni usarlos para publicidad u otros procesos.',
        'No conservar copias de los CV y datos fuera de la plataforma más allá de lo necesario, y eliminarlas cuando venza el plazo de conservación indicado en la política de privacidad.',
        'Atender, o trasladar a Alfa Lobo, las solicitudes de derechos ARCO de postulantes que reciba.',
        'Guardar confidencialidad y avisar sin demora a Alfa Lobo de cualquier incidente de seguridad que afecte estos datos.',
        'No decidir solo con el resultado de la IA: la preselección es un apoyo y la decisión final es de la empresa.',
      ],
      closing: [
        'Si la empresa incumple estos compromisos, Alfa Lobo puede retirarle el acceso a las postulaciones y retirar sus convocatorias.',
      ],
    },
    {
      id: 'precio',
      title: 'Precio e impuestos',
      lead: 'Cuánto se paga, en qué moneda y con qué impuestos.',
      paragraphs: [
        `El precio se muestra en soles (PEN) antes de pagar y, con el IGV del 18 %, el total es ${total}. El monto exacto es el que aparece en el resumen del cobro y en la página de Mercado Pago.`,
        'El pago es único por convocatoria; no hay suscripciones ni cargos automáticos posteriores.',
      ],
    },
    {
      id: 'pago',
      title: 'Medios de pago y procesamiento',
      lead: 'El pago se hace en Mercado Pago, no en nuestro sitio.',
      paragraphs: [
        'El cobro lo procesa Mercado Pago mediante Checkout Pro. La empresa puede pagar con tarjeta de crédito o débito, Yape o PagoEfectivo, según lo que Mercado Pago habilite.',
        'Los datos de la tarjeta se ingresan y protegen en Mercado Pago (estándar PCI DSS). Alfa Lobo no recibe ni guarda esos datos. El uso de Mercado Pago está sujeto también a sus propios términos y a su política de privacidad.',
      ],
    },
    {
      id: 'enlace',
      title: 'Enlace de pago y vigencia',
      lead: 'El enlace caduca; si vence, se pide uno nuevo.',
      paragraphs: [
        `Al registrar la convocatoria se genera un enlace de pago, válido por ${vigenciaHoras} horas, que también se envía al correo de facturación. Si vence sin pago, la convocatoria pasa a «Expirado», no se publica y la empresa debe solicitar un nuevo enlace.`,
      ],
    },
    {
      id: 'activacion',
      title: 'Activación de la convocatoria',
      lead: 'Se publica solo cuando el pago está aprobado.',
      paragraphs: [
        'La convocatoria se activa únicamente cuando Mercado Pago confirma el pago como aprobado. Para evitar fraudes, Alfa Lobo verifica la autenticidad de cada notificación y consulta el estado directamente en Mercado Pago antes de activar.',
      ],
      items: [
        'Pago aprobado: la convocatoria se activa y se envía un correo de confirmación.',
        'Pago pendiente o en revisión (por ejemplo, PagoEfectivo): la convocatoria sigue en «Pendiente» hasta que se confirme.',
        'Pago rechazado: no se publica y no se cobra; se puede generar un nuevo enlace.',
      ],
    },
    {
      id: 'comprobante',
      title: 'Comprobante de pago',
      lead: 'Factura o boleta electrónica, emitida por un tercero contable.',
      paragraphs: [
        'Tras un pago aprobado se emite un comprobante electrónico: factura si la empresa tiene RUC y boleta solo si no lo tiene. Lo emite y presenta ante SUNAT un outsourcing contable contratado por Alfa Lobo, y se envía al correo de facturación en PDF y XML.',
        'La empresa es responsable de que su RUC, razón social y correo de facturación sean correctos. Si hay un error o el comprobante es observado o anulado, se corrige mediante reemisión o nota de crédito.',
        'Para emitir el comprobante, la empresa autoriza al outsourcing mediante un usuario secundario de Clave SOL. Nunca debe compartir su clave principal.',
      ],
    },
    {
      id: 'reembolsos',
      title: 'Reembolsos y contracargos',
      lead: 'Cuándo se devuelve el dinero y qué pasa con un contracargo.',
      paragraphs: [
        `Se reembolsa el pago si la convocatoria no llegó a publicarse por una falla del servicio, o si se cobró dos veces, siempre que se solicite dentro de ${REEMBOLSO_DIAS} días (plazo de ejemplo). Una vez publicada y en uso, no se reembolsa salvo falla atribuible a Alfa Lobo.`,
        'Los reembolsos se hacen por el mismo medio de pago, a través de Mercado Pago, y los tiempos de acreditación dependen de la entidad emisora.',
        'Si el pago es reembolsado o la empresa inicia un contracargo ante su banco, la convocatoria se retira del sitio y el administrador revisa el caso manualmente. En un contracargo, Alfa Lobo puede presentar a Mercado Pago la documentación que respalde la compra.',
      ],
    },
    {
      id: 'obligaciones',
      title: 'Obligaciones de la empresa',
      lead: 'Qué se espera del contenido que publica.',
      paragraphs: ['La empresa se compromete a:'],
      items: [
        'Publicar ofertas reales, veraces y lícitas, sin discriminación por motivos prohibidos por la ley.',
        'No cobrar ningún monto a los postulantes por participar en el proceso.',
        'Tratar los datos de los postulantes conforme a la Ley N.° 29733 y a la sección «Datos de los postulantes: roles y compromisos».',
      ],
      closing: ['Alfa Lobo puede retirar una convocatoria que incumpla estas obligaciones, comunicándolo a la empresa.'],
    },
    {
      id: 'responsabilidad',
      title: 'Límites de responsabilidad',
      lead: 'Lo que Alfa Lobo no controla.',
      paragraphs: [
        'Alfa Lobo no controla la disponibilidad de Mercado Pago, de los bancos ni de SUNAT, y no responde por demoras o fallas ajenas a su control. Su responsabilidad se limita, como máximo, al monto pagado por la convocatoria afectada.',
      ],
    },
    {
      id: 'datos',
      title: 'Datos personales',
      lead: 'Cómo se tratan los datos del pago y la facturación.',
      paragraphs: [
        'El tratamiento de datos de la empresa y de su persona de contacto en el módulo de pago se explica en la política de privacidad, en las secciones sobre pagos. El tratamiento de los datos de los postulantes se explica en esa misma política y en la sección de estos términos sobre roles y compromisos.',
      ],
    },
    {
      id: 'reclamos',
      title: 'Reclamos, cambios y ley aplicable',
      lead: 'Cómo reclamar y cómo se actualizan estos términos.',
      paragraphs: [
        'Los reclamos se atienden por el correo de contacto del sitio. Alfa Lobo puede actualizar estos términos; cada compra se rige por la versión vigente al momento del pago, que queda registrada.',
        'Estos términos se rigen por las leyes de la República del Perú.',
      ],
    },
  ];
}

/** Secciones sobre el módulo de pago que se agregan a la política de privacidad (ids `pagos-*`). */
export function paymentPrivacySections(vigenciaHoras: number): PolicySection[] {
  return [
    {
      id: 'pagos-datos',
      title: 'Pagos: datos que tratamos',
      lead: 'Qué datos de la empresa y del pago guardamos, y cuáles nunca.',
      paragraphs: [
        'Cuando una empresa publica una convocatoria y paga, tratamos los datos de la empresa y de su persona de contacto. El tratamiento de los datos de postulantes se explica en las secciones anteriores.',
      ],
      table: {
        caption: 'Los datos de tarjeta nunca llegan a Alfa Lobo: los captura Mercado Pago.',
        head: ['Dato', 'Para qué', 'Quién lo ve'],
        rows: [
          ['RUC, razón social y correo de facturación', 'Facturar y enviar el enlace de pago y el comprobante', 'Alfa Lobo, outsourcing contable'],
          ['ID de la convocatoria (external_reference)', 'Vincular el pago con la convocatoria correcta', 'Alfa Lobo, Mercado Pago'],
          ['ID de pago, estado, monto, medio y fecha', 'Activar la convocatoria, conciliar y atender reembolsos', 'Alfa Lobo, Mercado Pago'],
          ['Datos de tarjeta, cuenta Yape o PagoEfectivo', 'Procesar el pago', 'Solo Mercado Pago'],
        ],
      },
    },
    {
      id: 'pagos-mercadopago',
      title: 'Pagos: Mercado Pago',
      lead: 'Quién procesa el pago y qué le compartimos.',
      paragraphs: [
        'Mercado Pago procesa el pago en su propia página y trata los datos de pago como responsable bajo su política de privacidad. Alfa Lobo le envía únicamente lo necesario para crear el cobro: concepto, monto, ID de la convocatoria, enlaces de retorno y de notificación.',
        'Mercado Pago nos notifica el resultado con el ID del pago. Alfa Lobo recibe de vuelta el estado y el monto, no los datos de la tarjeta.',
      ],
    },
    {
      id: 'pagos-tributario',
      title: 'Pagos: facturación y SUNAT',
      lead: 'Con quién compartimos los datos para emitir comprobantes.',
      paragraphs: [
        'Para emitir el comprobante electrónico entregamos a un outsourcing contable solo los datos mínimos: cliente (RUC y razón social), descripción, monto, moneda, fecha e ID de pago. El outsourcing actúa por cuenta de Alfa Lobo y presenta los comprobantes ante SUNAT.',
        'Si la empresa autoriza el acceso a SUNAT, debe hacerlo con un usuario secundario de Clave SOL. Alfa Lobo nunca solicita ni almacena la clave principal.',
      ],
    },
    {
      id: 'pagos-seguridad',
      title: 'Pagos: seguridad',
      lead: 'Cómo evitamos fraudes y accesos indebidos.',
      paragraphs: ['Aplicamos estas medidas al módulo de pago:'],
      items: [
        'Las claves de Mercado Pago solo existen en el servidor (n8n); nunca se incluyen en la página web.',
        'Cada notificación de Mercado Pago se valida con su firma (x-signature) y se descartan las inválidas y las repetidas.',
        'El estado del pago se consulta directamente en la API de Mercado Pago; no se confía en el contenido de la notificación.',
        `Los enlaces de pago vencen a las ${vigenciaHoras} horas y las comunicaciones usan conexión cifrada (HTTPS).`,
      ],
    },
    {
      id: 'pagos-conservacion',
      title: 'Pagos: conservación y derechos',
      lead: 'Cuánto tiempo guardamos los datos del pago y qué puedes pedir.',
      paragraphs: [
        'Conservamos los registros de pago y los comprobantes durante el plazo que exige la normativa tributaria y contable. Mientras esa obligación legal esté vigente, no podemos eliminarlos aunque se solicite; sí podemos limitar su uso a ese fin.',
        'Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición sobre los datos de contacto y facturación mediante la sección de derechos ARCO. Para corregir un comprobante emitido se usa reemisión o nota de crédito.',
      ],
    },
  ];
}
