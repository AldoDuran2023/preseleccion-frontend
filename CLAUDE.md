# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npm run dev          # Vite dev server, http://localhost:5173
npm run build        # tsc -b (typecheck) + vite build -> dist/
npm test             # vitest run (all tests)
npx vitest run src/lib/normalizeNotionItems.test.ts   # single file
npx vitest run -t "viñetas"                            # single test by name
```

There is no linter configured. `npm run build` is the typecheck (strict TS, `noUnusedLocals/Parameters`).

## What this is

Single-page landing "Alfa Lobo – Preselección de postulantes" (React 18 + Vite + TypeScript + Tailwind CSS v4, UI text in Spanish). It lists job openings fetched live from an n8n webhook (backed by Notion) and sends applicants to an n8n form. There is no router, backend or state library.

Config comes from `.env` (copy `.env.example`; `.env` is gitignored): `VITE_N8N_WEBHOOK_URL` (GET, returns Notion rows), `VITE_N8N_FORM_URL` (the "Postular" target), `VITE_BASE` (public base path, e.g. `/preseleccion-frontend/` for GitHub Pages). Vite inlines them at build time, so they must also be set in the build environment. The n8n webhook must be Active and have the deployed origin (and `http://localhost:5173`) in Allowed Origins (CORS), otherwise the browser blocks the fetch.

## Architecture

**Data flow:** `hooks/useConvocatorias` fetches `WEBHOOK_URL` (`cache: 'no-store'`, AbortController, refetch aborts the previous request) → `lib/normalizeNotionItems` → `Convocatoria[]` → `App.tsx` filters with `lib/filterConvocatorias` (accent/case-insensitive, 200 ms debounce via `useDebouncedValue`). Status is `loading | success | empty | error`; `App.tsx` renders a different block for each.

**The normalizer is the contract with n8n/Notion** and the most delicate piece. It accepts an array, `{data|items|results: []}` or a single object, unwraps `item.json`, and reads fields from either the simplified shape (`property_puesto`) or raw Notion `properties` (title, rich_text, select, status, unique_id, …) by matching accent/case/`property_`-insensitive keys. Gotchas encoded in it: a top-level `id` that is a UUID is the Notion page id and is ignored (falls back to `CONV-01`, `CONV-02`…); rows without `puesto` are dropped; requisitos are split on newlines, `•`, `·` and leading `-`/`*` bullets are stripped. Change it together with `normalizeNotionItems.test.ts`.

**Layout (master–detail):** on `lg` (≥1024px) `App.tsx` shows a uniform-height list (`OfferListItem`) plus a sticky `OfferDetail` panel (first item auto-selected). Below that, selecting an item opens `OfferSheet`, a modal dialog (focus trap, Esc, body scroll lock). The switch is `useMediaQuery` (`useSyncExternalStore`), so desktop and mobile never render both at once.

**Theming:** `index.html` has an inline script that sets `data-theme` on `<html>` before React mounts (localStorage key `alfalobo-theme`, falls back to `prefers-color-scheme`); `hooks/useTheme` only toggles/persists it. In `src/index.css` all colors are CSS variables defined for light (`:root`) and dark (`[data-theme='dark']`) and exposed to Tailwind through `@theme inline` (`bg-card`, `text-muted`, `border-line`, `text-onbg`, `bg-glass`, …). Because the variables flip, components generally need no `dark:` classes — add new colors as a variable in both themes plus a `--color-*` mapping. Light mode is a soft near-white ground (#f7f8fb) with white cards, soft radii (18px cards, pill buttons/fields) and a single indigo accent (#4f46e5); dark mode is deep navy-graphite. Fonts: Onest (UI/text) and JetBrains Mono (`.mono` class: IDs, counts, amounts). Direction: calm, airy, rounded; the landing shows little (short hero, compact cards, collapsed privacy detail). Text sitting directly on the page background uses `text-onbg`/`text-onbg-muted`.

## Privacidad

Textos legales centralizados en `src/content/privacidad.ts`; las variables `VITE_N8N_ARCO_FORM_URL`, `VITE_POLICY_VERSION`, `VITE_CONTACT_EMAIL`, `VITE_RETENTION_MONTHS` se leen en `lib/env.ts`. Sin router: `hooks/useHashRoute` muestra `PrivacyPolicy` (`#privacidad`, `#privacidad-*`) o `ArcoSection` (`#derechos`); la página principal sigue montada pero `hidden` para conservar filtros. El consentimiento real vive en el formulario de n8n; `ApplyButton` abre `PrivacyModal` (portal, captura Esc/Tab para no activar el trap de `OfferSheet`) y solo `window.open` al pulsar «Continuar». Tests de componentes usan `// @vitest-environment jsdom` por archivo.

**Formulario propio (rama `feature_form`):** con `VITE_N8N_APPLY_URL`, `ApplyButton` → `PrivacyModal` (`onContinue`) navega a `#postular?c=<puesto>` y `components/ApplyForm` valida (`lib/applyForm.ts`) y hace POST multipart al webhook de n8n (`n8n/flujo-v8-webhook.json`); los nombres de campo deben coincidir con los que lee el flujo. Sin esa variable se usa el formulario de n8n (`FORM_URL`).

## Tailwind v4 gotchas

- `container` is a built-in Tailwind utility that overrides custom CSS of the same name; the page width wrapper is therefore `.page-wrap` (defined in `index.css`, with responsive side margins). Don't rename it back.
- Utility order in the generated CSS can break responsive stacking when mixing named breakpoints (`sm:`, `lg:`) with arbitrary `min-[…px]:` ones (an `sm:` rule overrode a `min-[1020px]:` rule). Prefer the standard breakpoints for the same property.
- `.aviso` es el callout (borde izquierdo azul) de `index.css`.
- Shared button/field styles (`.btn`, `.btn-primary`, `.btn-ghost`, `.btn-light`, `.btn-outline`, `.field`) are `@apply` classes in `index.css`.

## Other conventions

- Never use `dangerouslySetInnerHTML`; search highlighting is done with `components/Highlight` (React elements).
- Animations respect `prefers-reduced-motion` (global rule in `index.css`, plus `motion-reduce:` variants). Scroll-reveal uses `hooks/useInView` + `components/Reveal`.
- Git: work happens on `feature_front` and is merged into `main`; remote is `AldoDuran2023/preseleccion-frontend` on GitHub.
