# Módulo: Shell de la aplicación y menú por rol

> Documento vivo. Creado en T-005. Setup transversal, no es una pantalla de negocio. Sin endpoints y sin `fakeModules`: la sesión es falsa y está en memoria (`environment.fakeSession`) hasta T-007 (Keycloak). Arquitectura en `docs/architecture.md`, sección 11.

## Qué es

Contenedor común de todas las pantallas autenticadas: barra lateral con el menú del rol, barra superior con la marca y el rol, pie y área de contenido. También define las rutas de cada rol, que por ahora muestran un placeholder.

## Sesión

| Pieza | Dónde | Qué hace |
|---|---|---|
| `SessionProvider` | `core/auth/session.provider.ts` | Clase abstracta. Expone `session$` (síncrona al suscribirse). |
| `Session`, `UserRole`, `primaryRole` | `core/auth/session.model.ts` | `roles` puede venir vacío o con varios. Prioridad `admin > employee > client`. |
| `InMemorySessionProvider`, `provideFakeSession` | `data/auth/in-memory-session.provider.ts` | Implementación en memoria, registrada en `app.config.ts`. |
| Valor de prueba | `environment.ts` y `environment.prod.ts` (`fakeSession`) | `{ name: 'Leónidas I', roles: ['client'] }` en ambos. |

Para probar otro rol se cambia `roles` en `environment.ts`. Con `roles: []`, el shell queda sin menú ni etiqueta de rol y la raíz lleva a `/not-found`.

## Rutas

| Ruta | Pantalla | Notas |
|---|---|---|
| `/` | Redirección | `homeUrl(primaryRole(roles))`. Sin rol va a `/not-found`. |
| `/admin` | Redirección | Va a `/admin/dashboard`. |
| `/admin/dashboard`, `/admin/users`, `/admin/plans`, `/admin/memberships`, `/admin/schedules` | `ComingSoonPage` | Dentro del shell. |
| `/employee` | Redirección | Va a `/employee/dashboard`. |
| `/employee/dashboard`, `/employee/classes`, `/employee/workouts`, `/employee/clients` | `ComingSoonPage` | Dentro del shell. |
| `/client` | Redirección | Va a `/client/dashboard`. |
| `/client/dashboard`, `/client/schedules`, `/client/workouts`, `/client/memberships`, `/client/log-workout` | `ComingSoonPage` | Dentro del shell. `log-workout` es el botón destacado. |
| `**` (cualquier otra ruta, incluida `/auth/login` hasta T-007) | `NotFoundPage` | Fuera del shell. |
| `/ui-kit` | Kit de desarrollo | Solo en build de desarrollo (`docs/modules/ui-kit.md`). |

Las rutas están en `src/app/app.routes.ts`. Cada una usa `loadComponent`. La clave de sección llega como `data.titleKey`.

## Menú por rol

Las entradas salen de `layout/navigation.ts`. Orden, íconos y texto:

| Rol | Entradas (texto, ícono Material Symbols) |
|---|---|
| Administrador | War Room (`shield`), Usuarios (`admin_panel_settings`), Planes (`payments`), Membresías (`description`), Horarios (`calendar_month`) |
| Empleado | Mi Día (`shield`), Mis Clases (`calendar_month`), Rutinas (`fitness_center`), Mis Clientes (`groups`) |
| Cliente | Mi Fortress (`shield`), Horarios (`calendar_month`), Mis Rutinas (`fitness_center`), Mi Membresía (`description`). Botón destacado al pie: Registrar entrenamiento (`add`) |

- La entrada de la ruta actual lleva `aria-current="page"` y se ve con fondo de color primario.
- El botón destacado existe solo para Cliente.

## Elementos del shell

- **Barra superior** (fija, alto 80 px): marca `MOLON LABE` a la izquierda. A la derecha, ícono `account_circle` y el rol (`Administrador`, `Empleado` o `Cliente`). No tiene enlaces.
- **Barra lateral** (fija, ancho 256 px, debajo de la superior): `STRATEGOS` y el nombre de la sesión. Debajo, el menú del rol. Sin entradas de Settings ni de salida (T-007 agrega el cierre de sesión).
- **Pie** (dentro del área de contenido): `MOLON LABE` y `© 480 a. C. Molon Labe Gym. Victoria o muerte.`. No tiene enlaces.
- **Área de contenido**: a la derecha de la lateral, debajo de la superior.

Solo escritorio. No hay menú móvil.

## Estados de la UI

- Sesión síncrona: el shell no tiene estados de carga, error ni vacío.
- `ComingSoonPage`: estado fijo "Próximamente" con la descripción. Sin datos ni acciones.
- `NotFoundPage`: texto y botón "Volver al inicio", que lleva a `homeUrl` del rol. Sin rol, el botón apunta a `/`, que vuelve a `/not-found`.

## Textos (Transloco, `public/i18n/es.json`)

| Clave | Uso |
|---|---|
| `shell.brand` | `MOLON LABE` (barra superior y pie) |
| `shell.title` | `STRATEGOS` (cabecera de la lateral) |
| `shell.footer` | Leyenda del pie |
| `shell.navLabel` | Etiqueta accesible del `nav` |
| `roles.admin`, `roles.employee`, `roles.client` | Rol en la barra superior |
| `nav.admin.*`, `nav.employee.*`, `nav.client.*` | Textos del menú. `nav.client.logWorkout` es el botón. |
| `comingSoon.title`, `comingSoon.description` | Placeholder |
| `notFound.title`, `notFound.description`, `notFound.back` | Página no encontrada |

El nombre de la sesión no es una clave de Transloco.

## Accesibilidad

- `header`, `aside` con `nav` etiquetado, `main` y `footer`. Un solo `h1` por página.
- Foco visible en enlaces y botón.
- Íconos decorativos (`sg-icon` aplica `aria-hidden`).

## Limitaciones conocidas (hasta T-007)

- Sin control de acceso: se puede entrar por URL a las pantallas de otro rol y el menú sigue siendo el de la sesión.
- La página no encontrada es la misma para todos los roles.
- El menú y la pantalla de inicio se calculan con la prioridad `admin > employee > client`. Con varios roles se muestra un solo menú.

## Verificación

- Tests de `core/auth`, `data/auth`, `shared/navigation`, `layout` (navegación, shell), `features/coming-soon`, `features/not-found` y de rutas (`app.routes.spec.ts`). Los textos se leen de `es.json`.
- `npm run lint`, `npx ng test --watch=false` y `npm run build`. `/ui-kit` no aparece en `dist/`.

## Pendiente

- T-007: login con Keycloak, guards por área, cierre de sesión (botón `Salir`) y reemplazo de `SessionProvider`. Decidir qué pasa con 0 o varios roles.
- Revisar el criterio de rol único (`primaryRole`) cuando T-007 defina la sesión real.
