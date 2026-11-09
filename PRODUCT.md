# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Postulantes en Perú que buscan empleo, muchos desde el celular. Quieren ver qué convocatorias hay abiertas, entender los requisitos y postular rápido.

## Product Purpose
Landing "Alfa Lobo – Preselección de postulantes". Lista convocatorias activas (traídas en vivo desde Notion vía un webhook de n8n), muestra requisitos y lleva al postulante al formulario (propio con POST a n8n, o formulario de n8n). Éxito: el postulante encuentra su convocatoria y envía la postulación con consentimiento informado.

## Capabilities and Constraints
- Datos en vivo desde n8n/Notion; estados loading, success, empty y error.
- Búsqueda (sin tildes ni mayúsculas) y filtro por estado.
- Vistas por hash: política de privacidad (`#privacidad`), derechos ARCO (`#derechos`), formulario de postulación (`#postular`).
- Tratamiento de datos según la Ley N.° 29733; el consentimiento se otorga en el formulario.
- Tema claro y oscuro; textos en español.
- Stack existente: React 18, Vite, TypeScript y Tailwind v4. Sin router ni backend.

## Brand Commitments
Se conserva el nombre «Alfa Lobo» y el aviso «Proyecto académico: se usan datos de prueba de personas ficticias». Logo y colores actuales pueden cambiar (el usuario dio libertad total).

Preferencia vigente: estilo clásico y limpio, el estándar de portal de empleo ejecutado con total fidelidad. Debe poder ponerse junto a Computrabajo/Bumeran, LinkedIn Empleos, Linear/Stripe y las páginas de carreras de Notion/Airbnb. Sin ironía ni rarezas.

## Evidence on Hand
Contenido real de convocatorias solo en tiempo de ejecución (Notion). No hay testimonios, cifras ni casos de éxito: no inventarlos.

## Product Principles
- El postulante llega a su convocatoria y a postular en pocos pasos.
- Privacidad y consentimiento claros, sin trabas.
- Funciona bien en celular y es accesible.
- Nunca inventar pruebas sociales ni cifras.
