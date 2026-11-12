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
  'El consentimiento se otorga en el formulario de postulación, marcando las casillas de consentimiento.';

/** Fecha de la última actualización de los textos (AAAA-MM-DD). */
export const LAST_UPDATED = '2026-11-11';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${y}`;
}

export function monthsLabel(months: string): string {
  return months === '1' ? '1 mes' : `${months} meses`;
}

export const POLICY_INTRO =
  'Esta política explica cómo recogemos, usamos, guardamos, compartimos y eliminamos tus datos personales cuando postulas a una convocatoria publicada en Escuadrón Alfa Lobo por una empresa. Se basa en la Ley N.° 29733, Ley de Protección de Datos Personales, y en su reglamento, aprobado por el D.S. N.° 016-2024-JUS. Al marcar las casillas de consentimiento del formulario, aceptas el tratamiento de tus datos y su entrega a la empresa de la convocatoria, tal como se describe aquí.';

export function policySections(retentionMonths: string): PolicySection[] {
  const retention = monthsLabel(retentionMonths);

  return [
    {
      id: 'titular',
      title: 'Quién trata tus datos y contacto',
      lead: 'La plataforma y la empresa que publica la convocatoria; cómo contactarnos.',
      paragraphs: [
        'La plataforma la opera el grupo Escuadrón Alfa Lobo, del proyecto académico de la Universidad Nacional Santiago Antúnez de Mayolo (UNASAM). Alfa Lobo recibe tu postulación, ejecuta la preselección y guarda tus datos por encargo de la empresa que publicó la convocatoria.',
        'La empresa que publica la convocatoria decide sobre su proceso de selección y recibe tus datos para ese fin. Su nombre aparece en la convocatoria que eliges.',
        'Para consultas sobre esta política o para ejercer tus derechos, puedes escribirnos al correo de contacto o usar el formulario de la sección «Derechos ARCO».',
      ],
    },
    {
      id: 'datos',
      title: 'Datos que recogemos',
      lead: 'Solo pedimos lo necesario para evaluar tu postulación.',
      paragraphs: [
        'En el formulario de postulación recogemos los datos que ingresas y el CV que adjuntas. Tu CV puede contener información adicional que tú decidas incluir, como tu dirección, tu formación o tu experiencia laboral.',
      ],
      table: {
        head: ['Dato', 'Para qué lo usamos'],
        rows: [
          ['DNI', 'Identificarte en el proceso de evaluación y detectar postulaciones duplicadas.'],
          ['Nombres y apellidos', 'Identificarte y dirigirnos a ti.'],
          ['Correo electrónico', 'Comunicarte los resultados y los siguientes pasos.'],
          ['Teléfono', 'Contactarte si es necesario.'],
          ['CV', 'Evaluar tu perfil frente a los requisitos del puesto.'],
          ['Convocatoria elegida', 'Asociar tu postulación con el puesto y sus requisitos.'],
          ['Datos del proceso', 'Registrar la fecha de envío, el estado de tu postulación y el resultado de la preselección.'],
        ],
        caption: `Conservamos estos datos durante ${retention}.`,
      },
      closing: [
        'No te pedimos contraseñas ni datos bancarios.',
      ],
    },
    {
      id: 'procedencia',
      title: 'De dónde obtenemos tus datos',
      lead: 'Los datos los das tú al postular.',
      paragraphs: [
        'Obtenemos tus datos directamente de ti, cuando completas el formulario, eliges una convocatoria y adjuntas tu CV.',
        'Además, el sistema genera datos propios del proceso: la convocatoria elegida, el estado de tu postulación y la clasificación de la preselección. No consultamos otras fuentes para verificar o ampliar tu información.',
      ],
    },
    {
      id: 'finalidad',
      title: 'Finalidad',
      lead: 'Tus datos sirven para una sola cosa: evaluar tu postulación.',
      paragraphs: [
        'Usamos tus datos únicamente para registrar tu postulación, evaluarla frente a los requisitos de la convocatoria que elegiste y entregarla a la empresa que la publicó para su proceso de selección (preselección de personal).',
        'Usamos tu correo y tu teléfono para comunicarnos contigo sobre tu postulación.',
        'No usamos tus datos para publicidad, no los vendemos ni los cedemos a terceros con otros fines, y no los usamos para entrenar modelos de inteligencia artificial.',
        'No reutilizamos tu postulación en otras convocatorias distintas de la que elegiste.',
      ],
    },
    {
      id: 'legitimacion',
      title: 'Consentimiento',
      lead: 'Tratamos tus datos porque tú nos lo permites en el formulario.',
      paragraphs: [
        'Tratamos tus datos con tu consentimiento previo, informado, expreso e inequívoco, que das en el formulario de postulación marcando dos casillas: una para el tratamiento de tus datos y su envío a proveedores en el extranjero, y otra, aparte, para entregar tu postulación a la empresa de la convocatoria. Las casillas aparecen sin marcar y solo las marcas tú; si no marcas ambas, no puedes postular.',
        'Registramos la fecha de tu aceptación y la versión de esta política que aceptaste.',
        'Puedes retirar tu consentimiento en cualquier momento escribiéndonos. El retiro no afecta el tratamiento realizado antes de que lo pidas, pero implica que dejaremos de evaluar tu postulación.',
      ],
    },
    {
      id: 'destinatarios',
      title: 'Con quién compartimos tus datos',
      lead: 'Solo con la empresa de la convocatoria que elegiste.',
      paragraphs: ['Tu postulación se entrega a quienes la necesitan para el proceso de selección:'],
      items: [
        'La empresa que publicó la convocatoria: tus datos de contacto, tu CV, el resultado de la preselección y los criterios evaluados.',
        'Otras empresas: nunca. Cada empresa solo ve las postulaciones a sus propias convocatorias.',
        'Proveedores técnicos que procesan los datos por encargo nuestro (ver «Encargados y transferencia internacional»).',
      ],
      closing: [
        'La empresa se compromete, en los términos que acepta al comprar el servicio, a usar tus datos solo para ese proceso de selección, a no cederlos y a eliminarlos al vencer el plazo de conservación.',
      ],
    },
    {
      id: 'ia',
      title: 'Uso de inteligencia artificial',
      lead: 'La IA solo ayuda a preseleccionar; la empresa decide.',
      paragraphs: [
        'Una herramienta de inteligencia artificial (IA) compara la información de tu CV con los requisitos de la convocatoria y clasifica cada postulación en uno de tres niveles:',
      ],
      items: [
        'Preseleccionado: tu perfil parece cumplir los criterios iniciales.',
        'Revisión manual: una persona de la empresa revisa tu caso con más detalle.',
        'No preseleccionado: la IA no encontró correspondencia suficiente con los criterios de la convocatoria.',
      ],
      closing: [
        'El resultado de la IA es una preselección y puede contener errores. No es una garantía ni un juicio definitivo sobre tus capacidades.',
        'La decisión final la toma la empresa que publicó la convocatoria, no la IA. La empresa puede revisar y modificar el resultado de la preselección, y el sistema registra cuándo lo hace.',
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
        'Google (Drive): almacenamiento del CV, en una carpeta restringida que solo se comparte con la empresa de la convocatoria.',
        'OpenAI: análisis de la preselección con IA.',
        'n8n Cloud: orquesta el flujo entre estos servicios.',
      ],
      closing: [
        'Estos proveedores tratan tus datos solo para prestarnos su servicio.',
      ],
    },
    {
      id: 'seguridad',
      title: 'Medidas de seguridad',
      lead: 'Acceso limitado y datos sensibles ocultos para la IA.',
      paragraphs: ['Para proteger tus datos aplicamos estas medidas:'],
      items: [
        'El acceso a tus datos y a tu CV está restringido a la empresa de la convocatoria y al equipo que opera la plataforma.',
        'Cada empresa entra con su propia cuenta y solo ve sus convocatorias y las postulaciones a ellas.',
        'Antes de enviar el texto de tu CV a la IA, reemplazamos tu DNI, tu correo y tu teléfono por marcadores.',
        'Las cuentas de los servicios que usamos están protegidas con credenciales de acceso restringido.',
      ],
      closing: [
        'Reemplazar esos datos por marcadores reduce la exposición, pero el contenido de tu CV (por ejemplo, tu experiencia) aún podría identificarte, por lo que lo seguimos tratando como información personal.',
      ],
    },
    {
      id: 'conservacion',
      title: 'Plazo de conservación',
      lead: 'Guardamos tus datos por un tiempo limitado y luego los eliminamos.',
      paragraphs: [
        `Conservamos tus datos durante ${retention}. Pasado ese plazo, eliminamos tu CV y tus datos personales.`,
        'La empresa debe eliminar cualquier copia de tus datos que haya obtenido cuando venza ese plazo.',
        'Los proveedores externos pueden conservar copias técnicas o de respaldo durante un tiempo según sus propias condiciones.',
      ],
    },
    {
      id: 'arco',
      title: 'Tus derechos',
      lead: 'Puedes ver, corregir, eliminar u oponerte al uso de tus datos.',
      paragraphs: [
        'Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición (ARCO) en cualquier momento. También puedes retirar tu consentimiento y pedir que una persona revise el resultado de la IA.',
        'Presenta tu solicitud con el formulario o escribiendo al correo de contacto. Para evitar entregar o modificar datos a otra persona, podemos pedirte datos razonables para verificar tu identidad. Como la empresa de la convocatoria también recibe tus datos, podemos trasladarle tu solicitud para que la atienda en lo que le corresponda. Más detalles en la sección «Derechos ARCO».',
        'Si no estás conforme con la respuesta, puedes presentar un reclamo ante la Autoridad Nacional de Protección de Datos Personales.',
      ],
      items: [
        'Acceso: saber qué datos tuyos tratamos, para qué y a quién se los enviamos.',
        'Rectificación: corregir datos inexactos o incompletos.',
        'Cancelación: pedir que eliminemos tus datos.',
        'Oposición: pedir que dejemos de usar tus datos para una finalidad determinada.',
        'Retiro del consentimiento: dejar sin efecto la autorización que diste al postular.',
        'Revisión humana: pedir que una persona revise el resultado de la IA.',
      ],
    },
    {
      id: 'incidentes',
      title: 'Incidentes de seguridad',
      lead: 'Si algo sale mal, te lo informaremos según la ley.',
      paragraphs: [
        'Si ocurre un incidente de seguridad que afecte tus datos, lo investigamos, tomamos medidas para reducir sus consecuencias y lo notificamos a la autoridad y a las personas afectadas cuando la normativa lo exige.',
        'Si sospechas que tus datos fueron expuestos o usados indebidamente, escríbenos al correo de contacto.',
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies y almacenamiento local',
      lead: 'Sin cookies ni rastreo.',
      paragraphs: [
        'Este sitio no usa cookies ni herramientas de rastreo. Solo guarda en tu navegador tu preferencia de tema (claro u oscuro), con la clave «alfalobo-theme». Ese dato queda en tu dispositivo hasta que lo borres y no se usa para evaluar tu postulación.',
      ],
    },
    {
      id: 'menores',
      title: 'Edad de los postulantes',
      lead: 'Las convocatorias son para personas mayores de edad.',
      paragraphs: [
        'Las convocatorias están dirigidas a personas mayores de 18 años. No recogemos intencionalmente datos de menores de edad; si detectamos una postulación de un menor, la eliminamos.',
      ],
    },
    {
      id: 'cambios',
      title: 'Cambios en esta política',
      lead: 'Si cambia algo importante, te lo avisamos.',
      paragraphs: [
        'Actualizamos esta política cuando cambian las finalidades, los datos que recogemos, los proveedores o los plazos de conservación. La fecha de la última actualización aparece en esta página.',
        'Si un cambio afecta de forma relevante cómo tratamos tus datos, te lo informamos y, cuando la ley lo exige, te pedimos un nuevo consentimiento.',
      ],
    },
    {
      id: 'uso-academico',
      title: 'Alcance académico',
      lead: 'Proyecto académico con datos de prueba.',
      paragraphs: [
        'Este es un proyecto académico. En las demostraciones y pruebas usamos datos de personas ficticias.',
        'Si una persona real postula, sus datos se tratan conforme a esta política.',
      ],
    },
  ];
}

/** Resumen corto para el aviso «Antes de postular». */
export function noticeItems(retentionMonths: string): string[] {
  return [
    'Datos que se piden: DNI, nombres, correo, teléfono y tu CV.',
    'Finalidad: evaluar tu postulación a la convocatoria elegida.',
    'Tu postulación (datos de contacto, CV y resultado) se entrega a la empresa que publicó la convocatoria, y solo a ella.',
    'Una IA hace solo la preselección; la decisión final la toma la empresa.',
    'Tus datos se envían a proveedores con servidores en el extranjero (Notion, Google, OpenAI y n8n Cloud).',
    `Se conservan durante ${monthsLabel(retentionMonths)} y luego se eliminan.`,
    'Puedes ejercer tus derechos ARCO y pedir revisión humana cuando quieras.',
  ];
}

export function noticeCards(retentionMonths: string): { icon: string; title: string; text: string }[] {
  return [
    { icon: 'list', title: 'Datos que se piden', text: 'DNI, nombres, correo, teléfono y tu CV.' },
    { icon: 'target', title: 'Finalidad y destinatario', text: 'Evaluar tu postulación. Se entrega solo a la empresa que publicó la convocatoria.' },
    { icon: 'ai', title: 'IA con decisión humana', text: 'La IA solo preselecciona; la decisión final la toma la empresa.' },
    { icon: 'globe', title: 'Proveedores en el extranjero', text: 'Notion, Google, OpenAI y n8n Cloud tienen servidores fuera del Perú.' },
    { icon: 'clock', title: 'Conservación', text: `${monthsLabel(retentionMonths)}; luego se eliminan tu CV y tus datos.` },
    { icon: 'shield', title: 'Tus derechos', text: 'Puedes acceder, rectificar, cancelar u oponerte (ARCO) cuando quieras.' },
  ];
}

export const NOTICE_SUBTITLE = 'Lo esencial antes de enviar tu postulación. El detalle está en la política.';

export const NOTICE_STEPS = [
  'Elige el puesto y pulsa «Postular».',
  'Lee el resumen que te mostramos y continúa.',
  'Completa el formulario y marca la casilla de consentimiento.',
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
  { title: 'Retiro del consentimiento', text: 'Dejar sin efecto la autorización que diste al postular. Dejaremos de evaluar tu postulación.', example: '«Retiro mi consentimiento para el tratamiento de mis datos.»' },
  { title: 'Revisión humana', text: 'Pedir que una persona revise el resultado de la IA.', example: '«Quiero que una persona revise el resultado de mi postulación.»' },
];

export const ARCO_DEADLINE = 'Plazo de atención: según la normativa vigente.';

/** Tarjetas de «Lo esencial» al inicio de la política. */
export function essentials(retentionMonths: string): { icon: string; title: string; text: string }[] {
  return [
    { icon: 'list', title: 'Qué pedimos', text: 'DNI, nombres, correo, teléfono y tu CV.' },
    { icon: 'target', title: 'Para qué y para quién', text: 'Para evaluar tu postulación y entregarla a la empresa que la publicó. Nunca para entrenar modelos.' },
    { icon: 'ai', title: 'IA y personas', text: 'La IA preselecciona; la decisión final es de la empresa.' },
    { icon: 'globe', title: 'Fuera del Perú', text: 'Notion, Google, OpenAI y n8n Cloud tienen servidores en el extranjero.' },
    { icon: 'clock', title: 'Cuánto tiempo', text: `Se conservan ${monthsLabel(retentionMonths)} y luego se eliminan.` },
    { icon: 'hand', title: 'Tú decides', text: 'Puedes ejercer tus derechos ARCO y pedir revisión humana cuando quieras.' },
  ];
}

export const VERSION_NOTE = 'v2.0: la empresa que publica la convocatoria recibe tu postulación; se agregan destinatarios y un consentimiento específico para compartirla.';

export const ARCO_STEPS = [
  { title: 'Elige tu derecho', text: 'Decide qué quieres hacer: acceder, rectificar, cancelar, oponerte, retirar tu consentimiento o pedir una revisión humana.' },
  { title: 'Envía tu solicitud', text: 'Usa el formulario o escríbenos por correo.' },
  { title: 'Recibe la respuesta', text: 'Te responderemos dentro del plazo que fija la normativa vigente.' },
];

export const ARCO_INCLUDE = [
  'Tu nombre completo y tu DNI.',
  'El derecho que quieres ejercer.',
  'La convocatoria a la que postulaste.',
  'Un correo o teléfono para responderte.',
];
