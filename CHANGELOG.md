# Changelog — SpartanGym Frontend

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
