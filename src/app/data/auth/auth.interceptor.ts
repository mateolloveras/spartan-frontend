import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { API_BASE_URL } from '../api-config';
import { KeycloakSessionProvider } from './keycloak-session.provider';

/** La barra evita que un prefijo parecido (…/api-otro) reciba el token. */
export function isApiUrl(url: string, baseUrl: string): boolean {
  return url === baseUrl || url.startsWith(`${baseUrl}/`);
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isApiUrl(request.url, inject(API_BASE_URL))) return next(request);
  const session = inject(KeycloakSessionProvider);

  return from(session.accessToken()).pipe(
    // Sin sesión renovable el request no sale; el llamador ve el mismo 401 que daría la API
    catchError(() =>
      throwError(
        () => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized', url: request.url }),
      ),
    ),
    switchMap((token) =>
      next(
        token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request,
      ).pipe(
        catchError((error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) session.reauthenticate();
          return throwError(() => error);
        }),
      ),
    ),
  );
};
