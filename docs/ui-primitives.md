# Primitivas `Sg*` (shared/ui)

> Documento vivo. Creado en T-004. Ruta del código: `src/app/shared/ui/`. Importar desde el barrel `src/app/shared/ui/index.ts`. Ninguna primitiva tiene textos fijos: todo llega por input o por proyección de contenido. Las clases visuales vienen de `src/styles/tokens.css` y `src/styles/primitives.css`.

| Primitiva | Tipo | Selector | Entradas principales | Salidas | Variantes y estados |
|---|---|---|---|---|---|
| `SgIcon` | componente | `sg-icon` | `name` (requerido), `filled` (false), `size` (24) | — | Con y sin relleno; tamaño libre. Ícono fuera del subconjunto: se muestra su nombre como texto. |
| `SgButton` | directiva | `button[sgButton], a[sgButton]` | `variant` (`primary` \| `secondary` \| `ghost`) | — | `disabled` y `type` nativos; foco visible. `ghost` sin borde. |
| `SgInput` | directiva | `input[sgInput], select[sgInput], textarea[sgInput]` | — | — | Normal, foco, error y deshabilitado (estados nativos y de la primitiva). |
| `SgField` | componente | `sg-field` | `label` (requerido), `hint`, `error` | — | Proyecta un `sgInput`. Con ayuda, con error. |
| `SgCard` | componente | `sg-card` | `tone` (`slab` \| `parchment`), `inlay` (false), `cut` (`none` \| `tr` \| `tr-bl`) | — | Cortes de 45° sin referencia en los diseños (decisión del humano). La geometría se revisó con captura a escala 2, sin comparación contra un diseño. |
| `SgBadge` | componente | `sg-badge` | `tone` (`blood` \| `gold` \| `muted`), `dot` (false) | — | Con y sin punto. Radio 0, sin pulso. |
| `SgStat` | componente | `sg-stat` | `label` (requerido), `value` (requerido), `unit`, `hint` | — | Con y sin unidad o ayuda. |
| `SgPhalanxBar` | componente | `sg-phalanx-bar` | `value` (requerido, 0..100), `label` (requerido), `segments` (8) | — | Vacía, parcial, completa. El valor se recorta a 0..100. Sin brillo (lo recorta el `clip-path`). |
| `SgStatePanel` | componente | `sg-state-panel` | `kind` (`loading` \| `error` \| `empty`, requerido), `title` (requerido), `description`, `icon` | — | Anuncia con `role="status"` (carga, vacío) o `role="alert"` (error). Sin pantalla de referencia: se verificó contra `DESIGN.md`. |
| `SgTable` | directiva | `table[sgTable]` | — | — | Estilos de tabla de datos (`data-table`). Filas y celdas las escribe el consumidor. |
| `SgPagination` | componente | `sg-pagination` | `page`, `pageSize`, `totalCount` (requeridos), `labels` (requerido, `SgPaginationLabels`) | `pageChange` (número de página) | `totalPages = max(1, ceil(total/pageSize))`; ventana con elipsis; `aria-current="page"`; no se renderiza con `totalCount = 0`. |

## Tipos exportados

- `SgButtonVariant`, `SgBadgeTone`, `SgCardTone`, `SgCardCut`, `SgStateKind`, `SgPaginationLabels`.

## Criterio de uso

- Directiva cuando la primitiva extiende un elemento nativo (`button`, `input`, `table`): se usa sobre el elemento, y `disabled`, `type` y el teclado siguen siendo los del navegador.
- Componente cuando la estructura la pone la primitiva (`sg-field` con su etiqueta y mensajes, `sg-pagination`, etc.).
- Antes de usar una variante nueva, revisar `/ui-kit` (solo en desarrollo, ver `docs/modules/ui-kit.md`).

## Verificación

- Cada primitiva se comparó con su pantalla de referencia en `spartan-design/` (`login`, `users`, `client-dashboard`, `employee-dashboard`) con `scripts/screenshot.mjs` y `scripts/crop.mjs`. Diferencias menores registradas en el reporte de T-004 (`.work/T-004/03-dev-front.md`): botón ghost sin borde, paginación con números en `body-md`, barra sin brillo, unidad de `SgStat` sin opacidad 60%, input con borde inferior en vez de borde completo.
- Sin referencia directa: cortes de 45° (`SgCard cut`), `SgStatePanel` y `SgPagination` (solo `users`). `memberships` no se abrió en T-004; al construir esa pantalla conviene comparar `SgCard`, `SgBadge` y `SgStat` contra ella.
