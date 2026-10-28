# Alfa Lobo – Preselección de postulantes (frontend)

Landing en React + Vite + TypeScript + Tailwind CSS v4 que muestra las convocatorias activas (traídas en vivo desde n8n/Notion), permite buscar y filtrar, y lleva al formulario de postulación de n8n.

## Instalación

```bash
npm install
cp .env.example .env   # ajusta las URLs si es necesario
npm run dev            # http://localhost:5173
```

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Typecheck + build de producción en `dist/` |
| `npm run preview` | Sirve el build localmente |
| `npm test` | Pruebas Vitest (normalizador, modal de privacidad, pie y política) |

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `VITE_N8N_WEBHOOK_URL` | Webhook GET de n8n que devuelve las filas de Notion |
| `VITE_N8N_FORM_URL` | Formulario de n8n al que apunta "Postular" |
| `VITE_BASE` | Ruta base del sitio (`/` por defecto; `/<repo>/` en GitHub Pages) |
| `VITE_N8N_APPLY_URL` | Webhook POST de n8n que recibe la postulación (formulario propio en `#postular`). Vacío = «Postular» abre el formulario de n8n |
| `VITE_N8N_ARCO_FORM_URL` | Formulario n8n «Solicitud de derechos ARCO» |
| `VITE_POLICY_VERSION` | Versión de la política que se muestra (por defecto `v1.0`) |
| `VITE_CONTACT_EMAIL` | Correo de contacto del titular del banco de datos |
| `VITE_RETENTION_MONTHS` | Meses de conservación que se indican en los avisos (por defecto `6`) |

## Privacidad (Ley N.° 29733 y D.S. N.° 016-2024-JUS)

> **El consentimiento legal se recoge en el formulario de postulación** (`#postular` si hay `VITE_N8N_APPLY_URL`; si no, en el formulario de n8n, y entonces este sitio solo informa).

- `#privacidad`: política de privacidad (enlazable desde el formulario de n8n como `https://<dominio>/#privacidad`).
- `#derechos`: derechos ARCO, con botón al formulario `VITE_N8N_ARCO_FORM_URL` y alternativa por correo.
- Aviso «Antes de postular», enlaces y versión en el pie, y un modal que aparece siempre antes de abrir el formulario de postulación (no se guarda nada en el navegador).
- Los textos legales están en `src/content/privacidad.ts`; edítalos ahí y actualiza `LAST_UPDATED` y `VITE_POLICY_VERSION`.
- Es un proyecto académico con datos ficticios, y así lo indica la política. El sitio no usa cookies ni analíticas; solo guarda el tema en `localStorage` (`alfalobo-theme`).
- La navegación entre vistas usa el hash de la URL (sin router), por lo que funciona en GitHub Pages sin configuración extra.

## Estructura

```
src/
  components/   Header, Hero, SearchBar, OfferCard, RequirementList, StateBox, Skeleton, ThemeToggle, HowItWorks, Footer,
                PrivacyPolicy, PrivacyNotice, PrivacyModal, ArcoSection
  content/      privacidad.ts (textos legales)
  hooks/        useConvocatorias, useDebouncedValue, useTheme
  lib/          normalizeNotionItems (+ tests), filterConvocatorias, env
  types/        convocatoria.ts
  index.css     Tailwind v4: tokens claro/oscuro (variables CSS) y utilidades base
```

El tema se aplica con un script inline en `index.html` (antes de montar React) para evitar parpadeo; se persiste en `localStorage` con la clave `alfalobo-theme`.

## Despliegue (GitHub Pages)

```bash
VITE_BASE=/preseleccion-frontend/ npm run build
```

Publica el contenido de `dist/` (por ejemplo con GitHub Actions o la rama `gh-pages`). Recuerda definir las variables `VITE_*` también en el entorno de build, ya que Vite las incrusta en tiempo de compilación.

## Notas sobre n8n

- El Webhook GET debe estar **Active** y responder con **Respond to Webhook** devolviendo JSON.
- En el nodo Webhook → **Options → Allowed Origins (CORS)** agrega el dominio donde publiques el frontend y `http://localhost:5173` para desarrollo; si no, el navegador bloqueará la petición.

## Formulario de postulación propio (`#postular`)

Con `VITE_N8N_APPLY_URL` definido, «Postular a {puesto}» muestra el resumen de privacidad y abre un formulario del sitio con la convocatoria ya elegida; envía `multipart/form-data` (campos `Convocatoria`, `Número de DNI`, `Nombre completo`, `Correo`, `Teléfono`, `CV`, `Consentimiento`, `Versión de la política`, y el campo trampa `website`) y espera JSON `{status: 'ok' | 'duplicate' | 'error', message}`.

El flujo de n8n que lo recibe está en `n8n/flujo-v8-webhook.json` (Webhook POST `postular` → valida → mismo flujo de IA/Notion/Drive → responde JSON). Importa el JSON como workflow nuevo, **desactiva el v7** (comparten la ruta `convocatorias-activas`), revisa las credenciales y activa el v8. Para volver atrás basta con dejar `VITE_N8N_APPLY_URL` vacío y reactivar el v7.
