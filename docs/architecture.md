# Arquitectura del frontend

> Documento vivo. Creado en T-003 (Proyecto Angular 22 base). Rutas relativas a `spartan-frontend/`.

## 1. Versiones y herramientas

- Angular 22 (`@angular/*` ^22.2), Angular CLI / build ^22.2.1, TypeScript 6.0, rxjs 7.8.
- Tests: `ng test` con el builder `@angular/build:unit-test`, vitest 5 y jsdom 30.
- Estilos: Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/postcss`).
- i18n: `@jsverse/transloco`.
- Lint: `eslint` 10, `typescript-eslint`, `angular-eslint`.
- Instalación inicial: `npm install` (el `package-lock.json` se versiona).

## 2. Estructura por capas

```
src/app/
├── core/        Modelos y contratos. Sin imports de @angular/* ni de @jsverse/*.
│   ├── auth/    SessionProvider (abstracta), Session, UserRole, primaryRole, safeReturnUrl
│   ├── errors/  AppError, AppErrorKind
│   └── shared/  Page<T>
├── data/        Única capa con HTTP y snake_case. Implementa los contratos de core/.
│   ├── api-config.ts       API_BASE_URL (InjectionToken)
│   ├── data.providers.ts   provideDataLayer(fakeModules)
│   ├── auth/               Sesión contra Keycloak (T-007): KeycloakSessionProvider, interceptor, guards de datos (ver docs/modules/auth.md)
│   └── shared/
│       ├── http-error.ts        toAppError, mapHttpError
│       └── provide-repository.ts provideRepository(token, {http, fake}, useFake)
├── features/    Pantallas por módulo (store con signals, páginas).
│   ├── auth/
│   │   ├── login/      LoginPage: entrada a Keycloak y estado de error (T-007)
│   │   └── no-access/  NoAccessPage: autenticado sin roles de la aplicación (T-007)
│   ├── coming-soon/  ComingSoonPage: placeholder "Próximamente" de cada sección (T-005)
│   └── not-found/    NotFoundPage: "Página no encontrada", fuera del shell (T-005)
├── shared/      Código transversal de UI y soporte.
│   ├── i18n/       provideAppI18n(), TranslocoHttpLoader
│   ├── navigation/ homeUrl(role) (T-005); session.guards.ts: authGuard, roleGuard, loginGuard, noAccessGuard, notFoundGuard, homeRedirect; session-loss.redirect.ts (T-007)
│   ├── testing/    StubSessionProvider para specs (T-007)
│   └── ui/         Primitivas Sg* (T-004)
├── layout/      Shell de la aplicación (T-005).
│   ├── shell/      Shell: contenedor que lee la sesión y arma la navegación
│   ├── sidebar/    Barra lateral con el menú del rol
│   ├── topbar/     Barra superior: marca y rol
│   ├── footer/     Pie
│   └── navigation.ts  NAVIGATION: menú y botón destacado por rol
├── dev.routes*.ts  Rutas de desarrollo (`/ui-kit`), según el build (T-004)
├── app.config.ts   Composición de providers
├── app.routes.ts   Rutas: shell con áreas por rol, "Próximamente" y "no encontrado"
└── app.ts / app.html   Raíz: solo <router-outlet />
```

Reglas (aplicadas con ESLint, ver sección 8):

| Capa | Puede importar | No puede importar |
|---|---|---|
| `core/` | nada de Angular (solo TypeScript puro) | `@angular/*`, `@jsverse/*`, `data/`, `features/`, `layout/`, `shared/` |
| `data/` | `core/`, `@angular/common/http`, `@angular/core` | `features/`, `layout/`, `shared/ui/` |
| `shared/` | `core/`, `@angular/*`, `@jsverse/*` | `data/`, `features/`, `layout/` |
| `features/` | `core/`, `shared/`, `@angular/*` | `data/` (solo a través de los contratos de `core/` inyectados desde `app.config.ts`) |
| `layout/` | `core/`, `shared/`, `@angular/*` | `data/`, `features/` |

`features/` no importa `data/` directamente: los repositorios se inyectan por su token abstracto de `core/`, y `provideDataLayer` decide cuál implementación se usa. Las reglas de dependencia de `features/` que dependen de `data/` se refuerzan con `no-restricted-imports` en `eslint.config.js` (excepto archivos `*.spec.ts`).

## 3. Capa de datos

### 3.1 URL base de la API

- `environment.apiUrl` es la fuente única. Valor de desarrollo: `http://localhost:5000/api`. Valor de producción: `/api` (relativa; el front y la API comparten origen detrás del proxy).
- `app.config.ts` la publica con `{ provide: API_BASE_URL, useValue: environment.apiUrl }`.
- Convención: `apiUrl` **sin barra final**. Los repositorios concatenan el path con una barra inicial (`` `${API_BASE_URL}/workouts` ``).

### 3.2 Errores: `mapHttpError`

Todo error HTTP se convierte en `AppError` antes de llegar a `features/`. Cada llamada HTTP de un repositorio termina con `mapHttpError<T>()`:

```ts
return this.http.get<Dto[]>(`${this.base}/x`).pipe(map(toModel), mapHttpError());
```

Tabla de traducción (`toAppError` en `data/shared/http-error.ts`):

| Status | `kind` | Notas |
|---|---|---|
| 400 | `validation` | Con `fieldErrors` (camelCase) solo si el body trae `errors` no vacío. |
| 401 | `unauthorized` | |
| 403 | `forbidden` | |
| 404 | `not-found` | |
| 409 | `conflict` | |
| 422, 405, 415, 5xx, otros | `unknown` | El backend no emite 422. |
| 0 (red caída) | `unknown` | Un error que no es `HttpErrorResponse` también cae en `unknown`. |

- `message` = `detail` ?? `title` del `ProblemDetails`, o `'unknown'`. Es texto técnico: **la UI no lo muestra**; muestra `errors.<kind>` con Transloco.
- El body se lee de forma defensiva: un 400 de ASP.NET (JSON malformado) puede traer `errors` de otra forma o en inglés; se ignora lo que no encaja.
- Las claves de `errors` del backend vienen en snake_case y se pasan a camelCase.

### 3.3 Módulos fake vs HTTP: `provideDataLayer`

- `environment.fakeModules` es una lista de nombres de módulo (`readonly string[]`). Hoy vacía en dev y prod.
- `provideDataLayer(fakeModules)` (en `data/data.providers.ts`) es el único punto donde se registran las implementaciones. Por cada contrato de `core/`:

```ts
provideRepository(BookingRepository, { http: HttpBookingRepository, fake: InMemoryBookingRepository }, useFake('booking')),
```

- `provideRepository` (en `data/shared/provide-repository.ts`) registra `fake` si el módulo está en `fakeModules`, o `http` en caso contrario.
- Pasar un módulo de fake a HTTP = sacar su nombre de `fakeModules`. Un nombre mal escrito se ignora en silencio.
- Hoy `provideDataLayer` no registra ningún módulo. Contiene `void useFake;` para que el linter no marque la variable sin uso; **se borra al agregar el primer módulo** (ver sección 9).

### 3.4 HTTP

- `app.config.ts` registra `provideHttpClient(withInterceptors([authInterceptor]))`. El interceptor (`data/auth/auth.interceptor.ts`, T-007) adjunta `Authorization: Bearer` solo a `API_BASE_URL` y a `API_BASE_URL/...`. El loader de Transloco (`/i18n/*.json`) y Keycloak no reciben el token.
- Un 401 de la API dispara la reautenticación (una por minuto); un 403 no toca la sesión. Detalle en `docs/modules/auth.md`.
- El formato de JSON es snake_case en el wire; la conversión a camelCase y a los modelos de `core/` ocurre en `data/`.

## 4. i18n con Transloco

- Idioma por defecto y único: `es` (`availableLangs: ['es']`, `defaultLang: 'es'`).
- `provideAppI18n()` (en `shared/i18n/i18n.providers.ts`): `reRenderOnLangChange: true`, `prodMode: !isDevMode()`.
- Loader: `TranslocoHttpLoader` pide `/i18n/<lang>.json`, es decir `public/i18n/es.json`, que se sirve como asset.
- Claves globales en `public/i18n/es.json`:
  - `errors.validation`, `errors.unauthorized`, `errors.forbidden`, `errors.not-found`, `errors.conflict`, `errors.unknown`: mensaje por `AppErrorKind`.
  - `common.retry`: botón "Reintentar".
  - `form.errors.required`, `form.errors.minlength`, `form.errors.email`, `form.errors.invalid`: mensajes de validación de formularios.
  - `shell.*`, `roles.*`, `nav.*`, `comingSoon.*`, `notFound.*`: shell, menú por rol, placeholder y página no encontrada (T-005). Detalle en `docs/modules/shell.md`.
- Las claves de cada módulo se agregan en su propio archivo o sección; todo texto de UI va por Transloco, nunca hardcodeado.
- Tests: `shared/i18n/translations.spec.ts` verifica que `es.json` tenga las claves obligatorias.

## 5. Tailwind CSS v4

- `.postcssrc.json`: `{ "plugins": { "@tailwindcss/postcss": {} } }`.
- `src/styles.css`: `@import 'tailwindcss' source('./');`. El `source('./')` acota el escaneo a `src/` y evita que Tailwind lea `spartan-design/**/code.html`.
- No hay `tailwind.config.js`. Los tokens del diseño (colores, tipografía) llegan en T-004 (`tokens.css` / `primitives.css`).
- `angular.json` declara `src/styles.css` como estilo global y `inlineStyleLanguage: "css"`. El schematic de componentes genera `style: css`.
- Sin `@tailwindcss/forms` (decisión del humano).

## 6. Entornos y reemplazo por configuración

| Archivo | `apiUrl` | `fakeModules` | `keycloak` |
|---|---|---|---|
| `src/environments/environment.ts` (dev, por defecto) | `http://localhost:5000/api` | `[]` | `{ url: 'http://localhost:8080', realm: 'spartan-gym', clientId: 'spartan-gym-web' }` |
| `src/environments/environment.prod.ts` | `/api` | `[]` | Mismos valores hasta que se defina el despliegue |

- Tipo común: `src/environments/environment.model.ts` (`interface Environment`). Ambos archivos lo tipan explícitamente.
- `keycloak` (T-007) no tiene secretos: el client `spartan-gym-web` es público (PKCE S256). `fakeSession` se eliminó en T-007.
- `angular.json`, configuración `production`: `fileReplacements` reemplaza `environment.ts` por `environment.prod.ts`. La configuración `development` no reemplaza.
- No hay `production` ni `googleClientId` en el entorno: el modo productivo se decide con `isDevMode()`.
- Verificado: el bundle de producción contiene `"/api"` y no contiene `localhost:5000`.

## 7. Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala dependencias. |
| `npm start` (`ng serve`) | Dev server en `http://localhost:4200` (configuración development). |
| `npm run build` | Build de producción (`fileReplacements` activo). |
| `npx ng build --configuration development` | Build de desarrollo. |
| `npm test` (`ng test`) | Tests unitarios con vitest. Para una corrida única: `npx ng test --watch=false`. |
| `npm run lint` (`ng lint`) | ESLint sobre `src/**/*.ts` y `src/**/*.html`. |

## 8. Lint y reglas de capas

`eslint.config.js` (flat config, CJS):

- `tseslint.configs.recommended`, `tseslint.configs.stylistic` y `angular.configs.tsRecommended` para `**/*.ts`. Prefijos de selector permitidos: `app` y `sg`.
- `angular.configs.templateRecommended` y `templateAccessibility` para `**/*.html`.
- `no-restricted-imports` por capa, según la tabla de la sección 2. Prueba negativa hecha en T-003: importar `signal` desde `@angular/core` dentro de `core/` falla el lint.
- Ignorados: `dist/`, `.angular/`, `coverage/`, `.verify/`, `spartan-design/`.
- No se usa `eslint.configs.recommended` (ver sección 9).

## 9. Notas abiertas y deuda técnica

- **`void useFake` en `provideDataLayer`**: se borra con el primer módulo que se registre.
- **`@Injectable` vs `@Service`**: T-003 usa `@Injectable` en `data/` y `shared/`. Pendiente definir la convención del equipo (Q1 del plan).
- **`eslint.configs.recommended` omitido**: el plan lo incluía, pero `@eslint/js` no está instalado como dependencia (con ESLint 10 es transitiva y no se declara). `tseslint.configs.recommended` ya incluye el override de reglas de ESLint, así que se pierden pocas reglas core de JS (p. ej. `no-debugger`, `no-dupe-keys`), casi todas cubiertas por el compilador. Si el humano quiere esas reglas: `npm i -D @eslint/js` y agregarlo a `extends`. Decisión opcional del humano.
- **Deriva en la skill `create-api-repository`**: el ejemplo usa `apiUrl` sin `/api`. El valor real es `http://localhost:5000/api`, y la convención es `apiUrl` sin barra final. Corrección pendiente en la skill (la hace un humano).
- **Ruta desconocida**: sin sesión lleva a `/auth/login` (sin URL de retorno); con sesión muestra "Página no encontrada" (T-005 y T-007).
- **Sin pantallas**: T-003 no implementa pantallas; el diseño de referencia (`spartan-design/`) se usa desde T-004.

## 10. Estilos, primitivas `Sg*` y kit de desarrollo (T-004)

> Agregado en T-004. Los componentes de interfaz se documentan en `docs/ui-primitives.md`; la página `/ui-kit`, en `docs/modules/ui-kit.md`.

### 10.1 Estilos

`src/styles.css` importa, en este orden: Tailwind (con `source('./')`), `styles/fonts.css`, `styles/tokens.css` y `styles/primitives.css`.

- `styles/tokens.css`: bloque `@theme` y única fuente de color, tipografía, espaciado, sombras y radio. El radio es 0 por diseño (`--radius-control: 0`); los colores se definen con la paleta cerrada (`--color-*: initial` seguido de la paleta del diseño). Es el único archivo de `src/` con valores hexadecimales.
- `styles/primitives.css`: utilidades `@utility` que expresan el lenguaje visual del diseño (`forged`, `carved`, `slab`, `parchment`, `inlay`, `stone-bg`, `torchlight`, `spear`, `meander`, `blade`, `cut-tr`, `cut-tr-bl`). Usan solo variables de `tokens.css`, sin hex ni `rgb()` literales (los derivados se calculan con `color-mix()`). Las clases de Tailwind se escriben completas en el código para que el compilador las detecte; no se arman por concatenación.
- `styles/fonts.css`: declaraciones `@font-face` locales para Libre Caslon Text, Chivo, Space Grotesk y Material Symbols Outlined. Las rutas son `/fonts/...`.
- Ninguna hoja ni plantilla pide recursos externos (Google Fonts, CDN, `transparenttextures`). Verificado con grep en T-004.

### 10.2 Fuentes e íconos (`public/fonts`)

- Origen y licencias: `public/fonts/README.md` (tabla con versión, licencia y origen). Libre Caslon Text, Chivo y Space Grotesk son SIL OFL 1.1; Material Symbols Outlined es Apache 2.0. Cada carpeta conserva su licencia.
- Los `.woff2` se obtienen de los paquetes `@fontsource` con `npm pack`, sin agregarlos como dependencias del proyecto. Solo se copian los archivos usados (subconjunto `latin`).
- Material Symbols usa un subconjunto: `public/fonts/material-symbols/icons.txt` lista los íconos (orden alfabético, requerido por la API). Para agregar un ícono: sumarlo a `icons.txt`, regenerar el subconjunto con los comandos del README y sumarlo al catálogo de `/ui-kit`. Un ícono fuera del subconjunto se dibuja como texto con su nombre.
- `public/patterns/meander.svg` (la greca) no lleva hex ni atributo `fill`: se usa como máscara CSS, así que solo importa su alfa y el color lo aporta `tokens.css`.
- Tamaño: el subconjunto de íconos pesa unos 8,7 kB. El bundle inicial de producción pesa 238,44 kB sin comprimir (62,86 kB transferidos), con la CSS de tokens y utilidades incluida.

### 10.3 `shared/ui`: primitivas y barrel

- Carpeta `src/app/shared/ui/` con una subcarpeta por primitiva (ts, html, spec) y el barrel `index.ts`. Los consumidores importan desde el barrel; los tipos (`SgBadgeTone`, `SgButtonVariant`, `SgCardCut`, `SgCardTone`, `SgStateKind`, `SgPaginationLabels`) se exportan con `export type`.
- Criterio componente/directiva: una **directiva** extiende un elemento nativo y conserva su semántica y atributos (`button[sgButton]`, `input[sgInput]`, `select[sgInput]`, `textarea[sgInput]`, `table[sgTable]`), así que `disabled`, `type` y el teclado siguen funcionando sin reimplementarlos. Un **componente** tiene plantilla propia o una estructura que el consumidor no debe escribir (`sg-icon`, `sg-field`, `sg-card`, `sg-badge`, `sg-stat`, `sg-phalanx-bar`, `sg-state-panel`, `sg-pagination`).
- Reglas de las primitivas: sin textos fijos (todo llega por input o por proyección); sin `ngClass`, `ngStyle`, `@HostBinding` ni `OnPush`; sin `standalone: true` explícito; `focus-visible` en todo lo interactivo.
- `pagination/page-window.ts` calcula la ventana de páginas con elipsis; tiene su propio spec.
- Tests (vitest): paginación (cálculo de páginas, ventana, extremos, `aria-current`, `pageChange`), barra de falange (límites 0..100), tarjeta (tono, incrustación, corte), ícono (relleno) y panel de estado (`role` según el tipo).

### 10.4 Página de desarrollo `/ui-kit` y exclusión de producción

- Mecanismo: `src/app/dev.routes.ts` exporta las rutas de desarrollo (`ui-kit`) y `app.routes.ts` las incluye. En `angular.json`, la configuración `production` reemplaza `dev.routes.ts` por `dev.routes.prod.ts` (lista vacía) con `fileReplacements`, y excluye `i18n/uikit/**` de los assets con `assets.ignore`.
- Resultado: el build de producción no contiene `ui-kit`, `UiKit` ni `uikit`, y `dist/.../i18n/` solo tiene `es.json`. El build de desarrollo sí incluye la página.
- Textos de la página: claves `uikit.*` en `public/i18n/uikit/es.json`, cargadas con `provideTranslocoScope('uikit')` en las rutas de la página. Esa carpeta queda fuera del build de producción.
- Cómo se verifica: `npm run build` (producción) y un grep de `ui-kit|UiKit|uikit` sobre `dist/`. Ver `docs/modules/ui-kit.md`.
- La página no tiene guards: solo existe en desarrollo y se abre sin sesión.

### 10.5 Verificación visual (Playwright)

- `playwright` `^1.66.1` es devDependency (`package.json`). Scripts: `scripts/screenshot.mjs` (captura de una ruta o de un selector, con `focus=` o `hover=` y `SCALE` para mirar bordes) y `scripts/crop.mjs` (recorte de la referencia de `spartan-design/`).
- En una máquina nueva, después de `npm install`: `npx playwright install chromium`. Sin ese paso, los scripts no arrancan.
- Los scripts usan `http://localhost:4200`: levantar `ng serve` antes y apagarlo al terminar. Los scripts salen con código 1 si hay errores de consola o peticiones externas.
- En Git Bash, anteponer `MSYS_NO_PATHCONV=1` al llamar a `screenshot.mjs` para que la ruta de salida no se convierta.
- Las capturas van a `.verify/`, que está ignorada por git.

## 11. Sesión, shell y rutas por rol (T-005)

> Agregado en T-005. Detalle de pantallas y menú en `docs/modules/shell.md`.

### 11.1 Sesión

- `core/auth/session.model.ts`: `UserRole = 'client' | 'employee' | 'admin'` (los mismos valores que `spartan-backend/docs/contracts/auth.md`), `Session { name, roles[] }` y `primaryRole(roles)`. Con varios roles manda la prioridad `admin > employee > client`; sin roles devuelve `null`.
- `core/auth/session.provider.ts`: `SessionProvider` es clase abstracta (sin Angular) con `session$: Observable<Session>`. Emite el valor vigente de forma síncrona al suscribirse.
- `data/auth/keycloak-session.provider.ts`: `KeycloakSessionProvider`, registrado por `provideKeycloakAuth(environment.keycloak)` en `app.config.ts`. Es la única implementación de `SessionProvider`. Solo `data/auth/` importa `keycloak-js`.
- La sesión nunca se lee del almacenamiento: `spartan_token` se guarda y se borra, pero el estado vive en memoria y sale del token de Keycloak. `layout/` y `features/` no cambiaron.
- Detalle completo (flujo, guards, 401/403, logout, configuración y verificación): `docs/modules/auth.md`.

### 11.2 Capa de presentación del shell

- `layout/shell/Shell` es el único componente de `layout/` que inyecta `SessionProvider`. Lee la sesión con `toSignal(..., { requireSync: true })` y pasa a `Topbar`, `Sidebar` y `Footer` solo datos (rol, nombre, navegación).
- `layout/navigation.ts`: `NAVIGATION` define por rol las entradas (`path`, `labelKey`, `icon`) y el botón destacado opcional (`action`). Solo Client tiene botón.
- `shared/navigation/home-url.ts`: `homeUrl(role)` devuelve `/<rol>/dashboard` o `null`. Lo usan la redirección de `/` y la página "no encontrado".

### 11.3 Rutas

- `app.routes.ts` declara el shell (`loadComponent`) con tres áreas (`admin`, `employee`, `client`). Cada área redirige su ruta vacía a `dashboard`. Las 14 rutas usan `loadComponent` a `ComingSoonPage` y pasan la clave de sección por `data.titleKey`.
- `''` redirige a `homeRedirect`: sin sesión, `/auth/login`; con sesión, `homeUrl(primaryRole(roles))`, o `/auth/no-access` sin roles.
- Cada área tiene `roleGuard(rol)`. Sin sesión va a `/auth/login` con `returnUrl`; sin roles, a `/auth/no-access`; con otro rol, al inicio de su rol principal.
- `auth/login` (`loginGuard`) y `auth/no-access` (`noAccessGuard`) quedan fuera del shell. `**` usa `notFoundGuard` y carga `NotFoundPage`.
- `withComponentInputBinding()` está activo en `provideRouter`, así que `ComingSoonPage` recibe `titleKey` como input.
- Las rutas están escritas una por una (no se generan desde `NAVIGATION`). Cada ticket reemplaza solo su línea. Los guards por área están desde T-007.

### 11.4 Reglas que aplican

- `layout/` no importa `data/` ni `features/`, tampoco en sus specs. Los specs usan un stub de `SessionProvider`.
- Textos de la UI solo por Transloco (`shell.*`, `roles.*`, `nav.*`, `comingSoon.*`, `notFound.*`).
- Estilos: sin hexadecimales nuevos fuera de `styles/tokens.css`; radio 0 (`rounded-control`).
