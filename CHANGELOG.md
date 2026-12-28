# Changelog — SpartanGym Frontend

## [2026-12-28] — T-004 Tokens de diseño y primitivas base Sg*

### Agregado
- Paleta, tipografía, escala de espaciado, sombras y radio 0 del diseño de Molon Labe, definidos una sola vez para toda la aplicación.
- Fuentes Libre Caslon Text, Chivo, Space Grotesk y el subconjunto de íconos Material Symbols, servidas desde la propia aplicación. No se piden fuentes a servicios externos.
- Utilidades visuales del diseño: forjado, tallado, losa, pergamino, incrustación dorada, fondo de piedra, luz de antorcha, divisor de lanza, greca, hoja y cortes diagonales.
- Once componentes base de interfaz: ícono, botón, campo de texto, campo con etiqueta y ayuda, tarjeta, insignia, estadística, barra de falange, panel de estado, tabla y paginación.
- Página de desarrollo `/ui-kit` con todas las variantes y estados de los componentes. Solo existe en el build de desarrollo; no se incluye en producción.
- Verificación visual de los componentes contra los diseños de referencia con Playwright (dependencia de desarrollo).

### Cambiado
- La hoja de estilos principal importa las fuentes, los tokens y las utilidades visuales.
- Las rutas de desarrollo se cargan solo en el build de desarrollo.

### Notas para el equipo
- En una máquina nueva, después de `npm install`, correr `npx playwright install chromium` para habilitar la verificación visual.
- Los componentes se importan desde `src/app/shared/ui` (barrel `index.ts`).

## [2026-10-15] — T-003 Proyecto Angular 22 base: capas, Tailwind, Transloco y capa de datos

### Agregado
- Estructura del proyecto por capas: `core/` (modelos y contratos, sin Angular), `data/` (única capa con HTTP), `features/`, `shared/` y `layout/`.
- Modelo de error de la aplicación (`AppError`) con seis tipos: validación, sesión vencida, sin permisos, no encontrado, conflicto y error inesperado. Los errores de la API se traducen a estos tipos antes de llegar a la pantalla.
- Modelo de paginación (`Page<T>`) para listados.
- Textos de la interfaz en español con Transloco: mensajes de error (`errors.*`), botón de reintentar (`common.retry`) y mensajes de validación de formularios (`form.errors.*`).
- Tailwind CSS v4 disponible en la aplicación.
- Entorno de desarrollo apuntando a `http://localhost:5000/api` y entorno de producción apuntando a `/api` (mismo origen).
- Lint con reglas que impiden que `core/` dependa de Angular y que las capas se importen entre sí en sentido prohibido (`npm run lint`).
- Exclusión de `.verify/` en `.gitignore`.

### Cambiado
- La configuración de la aplicación registra la capa de datos y la URL base de la API; la aplicación queda lista para que cada módulo agregue su carpeta.
- `src/styles.scss` pasa a `src/styles.css`.
- `index.html` declara el idioma español y el título "Molon Labe".
- `environment.ts` y `environment.prod.ts` pasan a tener `apiUrl` y `fakeModules`; se quitó `googleClientId`. El build de producción reemplaza el entorno de desarrollo por el de producción.
- La ruta raíz no lleva a ninguna pantalla todavía: el shell llega en T-005 y el login en T-007.

### Eliminado
- Login anterior con JWT propio y Google (servicio de autenticación, guards de sesión y de rol, interceptor de token y pantallas de login y de dashboards de admin, employee y client). T-005 agrega el shell con menú por rol y T-007 agrega el login con Keycloak, guards e interceptor.
- Clave `spartan_token` del almacenamiento local: deja de usarse.
- Dependencia de `googleClientId` en el entorno.
