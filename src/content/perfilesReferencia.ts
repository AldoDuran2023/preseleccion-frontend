/**
 * Perfiles de referencia para «Partir de un perfil» al publicar una convocatoria. Son solo un punto de partida:
 * la empresa edita todo. Redactados con criterio propio (no copian ningún clasificador oficial); cada requisito es
 * objetivo y ligado a las funciones del puesto. No incluir edad, sexo, estado civil, apariencia ni similares.
 */
export interface PerfilReferencia {
  id: string;
  puesto: string;
  descripcion: string;
  obligatorios: string[];
  deseables: string[];
}

export const PERFILES_REFERENCIA: PerfilReferencia[] = [
  { id: 'analista-datos', puesto: 'Analista de datos', descripcion: 'Construye tableros e informes y analiza datos para apoyar las decisiones del negocio.', obligatorios: ['SQL intermedio o avanzado', 'Excel avanzado', 'Una herramienta de visualización (Power BI, Tableau u otra)', '2 años de experiencia en análisis de datos'], deseables: ['Python o R', 'Estadística aplicada'] },
  { id: 'desarrollador-web', puesto: 'Desarrollador/a web', descripcion: 'Desarrolla y mantiene aplicaciones web y sus APIs, trabajando en equipo con control de versiones.', obligatorios: ['JavaScript o TypeScript', 'Uso de Git', 'Consumo y creación de APIs REST', '2 años de experiencia en desarrollo web'], deseables: ['React u otro framework', 'Pruebas automatizadas', 'Docker'] },
  { id: 'soporte-ti', puesto: 'Soporte técnico TI', descripcion: 'Atiende incidencias de usuarios, mantiene equipos y redes y asegura la continuidad del servicio.', obligatorios: ['Atención de incidencias de hardware y software', 'Administración básica de Windows', 'Redes básicas (TCP/IP, Wi-Fi)', '1 año de experiencia en soporte'], deseables: ['Conocimiento de Linux', 'Certificación ITIL o similar'] },
  { id: 'contador', puesto: 'Asistente contable', descripcion: 'Registra operaciones contables y tributarias y prepara la información para los cierres mensuales.', obligatorios: ['Contabilidad, Administración o carrera afín', 'Registro de compras y ventas', 'Excel intermedio', '1 año de experiencia contable'], deseables: ['Conocimiento de SUNAT y PDT', 'Uso de un ERP contable'] },
  { id: 'ventas', puesto: 'Ejecutivo/a comercial', descripcion: 'Capta y atiende clientes, da seguimiento a oportunidades y cumple metas comerciales.', obligatorios: ['Experiencia en ventas o atención comercial', 'Manejo de CRM o registro de clientes', 'Disponibilidad para visitas o atención a clientes', '1 año de experiencia en ventas'], deseables: ['Experiencia en el rubro de la empresa', 'Licencia de conducir'] },
  { id: 'atencion-cliente', puesto: 'Atención al cliente', descripcion: 'Atiende consultas y reclamos de clientes por distintos canales con claridad y rapidez.', obligatorios: ['Atención por teléfono, correo o chat', 'Manejo de Office a nivel básico', 'Redacción clara', '6 meses de experiencia en atención al cliente'], deseables: ['Manejo de un CRM o sistema de tickets', 'Inglés básico'] },
  { id: 'logistica', puesto: 'Asistente de logística', descripcion: 'Controla inventarios, coordina recepciones y despachos y apoya la operación del almacén.', obligatorios: ['Control de inventarios', 'Excel intermedio', 'Coordinación de despachos y recepción', '1 año de experiencia en almacén o logística'], deseables: ['Conocimiento de aduanas', 'Uso de un sistema de almacén (WMS/ERP)'] },
  { id: 'rrhh', puesto: 'Analista de recursos humanos', descripcion: 'Gestiona reclutamiento, selección y procesos de personal conforme a la normativa laboral.', obligatorios: ['Psicología, Administración o carrera afín', 'Reclutamiento y selección', 'Conocimiento de normativa laboral peruana', '2 años de experiencia en RR. HH.'], deseables: ['Planillas (PLAME/T-Registro)', 'Evaluación de desempeño'] },
  { id: 'enfermeria', puesto: 'Enfermero/a asistencial', descripcion: 'Brinda atención de enfermería a pacientes en hospitalización o emergencia según protocolos.', obligatorios: ['Licenciatura en Enfermería', 'Colegiatura vigente (CEP)', 'SERUMS cumplido', '1 año de experiencia asistencial'], deseables: ['BLS/ACLS vigente', 'Experiencia en emergencia u hospitalización'] },
];
