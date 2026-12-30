import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { EMPTY, catchError } from 'rxjs';
import { API_BASE_URL } from '../api-config';
import { mapHttpError } from '../shared/http-error';

/**
 * Comprueba que la API acepta el token. La respuesta no se usa (los roles salen del token);
 * un 401 lo trata el interceptor y cualquier otro fallo se ignora.
 */
@Injectable({ providedIn: 'root' })
export class WhoAmIProbe {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/auth/whoami`;

  run(): void {
    this.http
      .get(this.url)
      .pipe(
        mapHttpError(),
        catchError(() => EMPTY),
      )
      .subscribe();
  }
}
