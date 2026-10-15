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
│   ├── errors/  AppError, AppErrorKind
│   └── shared/  Page<T>
├── data/        Única capa con HTTP y snake_case. Implementa los contratos de core/.
│   ├── api-config.ts       API_BASE_URL (InjectionToken)
│   ├── data.providers.ts   provideDataLayer(fakeModules)
│   └── shared/
│       ├── http-error.ts        toAppError, mapHttpError
│       └── provide-repository.ts provideRepository(token, {http, fake}, useFake)
├── features/    Pantallas por módulo (store con signals, páginas). Vacía en T-003.
├── shared/      Código transversal de UI y soporte. Hoy: shared/i18n/.
│   └── i18n/    provideAppI18n(), TranslocoHttpLoader
├── layout/      Shell de la aplicación. Vacía en T-003 (T-005).
├── app.config.ts   Composición de providers
├── app.routes.ts   Rutas (vacías en T-003)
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

- `app.config.ts` registra `provideHttpClient()` **sin interceptores**. T-007 agrega el interceptor de autenticación, que debe adjuntar el token solo a URLs que empiecen con `API_BASE_URL` (el loader de Transloco también usa `HttpClient` para `/i18n/*.json`).
- El formato de JSON es snake_case en el wire; la conversión a camelCase y a los modelos de `core/` ocurre en `data/`.

## 4. i18n con Transloco

- Idioma por defecto y único: `es` (`availableLangs: ['es']`, `defaultLang: 'es'`).
- `provideAppI18n()` (en `shared/i18n/i18n.providers.ts`): `reRenderOnLangChange: true`, `prodMode: !isDevMode()`.
- Loader: `TranslocoHttpLoader` pide `/i18n/<lang>.json`, es decir `public/i18n/es.json`, que se sirve como asset.
- Claves globales en `public/i18n/es.json`:
  - `errors.validation`, `errors.unauthorized`, `errors.forbidden`, `errors.not-found`, `errors.conflict`, `errors.unknown`: mensaje por `AppErrorKind`.
  - `common.retry`: botón "Reintentar".
  - `form.errors.required`, `form.errors.minlength`, `form.errors.email`, `form.errors.invalid`: mensajes de validación de formularios.
- Las claves de cada módulo se agregan en su propio archivo o sección; todo texto de UI va por Transloco, nunca hardcodeado.
- Tests: `shared/i18n/translations.spec.ts` verifica que `es.json` tenga las claves obligatorias.

## 5. Tailwind CSS v4

- `.postcssrc.json`: `{ "plugins": { "@tailwindcss/postcss": {} } }`.
- `src/styles.css`: `@import 'tailwindcss' source('./');`. El `source('./')` acota el escaneo a `src/` y evita que Tailwind lea `spartan-design/**/code.html`.
- No hay `tailwind.config.js`. Los tokens del diseño (colores, tipografía) llegan en T-004 (`tokens.css` / `primitives.css`).
- `angular.json` declara `src/styles.css` como estilo global y `inlineStyleLanguage: "css"`. El schematic de componentes genera `style: css`.
- Sin `@tailwindcss/forms` (decisión del humano).

## 6. Entornos y reemplazo por configuración

| Archivo | `apiUrl` | `fakeModules` |
|---|---|---|
| `src/environments/environment.ts` (dev, por defecto) | `http://localhost:5000/api` | `[]` |
| `src/environments/environment.prod.ts` | `/api` | `[]` |

- Tipo común: `src/environments/environment.model.ts` (`interface Environment`). Ambos archivos lo tipan explícitamente.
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
- **Interceptor de T-007**: debe filtrar por `API_BASE_URL` (ver 3.4).
- **Ruta desconocida**: `app.routes.ts` está vacío hasta T-005/T-007; una URL inexistente deja un error de router en consola. Esperado.
- **Sin pantallas**: T-003 no implementa pantallas; el diseño de referencia (`spartan-design/`) se usa desde T-004.
