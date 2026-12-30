# Changelog — SpartanGym Frontend

## [2026-12-29] — T-007 Keycloak en el frontend: login, interceptor y guards

### Agregado
- Inicio de sesión con Keycloak desde `/auth/login`: el botón "Entrar a la Falange" lleva al formulario de Keycloak. La aplicación no pide credenciales.
- Al volver del inicio de sesión, el usuario llega a la pantalla que había pedido (ruta, filtros y fragmento incluidos).
- Cierre de sesión con el botón "Salir" de la barra lateral (en Cliente, debajo de "Registrar entrenamiento") y en la página de sin acceso. Cierra también la sesión en Keycloak.
- Rutas protegidas por rol: cada área (`/admin`, `/employee`, `/client`) solo se abre con el rol correspondiente. Si la sesión no tiene ese rol, se lleva al inicio del rol principal.
- Página "Sin acceso" para usuarios autenticados que no tienen ningún rol de la aplicación.
- Estado de error en el login cuando Keycloak no responde, con botón "Reintentar". La aplicación nunca queda en pantalla en blanco.
- Al recargar, la sesión y la pantalla actual se conservan.
- Si la sesión vence o se pierde con la aplicación abierta, se vuelve al login conservando la pantalla actual.

### Cambiado
- La sesión del shell (nombre y roles) sale del token de Keycloak. Con varios roles, el menú y el inicio siguen la prioridad admin, employee y cliente; se puede entrar por URL a las áreas de los demás roles que la sesión tenga.
- La ruta raíz y las rutas desconocidas sin sesión llevan al login. Con sesión, la ruta desconocida muestra "Página no encontrada".
- La pantalla de login conserva el diseño de referencia, sin campos de usuario y contraseña, sin acceso por Google ni registro. Sus recursos se sirven desde la propia aplicación.
- Las llamadas a la API llevan el token de acceso. Si una llamada devuelve 401, se vuelve a iniciar sesión una sola vez por minuto. Un 403 se muestra como "No tenés permisos para ver esto." sin cerrar la sesión.

### Eliminado
- La sesión falsa en memoria (`fakeSession`, `InMemorySessionProvider` y `provideFakeSession`).

### Notas para el equipo
- Los guards son solo una ayuda de navegación: la autoridad sigue siendo el backend.
- El token de acceso se guarda en `localStorage` con la clave `spartan_token`. No se guardan el refresh token ni el ID token.
- La sesión se renueva solo cuando la aplicación llama a la API. Sin llamadas, Keycloak puede cerrarla por inactividad.
- Un cierre de sesión hecho en otra pestaña se detecta en la siguiente llamada a la API o al recargar.
- Configuración: `environment.keycloak` (URL, realm y client). Desarrollo y producción apuntan a `http://localhost:8080` hasta que se defina el despliegue.
- Solo escritorio.

## [2026-12-29] — T-005 Shell de la aplicación con menú por rol

### Agregado
- Barra lateral con el menú de cada rol (Administrador, Empleado y Cliente), con la sección actual marcada. El cliente tiene además el botón "Registrar entrenamiento".
- Barra superior con la marca y el rol de la sesión, y pie con la marca y la leyenda del gimnasio.
- Pantalla "Próximamente" para cada sección del menú. Todavía no tienen contenido.
- Página "Página no encontrada" para rutas inexistentes, con un botón que lleva al inicio del rol.
- Al entrar a la raíz, la aplicación lleva a la pantalla de inicio del rol de la sesión.
- Sesión falsa en memoria (nombre "Leónidas I", rol Cliente) hasta que se integre el inicio de sesión con Keycloak.

### Cambiado
- La ruta raíz ya no queda vacía: redirige a la pantalla de inicio del rol.
- El rol y el nombre de la sesión se configuran en el entorno (`fakeSession`) y se pueden cambiar para probar cada rol.

### Notas para el equipo
- Sin inicio de sesión ni control de acceso por ruta: cualquier usuario puede abrir las pantallas de otro rol por URL. Los guards y el login llegan en T-007.
- Sin rol en la sesión, el menú está vacío y el botón "Volver al inicio" de la página no encontrada vuelve a la misma página.
- Solo escritorio. No hay navegación para pantallas móviles.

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
