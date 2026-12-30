import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import Keycloak, { KeycloakConfig } from 'keycloak-js';
import { firstValueFrom } from 'rxjs';
import { SessionProvider } from '../../core/auth/session.provider';
import { KEYCLOAK_CLIENT } from './keycloak.client';
import { KeycloakSessionProvider } from './keycloak-session.provider';
import { WhoAmIProbe } from './whoami.probe';

export function provideKeycloakAuth(settings: {
  readonly url: string;
  readonly realm: string;
  readonly clientId: string;
}): EnvironmentProviders {
  const config: KeycloakConfig = { ...settings };
  return makeEnvironmentProviders([
    { provide: KEYCLOAK_CLIENT, useFactory: () => new Keycloak(config) },
    KeycloakSessionProvider,
    { provide: SessionProvider, useExisting: KeycloakSessionProvider },
    // La navegación inicial ocurre después: lee la URL ya limpia de code y state
    provideAppInitializer(async () => {
      const session = inject(KeycloakSessionProvider);
      const probe = inject(WhoAmIProbe);
      await session.init();
      if (await firstValueFrom(session.session$)) probe.run(); // sin esperar la respuesta
    }),
  ]);
}
