/** Textos legales del sitio. Se editan aquí sin tocar los componentes. */

export interface PolicySection {
  id: string;
  title: string;
  /** Frase corta en lenguaje simple; se ve aunque la sección esté contraída. */
  lead: string;
  paragraphs: string[];
  items?: string[];
  /** Párrafos que van después de la lista. */
  closing?: string[];
  table?: { head: string[]; rows: string[][]; caption: string };
}

export const LAW_LINE = 'Tus datos se tratan según la Ley N.° 29733';
export const ACADEMIC_NOTICE = 'Proyecto académico: se usan datos de prueba de personas ficticias';
export const CONSENT_NOTE =
  'El consentimiento legal se otorga en el formulario de postulación, marcando la casilla de consentimiento. Este sitio solo te informa.';

/** Fecha de la última actualización de los textos (AAAA-MM-DD). */
export const LAST_UPDATED = '2026-10-27';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${y}`;
}

export function monthsLabel(months: string): string {
  return months === '1' ? '1 mes' : `${months} meses`;
}

export const POLICY_INTRO =
  'Esta política explica, en palabras sencillas, cómo tratamos tus datos personales al postular. Se basa en la Ley N.° 29733, Ley de Protección de Datos Personales, y en su reglamento, aprobado por el D.S. N.° 016-2024-JUS.';

export function policySections(retentionMonths: string): PolicySection[] {
  return [
    {
      id: 'titular',
      title: 'Titular del banco de datos y contacto',
      lead: 'Quién es responsable de tus datos y cómo contactarlo.',
      paragraphs: [
        'El titular del banco de datos es el grupo Escuadrón Alfa Lobo, del proyecto académico de la Universidad Nacional Santiago Antúnez de Mayolo (UNASAM).',
      ],
    },
    {
      id: 'datos',
      title: 'Datos que se recogen',
      lead: 'Solo pedimos lo necesario para evaluar tu postulación.',
      paragraphs: ['En el formulario de postulación te pedimos estos datos:'],
      table: {
        head: ['Dato', 'Para qué lo usamos'],
        rows: [
          ['DNI', 'Identificarte en el proceso de evaluación.'],
          ['Nombres', 'Identificarte y dirigirnos a ti.'],
          ['Correo electrónico', 'Comunicarte los resultados y los siguientes pasos.'],
          ['Teléfono', 'Contactarte si es necesario.'],
          ['CV', 'Evaluar tu perfil frente a los requisitos del puesto. Puede contener datos adicionales, como tu dirección, tu formación o tu experiencia.'],
        ],
        caption: `Todos estos datos se conservan durante ${monthsLabel(retentionMonths)}.`,
      },
    },
    {
      id: 'finalidad',
      title: 'Finalidad',
      lead: 'Tus datos sirven para una sola cosa: evaluar tu postulación.',
      paragraphs: [
        'Usamos tus datos únicamente para evaluar tu postulación a la convocatoria que elegiste (preselección de personal).',
        'No los usamos para otros fines ni para entrenar modelos de inteligencia artificial.',
      ],
    },
    {
      id: 'legitimacion',
      title: 'Base de legitimación',
      lead: 'Tratamos tus datos porque tú nos lo permites en el formulario.',
      paragraphs: [
        'Tratamos tus datos con tu consentimiento informado, expreso e inequívoco, que das en el formulario de postulación marcando la casilla de consentimiento. Este sitio web solo te informa; no recoge el consentimiento.',
      ],
    },
    {
      id: 'ia',
      title: 'Uso de inteligencia artificial',
      lead: 'La IA solo ayuda a preseleccionar; una persona decide.',
      paragraphs: [
        'Una herramienta de inteligencia artificial (IA) hace solo una preselección y clasifica cada postulación en uno de tres niveles:',
      ],
      items: ['Preseleccionado.', 'Revisión manual.', 'No preseleccionado.'],
      closing: [
        'La decisión final la toma el equipo de Recursos Humanos (RR. HH.), no la IA.',
        'Tienes derecho a no ser sometido únicamente a decisiones automatizadas. Si quieres que una persona revise tu caso, puedes pedirlo con una solicitud de derechos ARCO.',
      ],
    },
    {
      id: 'encargados',
      title: 'Encargados y transferencia internacional',
      lead: 'Algunos proveedores están fuera del Perú.',
      paragraphs: [
        'Para procesar tu postulación usamos proveedores externos, cuyos servidores están en el extranjero. Por eso, tus datos pueden enviarse fuera del Perú:',
      ],
      items: [
        'Notion: registro de convocatorias y postulaciones.',
        'Google (Drive): almacenamiento del CV.',
        'OpenAI: análisis de la preselección con IA.',
        'n8n Cloud: orquesta el flujo entre estos servicios.',
      ],
    },
    {
      id: 'seguridad',
      title: 'Medidas de seguridad',
      lead: 'Acceso limitado y datos sensibles ocultos para la IA.',
      paragraphs: ['Para proteger tus datos aplicamos estas medidas:'],
      items: [
        'El acceso está restringido al equipo de RR. HH.',
        'Antes de enviar el texto de tu CV a la IA, se anonimizan el DNI, el correo y el teléfono.',
      ],
    },
    {
      id: 'conservacion',
      title: 'Plazo de conservación',
      lead: 'Guardamos tus datos por un tiempo limitado y luego los eliminamos.',
      paragraphs: [
        `Conservamos tus datos durante ${monthsLabel(retentionMonths)}. Pasado ese plazo, eliminamos tu CV y tus datos personales.`,
      ],
    },
    {
      id: 'arco',
      title: 'Tus derechos ARCO',
      lead: 'Puedes ver, corregir, eliminar u oponerte al uso de tus datos.',
      paragraphs: [
        'Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición (ARCO) en cualquier momento. Presenta tu solicitud con el formulario o escribiendo al correo de contacto. Más detalles en la sección «Derechos ARCO».',
      ],
    },
    {
      id: 'incidentes',
      title: 'Incidentes de seguridad',
      lead: 'Si algo sale mal, te lo informaremos según la ley.',
      paragraphs: ['Si ocurre un incidente de seguridad que afecte tus datos, lo notificaremos según lo que establece la normativa.'],
    },
    {
      id: 'cookies',
      title: 'Cookies y almacenamiento local',
      lead: 'Sin cookies ni rastreo.',
      paragraphs: [
        'Este sitio no usa cookies ni herramientas de rastreo. Solo guarda en tu navegador tu preferencia de tema (claro u oscuro), con la clave «alfalobo-theme».',
      ],
    },
  ];
}

/** Resumen corto para el aviso «Antes de postular». */
export function noticeItems(retentionMonths: string): string[] {
  return [
    'Datos que se piden: DNI, nombres, correo, teléfono y tu CV.',
    'Finalidad: evaluar tu postulación a la convocatoria elegida.',
    'Una IA hace solo la preselección; la decisión final la toma una persona de RR. HH.',
    'Tus datos se envían a proveedores con servidores en el extranjero (Notion, Google y OpenAI).',
    `Se conservan durante ${monthsLabel(retentionMonths)} y luego se eliminan.`,
  ];
}

export function noticeCards(retentionMonths: string): { icon: string; title: string; text: string }[] {
  return [
    { icon: 'list', title: 'Datos que se piden', text: 'DNI, nombres, correo, teléfono y tu CV.' },
    { icon: 'target', title: 'Finalidad', text: 'Evaluar tu postulación a la convocatoria que elijas.' },
    { icon: 'ai', title: 'IA con decisión humana', text: 'La IA solo preselecciona; la decisión final la toma una persona de RR. HH.' },
    { icon: 'globe', title: 'Proveedores en el extranjero', text: 'Notion, Google y OpenAI tienen servidores fuera del Perú.' },
    { icon: 'clock', title: 'Conservación', text: `${monthsLabel(retentionMonths)}; luego se eliminan tu CV y tus datos.` },
    { icon: 'shield', title: 'Tus derechos', text: 'Puedes acceder, rectificar, cancelar u oponerte (ARCO) cuando quieras.' },
  ];
}

export const NOTICE_SUBTITLE = 'Lo esencial antes de enviar tu postulación. El detalle está en la política.';

export const NOTICE_STEPS = [
  'Elige el puesto y pulsa «Postular».',
  'Lee el resumen que te mostramos y continúa.',
  'Da tu consentimiento en el formulario.',
];

export const NOTICE_TITLE = 'Antes de postular: tus datos personales';

export const MODAL_TITLE = 'Antes de continuar: tus datos personales';
export const MODAL_INTRO = 'Resumen de cómo trataremos tus datos si postulas:';

export const ARCO_INTRO =
  'Como titular de tus datos personales, puedes pedirnos lo siguiente en cualquier momento. La atención de tu solicitud se hace dentro del plazo que fija la normativa vigente.';

export const ARCO_RIGHTS: { title: string; text: string; example: string }[] = [
  { title: 'Acceso', text: 'Saber qué datos tuyos tenemos, para qué los usamos y a quién se los hemos enviado.', example: '«Quiero saber qué datos míos tienen y con quién se compartieron.»' },
  { title: 'Rectificación', text: 'Corregir o completar tus datos si están equivocados o incompletos.', example: '«Mi teléfono está mal escrito; quiero corregirlo.»' },
  { title: 'Cancelación', text: 'Pedir que eliminemos tus datos cuando ya no sean necesarios o retires tu consentimiento.', example: '«Ya no quiero participar; eliminen mi CV y mis datos.»' },
  { title: 'Oposición', text: 'Pedir que dejemos de usar tus datos para una finalidad determinada.', example: '«No quiero que mi postulación sea evaluada solo por la IA.»' },
];

export const ARCO_DEADLINE = 'Plazo de atención: según la normativa vigente.';

/** Tarjetas de «Lo esencial» al inicio de la política. */
export function essentials(retentionMonths: string): { icon: string; title: string; text: string }[] {
  return [
    { icon: 'list', title: 'Qué pedimos', text: 'DNI, nombres, correo, teléfono y tu CV.' },
    { icon: 'target', title: 'Para qué', text: 'Solo para evaluar tu postulación. Nunca para entrenar modelos.' },
    { icon: 'ai', title: 'IA y personas', text: 'La IA preselecciona; la decisión final es del equipo de RR. HH.' },
    { icon: 'globe', title: 'Fuera del Perú', text: 'Notion, Google y OpenAI tienen servidores en el extranjero.' },
    { icon: 'clock', title: 'Cuánto tiempo', text: `Se conservan ${monthsLabel(retentionMonths)} y luego se eliminan.` },
    { icon: 'hand', title: 'Tú decides', text: 'Puedes ejercer tus derechos ARCO cuando quieras.' },
  ];
}

export const VERSION_NOTE = 'Primera publicación de la política.';

export const ARCO_STEPS = [
  { title: 'Elige tu derecho', text: 'Decide qué quieres hacer: acceder, rectificar, cancelar u oponerte.' },
  { title: 'Envía tu solicitud', text: 'Usa el formulario o escríbenos por correo.' },
  { title: 'Recibe la respuesta', text: 'Te responderemos dentro del plazo que fija la normativa vigente.' },
];

export const ARCO_INCLUDE = [
  'Tu nombre completo y tu DNI.',
  'El derecho que quieres ejercer.',
  'La convocatoria a la que postulaste.',
  'Un correo o teléfono para responderte.',
];
