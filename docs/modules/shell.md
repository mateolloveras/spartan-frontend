# Módulo: Shell de la aplicación y menú por rol

> Documento vivo. Creado en T-005; actualizado en T-007 (sesión real con Keycloak). Setup transversal, no es una pantalla de negocio. Sin endpoints y sin `fakeModules`. Arquitectura en `docs/architecture.md`, sección 11. Login, sesión y guards en `docs/modules/auth.md`.

## Qué es

Contenedor común de todas las pantallas autenticadas: barra lateral con el menú del rol, barra superior con la marca y el rol, pie y área de contenido. También define las rutas de cada rol, que por ahora muestran un placeholder.

## Sesión

| Pieza | Dónde | Qué hace |
|---|---|---|
| `SessionProvider` | `core/auth/session.provider.ts` | Clase abstracta. Expone `session$` (emite el valor vigente al suscribirse) y `login`/`logout`. |
| `Session`, `UserRole`, `primaryRole` | `core/auth/session.model.ts` | `roles` puede venir vacío o con varios. Prioridad `admin > employee > client`. |
| `KeycloakSessionProvider` | `data/auth/keycloak-session.provider.ts` | Implementación real. Los roles y el nombre salen del token de Keycloak. |

El nombre que muestra la barra lateral sale de `name` del token, o de `preferred_username` si falta. Con `roles: []` el shell no muestra menú ni etiqueta de rol, y la ruta raíz lleva a `/auth/no-access`.

## Rutas

| Ruta | Pantalla | Notas |
|---|---|---|
| `/` | Redirección | Sin sesión, `/auth/login`. Con sesión, `homeUrl(primaryRole(roles))`. Sin roles, `/auth/no-access`. |
| `/admin` | Redirección | Va a `/admin/dashboard`. Solo rol `admin`. |
| `/admin/dashboard`, `/admin/users`, `/admin/plans`, `/admin/memberships`, `/admin/schedules` | `ComingSoonPage` | Dentro del shell. Solo rol `admin`. |
| `/employee` | Redirección | Va a `/employee/dashboard`. Solo rol `employee`. |
| `/employee/dashboard`, `/employee/classes`, `/employee/workouts`, `/employee/clients` | `ComingSoonPage` | Dentro del shell. Solo rol `employee`. |
| `/client` | Redirección | Va a `/client/dashboard`. Solo rol `client`. |
| `/client/dashboard`, `/client/schedules`, `/client/workouts`, `/client/memberships`, `/client/log-workout` | `ComingSoonPage` | Dentro del shell. Solo rol `client`. `log-workout` es el botón destacado. |
| `/auth/login` | `LoginPage` | Fuera del shell. Con sesión, lleva a la URL de retorno o al inicio. |
| `/auth/no-access` | `NoAccessPage` | Fuera del shell. Autenticado sin roles de la aplicación. |
| `**` (cualquier otra ruta) | `NotFoundPage` | Fuera del shell. Sin sesión va a `/auth/login`. |
| `/ui-kit` | Kit de desarrollo | Solo en build de desarrollo (`docs/modules/ui-kit.md`). Sin guards. |

Una URL de un área que el usuario no tiene va al inicio de su rol principal. Las reglas completas (con sesión y sin ella) están en `docs/modules/auth.md`.

Las rutas están en `src/app/app.routes.ts`. Cada una usa `loadComponent`. La clave de sección llega como `data.titleKey`.

## Menú por rol

Las entradas salen de `layout/navigation.ts`. Orden, íconos y texto:

| Rol | Entradas (texto, ícono Material Symbols) |
|---|---|
| Administrador | War Room (`shield`), Usuarios (`admin_panel_settings`), Planes (`payments`), Membresías (`description`), Horarios (`calendar_month`) |
| Empleado | Mi Día (`shield`), Mis Clases (`calendar_month`), Rutinas (`fitness_center`), Mis Clientes (`groups`) |
| Cliente | Mi Fortress (`shield`), Horarios (`calendar_month`), Mis Rutinas (`fitness_center`), Mi Membresía (`description`). Botón destacado: Registrar entrenamiento (`add`) |

- La entrada de la ruta actual lleva `aria-current="page"` y se ve con fondo de color primario.
- El botón destacado existe solo para Cliente.
- Al pie de la barra lateral, para los tres roles, hay un botón "Salir" (ícono `logout`). En Cliente va debajo de "Registrar entrenamiento". Cierra la sesión en Keycloak y vuelve a `/auth/login`.

## Elementos del shell

- **Barra superior** (fija, alto 80 px): marca `MOLON LABE` a la izquierda. A la derecha, ícono `account_circle` y el rol (`Administrador`, `Empleado` o `Cliente`). No tiene enlaces.
- **Barra lateral** (fija, ancho 256 px, debajo de la superior): `STRATEGOS` y el nombre de la sesión. Debajo, el menú del rol y, al pie, "Salir".
- **Pie** (dentro del área de contenido): `MOLON LABE` y `© 480 a. C. Molon Labe Gym. Victoria o muerte.`. No tiene enlaces.
- **Área de contenido**: a la derecha de la lateral, debajo de la superior.

Solo escritorio. No hay menú móvil.

## Estados de la UI

- El shell no tiene estados de carga ni de error propios: la sesión ya está resuelta cuando se muestra (la app espera la inicialización antes de navegar).
- `ComingSoonPage`: estado fijo "Próximamente" con la descripción. Sin datos ni acciones.
- `NotFoundPage`: texto y botón "Volver al inicio", que lleva a `homeUrl` del rol. Sin rol, el botón apunta a `/`, que lleva a `/auth/no-access`.

## Textos (Transloco, `public/i18n/es.json`)

| Clave | Uso |
|---|---|
| `shell.brand` | `MOLON LABE` (barra superior y pie) |
| `shell.title` | `STRATEGOS` (cabecera de la lateral) |
| `shell.footer` | Leyenda del pie |
| `shell.navLabel` | Etiqueta accesible del `nav` |
| `roles.admin`, `roles.employee`, `roles.client` | Rol en la barra superior |
| `nav.admin.*`, `nav.employee.*`, `nav.client.*` | Textos del menú. `nav.client.logWorkout` es el botón. |
| `common.logout` | Botón "Salir" de la barra lateral |
| `comingSoon.title`, `comingSoon.description` | Placeholder |
| `notFound.title`, `notFound.description`, `notFound.back` | Página no encontrada |

El nombre de la sesión no es una clave de Transloco.

## Accesibilidad

- `header`, `aside` con `nav` etiquetado, `main` y `footer`. Un solo `h1` por página.
- Foco visible en enlaces y botones.
- Íconos decorativos (`sg-icon` aplica `aria-hidden`).

## Limitaciones conocidas

- Con varios roles se muestra un solo menú (el del rol prioritario). Las otras áreas se abren por URL, pero no hay selector de rol.
- La página no encontrada es la misma para todos los roles.
- Solo escritorio.

## Verificación

- Tests de `core/auth`, `data/auth`, `shared/navigation`, `layout` (navegación, shell), `features/coming-soon`, `features/not-found`, `features/auth` y de rutas (`app.routes.spec.ts`). Los textos se leen de `es.json`.
- `npm run lint`, `npx ng test --watch=false` y `npm run build`. `/ui-kit` no aparece en `dist/`.
- Punta a punta con Keycloak y backend: `scripts/e2e-auth.mjs` (ver `docs/modules/auth.md`).

## Pendiente

- Pantallas de negocio de cada sección (hoy son placeholders).
- Selector de rol para usuarios con varios roles, si el equipo lo pide.
