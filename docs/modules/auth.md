# Módulo: Autenticación (login, sesión, guards e interceptor)

> Documento vivo. Creado en T-007. Setup transversal. Consume `GET /auth/whoami` (`spartan-backend/docs/contracts/auth.md`). Arquitectura en `docs/architecture.md`, secciones 3.4 y 11.

## Qué hace

- Inicio de sesión con Keycloak (Authorization Code con PKCE S256). La aplicación no tiene campos de credenciales: el formulario es el de Keycloak.
- Sesión a partir del token de acceso: nombre y roles salen del token. Los roles se filtran a `client`, `employee` y `admin`.
- Rutas protegidas por rol, con retorno a la pantalla pedida después del login.
- Interceptor que agrega `Authorization: Bearer` a las llamadas a la API, y manejo de 401 y 403.
- Cierre de sesión en la aplicación y en Keycloak.

## Pantallas y rutas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/auth/login` | `LoginPage` (`features/auth/login/`) | Libre |
| `/auth/no-access` | `NoAccessPage` (`features/auth/no-access/`) | Autenticado sin roles de la aplicación |
| `/admin/**`, `/employee/**`, `/client/**` | Shell con el menú del rol | Solo el rol correspondiente |
| `/` | Redirección | Según la sesión (ver tabla de redirecciones) |
| Desconocida | `NotFoundPage` (fuera del shell) | Sin sesión, va al login sin URL de retorno |
| `/ui-kit` | Kit de desarrollo | Solo build de desarrollo, sin guards |

### Login

- Sin sesión, el botón "Entrar a la Falange" lleva a Keycloak. Mientras redirige, el botón queda deshabilitado.
- El diseño de referencia (`spartan-design/login/`) se conserva, con estos cambios: se quitan los campos de usuario y contraseña, el acceso con Google, el registro, el aviso de texto de efectos y las texturas externas. La imagen de fondo se sirve desde `public/images/`.
- Estado de error: si Keycloak no responde, aparece "No pudimos conectar con el portal" con botón "Reintentar" (recarga la página). En ese estado no se ofrece el botón de ingreso.

### Redirecciones

| Ruta | Sin sesión | Con sesión y rol | Con sesión sin roles |
|---|---|---|---|
| `/` | `/auth/login` | Inicio del rol principal (`/{rol}/dashboard`) | `/auth/no-access` |
| `/admin/**` (etc.) | `/auth/login?returnUrl=<ruta pedida>` | La pantalla, si tiene el rol. Si no, el inicio de su rol principal | `/auth/no-access` |
| `/auth/login` | Login | URL de retorno válida, o inicio | `/auth/no-access` |
| `/auth/no-access` | `/auth/login` | Inicio del rol principal | Se queda |
| Desconocida | `/auth/login` | "Página no encontrada" | `/auth/no-access` |

- Prioridad de roles: `admin > employee > client`. Define el menú, el inicio y la pantalla al que se llega desde `/`.
- Con varios roles, se puede entrar por URL a las áreas de todos ellos.
- Las redirecciones de guards son ayuda de navegación. La autoridad es el backend.

### Retorno a la URL pedida

- La ruta, la query y el fragmento pedidos viajan como `returnUrl` y vuelven después del login.
- Solo se aceptan rutas internas: empiezan con `/` y no con `//` ni `/\`, no tienen caracteres de control, y no son `/auth/login`. Cualquier otro valor se ignora y se va al inicio.
- Tras volver de Keycloak no quedan `code`, `state` ni tokens en la barra de direcciones.
- Recargar con sesión conserva la pantalla y su query.

## Sesión

| Pieza | Dónde | Qué hace |
|---|---|---|
| `Session`, `UserRole`, `primaryRole` | `core/auth/session.model.ts` | Modelo de sesión y prioridad de roles. |
| `SessionProvider` | `core/auth/session.provider.ts` | Contrato sin Angular: `session$`, `login(returnUrl?)`, `logout()`, `accessToken()`, `reauthenticate()`. |
| `KeycloakSessionProvider` | `data/auth/keycloak-session.provider.ts` | Implementación con `keycloak-js`. Única implementación registrada. |
| `toSession` | `data/auth/claims.mapper.ts` | Nombre (`name`, con respaldo en `preferred_username`) y roles de `realm_access.roles`, filtrados a `client`, `employee` y `admin`, sin duplicados. No usa ningún claim `role`. |
| `TokenStorage` | `data/auth/token.storage.ts` | Único lugar que toca `spartan_token`. Solo escribe y borra. |

- Inicio de la aplicación: `provideKeycloakAuth` corre `init` antes de la primera navegación (`check-sso`, PKCE S256). Si hay sesión, la app llama una vez a `GET /auth/whoami` sin esperar la respuesta, para que el interceptor se pruebe de punta a punta. La respuesta no se usa.
- "Sin sesión" y "sesión sin roles" son estados distintos.
- `spartan_token` (localStorage) guarda solo el access token. Se escribe al autenticar y al renovar, y se borra al salir, al fallar la renovación y al arrancar. Nunca se usa para decidir si hay sesión: la sesión vive en memoria.
- El refresh token y el ID token no se guardan.
- `keycloak-js` se importa solo desde `data/auth/`.

### Renovación del token

- No hay refresco en segundo plano. Antes de cada llamada a la API, si el token vence en menos de 30 s, se renueva. Las llamadas concurrentes comparten la renovación.
- Así la sesión vence por inactividad según Keycloak: si no hay llamadas, no se renueva.
- Si la renovación falla (incluida la red), se cierra la sesión local y la app vuelve al login conservando la pantalla.

## Interceptor

- `data/auth/auth.interceptor.ts`, registrado en `app.config.ts`.
- Agrega `Authorization: Bearer <access token>` solo a URLs que sean exactamente `API_BASE_URL` o empiecen con `API_BASE_URL/`. No recibe el token `…/api-otro`, los JSON de i18n ni Keycloak.
- Sin sesión, la llamada sale sin header. Si la renovación falla, el llamador recibe un 401 sintético.

## 401, 403 y reautenticación

| Respuesta | Qué hace la app |
|---|---|
| 401 de la API | Se propaga como `AppError` `unauthorized`. Se intenta reautenticar: vuelve a Keycloak y regresa a la URL actual. |
| 403 de la API | Se propaga como `AppError` `forbidden` (mensaje "No tenés permisos para ver esto."). No reautentica ni cierra la sesión. |

- Antibucle: como máximo una reautenticación automática cada 60 s por pestaña. La marca vive en `sessionStorage` y sobrevive a la redirección. Un 401 posterior dentro de ese lapso solo propaga el error.
- Si `sessionStorage` no está disponible, no hay reautenticación automática.
- Durante el cierre de sesión no se reautentica, para que la navegación de logout no quede pisada.
- No hay pantalla de 403 todavía. Las páginas de negocio lo mostrarán con `sg-state-panel` (`kind="error"`, `errors.forbidden`).

## Logout

- Botón "Salir" (`common.logout`) en la barra lateral y en `/auth/no-access`. Sin diálogo de confirmación.
- Borra `spartan_token`, cierra la sesión en Keycloak (con `id_token_hint`) y vuelve a `/auth/login`.
- Si se llega a la página por "Atrás" desde la caché del navegador (bfcache), la app se recarga.
- Después de salir, entrar por URL a un área protegida lleva al login, y Keycloak pide credenciales otra vez.

## Errores de inicio y tiempos

- La inicialización de Keycloak tiene un tope de 9 s. El sondeo silencioso (`check-sso`) tiene un tope propio de 5 s. Si cualquiera falla, la app arranca sin sesión y muestra el estado de error del login, dentro de 10 s.
- Un resultado tardío de la inicialización se ignora.
- Si `login()` falla dentro de la app, se muestra el mismo estado de error.
- Si Keycloak cae después de que el navegador ya salió hacia él, la página de error es la del navegador, no la de la app.

## Configuración

| Clave | Dónde | Valor |
|---|---|---|
| `environment.keycloak.url` | `src/environments/environment.ts` y `environment.prod.ts` | `http://localhost:8080` |
| `environment.keycloak.realm` | Ídem | `spartan-gym` |
| `environment.keycloak.clientId` | Ídem | `spartan-gym-web` (client público, sin secreto) |
| `environment.apiUrl` | Ídem | Dev: `http://localhost:5000/api`. Prod: `/api` |

- `environment.prod.ts` tiene los mismos valores de Keycloak hasta que se defina el despliegue. Ese valor debe cambiarse antes de publicar.
- El client `spartan-gym-web` debe tener como redirect y web origin `http://localhost:4200` en desarrollo (ya viene en el realm del backend).
- Sin secretos en el frontend.

## Cómo levantar todo en local

Requisitos: Docker (Docker Desktop o equivalente), .NET 10 SDK, Node.js y npm.

1. **Backend, base y Keycloak** (`spartan-backend/`):
   - Crear `.env` desde `.env.example` y completar las claves. El `.env` no se versiona.
   - `docker compose up -d` (levanta PostgreSQL y Keycloak 26.8.4 en `http://localhost:8080`).
   - Cargar los usuarios de prueba: `docker compose exec keycloak bash /opt/keycloak/seed/seed-users.sh`. En Git Bash en Windows, anteponer `MSYS_NO_PATHCONV=1`. Los usuarios son `client@`, `employee@` y `admin@spartan-gym.test`, con su rol.
   - `dotnet run --project src/SpartanGym.Presentation`. La API queda en `http://localhost:5000/api`.
   - Verificar: `curl -s http://localhost:5000/api/health`.
2. **Frontend** (`spartan-frontend/`):
   - `npm install`.
   - `npm start` (`ng serve`, `http://localhost:4200`).
3. **Probar a mano**: abrir `http://localhost:4200`, entrar con uno de los usuarios de prueba y verificar que llega a su inicio.

Detalle de Keycloak, realm y seed en `spartan-backend/docs/setup.md`, sección Keycloak.

## Verificación punta a punta: `scripts/e2e-auth.mjs`

Requiere que estén levantados Keycloak (8080) con los usuarios de prueba, el backend (5000) y `ng serve` (4200).

```bash
cd spartan-frontend
node scripts/e2e-auth.mjs
```

- Usa `playwright` (devDependency). En una máquina nueva: `npx playwright install chromium`.
- Lee las contraseñas de los usuarios de prueba de `spartan-backend/.env` (`KEYCLOAK_SEED_{CLIENT|EMPLOYEE|ADMIN}_PASSWORD`). Si falta una clave, informa solo su nombre y sale con código 1.
- Lo que cubre, para cada rol: login real, llegada a su inicio con su menú, `whoami` con header Bearer y status 200, almacenamiento (solo el access token), bloqueo de la URL de otro rol, recarga que conserva sesión y URL, logout y nuevo login pedido por Keycloak. Además, retorno con URL pedida, rechazo de `returnUrl` externas, Keycloak caído y sondeo colgado (error y "Reintentar" en 10 s) y antibucle de 401.
- La salida es una línea `OK` o `FALLA` por check, y código 0 si todos pasan.
- No guarda trace, video, HAR, `storageState` ni capturas de la pantalla de Keycloak, y no imprime contraseñas ni tokens.
- No corre en CI. Es una verificación manual del ticket.

## Tests unitarios

- `data/auth`: mapeo de claims, almacenamiento del token, antibucle, provider, interceptor y providers.
- `core/auth`: `session.model` y `return-url`.
- `shared/navigation`: guards y redirección por pérdida de sesión.
- `features/auth`: login y no-access.
- `npx ng test --watch=false`, `npm run lint` y `npm run build`.

## Limitaciones conocidas

- Sin refresco en segundo plano: la sesión vence según Keycloak por inactividad. Con la pestaña abierta y sin llamadas a la API, la app no se entera hasta la siguiente llamada o recarga.
- Un cierre de sesión hecho en otra pestaña se detecta en la siguiente llamada a la API o al recargar.
- El antibucle de 60 s es por pestaña. Si `sessionStorage` no está disponible, un 401 no reautentica.
- Sin pantalla de 403 todavía; llega como `AppError` `forbidden`.
- Con varios roles, el menú es el del rol prioritario. No hay selector.
- La página de error de Keycloak, si cae después de salir hacia él, no la controla la app.
- Sin registro de usuarios, recuperación de contraseña ni tema visual de Keycloak: quedan fuera del ticket.
- Solo escritorio.
- `environment.prod.ts` apunta a `localhost:8080` hasta que se defina el despliegue.
- Los guards son UX. El backend valida el token y los roles en cada llamada.
