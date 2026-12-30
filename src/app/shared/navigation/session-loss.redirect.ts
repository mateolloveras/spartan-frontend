import { Location } from '@angular/common';
import {
  EnvironmentProviders,
  Injector,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { filter, pairwise } from 'rxjs';
import { safeReturnUrl } from '../../core/auth/return-url';
import { SessionProvider } from '../../core/auth/session.provider';

/** Si la sesión se pierde con la app abierta, va al login conservando la URL. */
export function provideSessionLossRedirect(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    const injector = inject(Injector);
    inject(SessionProvider)
      .session$.pipe(
        pairwise(),
        filter(([previous, current]) => previous !== null && current === null),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        const returnUrl = safeReturnUrl(injector.get(Location).path(true));
        void injector.get(Router).navigate(['/auth/login'], { queryParams: { returnUrl } });
      });
  });
}
