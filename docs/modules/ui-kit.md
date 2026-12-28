# Módulo: Kit de desarrollo `/ui-kit`

> Documento vivo. Creado en T-004. Es una página de desarrollo, no una pantalla de negocio. Sin endpoints, sin `fakeModules`, sin guards (Keycloak llega en T-007).

## Qué es

Página con todas las primitivas `Sg*` (ver `docs/ui-primitives.md`) y las utilidades visuales, en sus variantes y estados. Sirve para revisar el diseño con `ng serve` y para las capturas de verificación visual.

## Rutas

| Ruta | Pantalla | Disponibilidad |
|---|---|---|
| `/ui-kit` | `features/ui-kit/ui-kit.page` (lazy, `ui-kit.routes.ts`) | Solo build de desarrollo. En producción la ruta no existe. |

Mecanismo: `src/app/dev.routes.ts` (desarrollo) y `src/app/dev.routes.prod.ts` (lista vacía, `fileReplacements` en `angular.json`, configuración `production`). Detalle en `docs/architecture.md`, sección 10.4.

## Secciones (anclas)

`#kit-utilities`, `#kit-icon`, `#kit-button`, `#kit-field`, `#kit-card`, `#kit-badge`, `#kit-stat`, `#kit-phalanx`, `#kit-state-panel`, `#kit-table`, `#kit-pagination`. Los elementos de foco para verificación tienen id propio (`#kit-button-focus`, `#kit-input-focus`).

## Estados que muestra

- Utilidades: escala tipográfica, paleta, lanza, greca, forjado, tallado, losa, pergamino, incrustación, fondo de piedra, antorcha, hoja, cortes.
- Botones: primary, secondary, ghost, deshabilitado, con ícono, como enlace, solo ícono con etiqueta accesible.
- Campos: normal, con foco, con ayuda, con error, deshabilitado, select.
- Tarjetas: slab y parchment, con y sin incrustación, cortes none/tr/tr-bl.
- Insignias: tres tonos, con y sin punto. Estadísticas: con y sin unidad o ayuda.
- Barra de falange: vacía, parcial, completa. Paneles de estado: carga, error (con reintentar), vacío.
- Tabla y paginación con datos de muestra (`ui-kit.data.ts`).

## Textos (i18n)

- Claves `uikit.*` en `public/i18n/uikit/es.json`, cargadas con `provideTranslocoScope('uikit')`. Son textos de desarrollo y no se incluyen en producción (`assets.ignore` en `angular.json`).
- Prefijos: `uikit.title`, `uikit.subtitle`, `uikit.section.*` (un título por sección), `uikit.utilities.*`, `uikit.icon.*`, `uikit.button.*`, `uikit.field.*`, `uikit.card.*`, `uikit.badge.*`, `uikit.stat.*`, `uikit.phalanx.*`, `uikit.statePanel.*`, `uikit.table.*`, `uikit.pagination.*`.
- Las primitivas no tienen textos propios: los de la página viven aquí.

## Cómo usarla

1. `npm install` y, en una máquina nueva, `npx playwright install chromium`.
2. `npx ng serve` y abrir `http://localhost:4200/ui-kit`.
3. Para verificación visual (sin editar el código): `MSYS_NO_PATHCONV=1 node scripts/screenshot.mjs /ui-kit .verify/kit.png 1440 900 "#kit-button"`. Con `SCALE=2` se ven bordes y cortes; con `focus=#kit-input-focus` se ve el foco. El script sale con código 1 si hay errores de consola o peticiones externas.
4. Apagar `ng serve` al terminar.

## Producción

`npm run build` (configuración `production`) no debe contener `ui-kit`, `UiKit` ni `uikit`, y `dist/.../i18n/` solo tiene `es.json`. Comprobación: `grep -rIlE "ui-kit|UiKit|uikit" dist` debe dar vacío.

## Pendiente

- Los íconos nuevos se suman al catálogo y al subconjunto (`public/fonts/material-symbols/icons.txt`).
