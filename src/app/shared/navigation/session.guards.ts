import { inject } from '@angular/core';
import { CanActivateFn, RedirectFunction, Router, UrlTree } from '@angular/router';
import { Observable, map, take } from 'rxjs';
import { safeReturnUrl } from '../../core/auth/return-url';
import { Session, UserRole, primaryRole } from '../../core/auth/session.model';
import { SessionProvider } from '../../core/auth/session.provider';
import { homeUrl } from './home-url';

// Los guards son UX: la autoridad es el backend.

const LOGIN = '/auth/login';
const NO_ACCESS = '/auth/no-access';

/** Se llama en contexto de inyección; la sesión emite de forma síncrona. */
const currentSession = (): Observable<Session | null> =>
  inject(SessionProvider).session$.pipe(take(1));

/** Inicio del rol principal; sin roles no hay inicio y devuelve la página "sin acceso". */
const homeOrNoAccess = (session: Session): string =>
  homeUrl(primaryRole(session.roles)) ?? NO_ACCESS;

/** Exige sesión con algún rol; `allow` decide el caso autenticado. */
function protect(
  url: string,
  allow: (session: Session, router: Router) => boolean | UrlTree,
): Observable<boolean | UrlTree> {
  const router = inject(Router);
  return currentSession().pipe(
    map((session) => {
      if (!session) return router.createUrlTree([LOGIN], { queryParams: { returnUrl: url } });
      if (session.roles.length === 0) return router.parseUrl(NO_ACCESS);
      return allow(session, router);
    }),
  );
}

export const authGuard: CanActivateFn = (_route, state) => protect(state.url, () => true);

/** Sin jerarquía entre roles, igual que el backend. */
export function roleGuard(role: UserRole): CanActivateFn {
  return (_route, state) =>
    protect(
      state.url,
      (session, router) => session.roles.includes(role) || router.parseUrl(homeOrNoAccess(session)),
    );
}

export const loginGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  return currentSession().pipe(
    map((session) => {
      if (!session) return true;
      const home = homeOrNoAccess(session);
      if (home === NO_ACCESS) return router.parseUrl(NO_ACCESS);
      // parseUrl no lanza: una URL mal formada cae en '/', que redirige al inicio
      return router.parseUrl(safeReturnUrl(route.queryParams['returnUrl']) ?? home);
    }),
  );
};

export const noAccessGuard: CanActivateFn = () => {
  const router = inject(Router);
  return currentSession().pipe(
    map((session) => {
      if (!session) return router.parseUrl(LOGIN);
      return session.roles.length === 0 || router.parseUrl(homeOrNoAccess(session));
    }),
  );
};

/** Ruta desconocida: sin sesión, login sin URL de retorno. */
export const notFoundGuard: CanActivateFn = () => {
  const router = inject(Router);
  return currentSession().pipe(
    map((session) => {
      if (!session) return router.parseUrl(LOGIN);
      return session.roles.length > 0 || router.parseUrl(NO_ACCESS);
    }),
  );
};

/** Los redirectTo se aplican antes que los guards: resuelve los tres casos. */
export const homeRedirect: RedirectFunction = () =>
  currentSession().pipe(map((session) => (session ? homeOrNoAccess(session) : LOGIN)));
