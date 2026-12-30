import { HttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';
import { appConfig } from './app.config';
import { SessionProvider } from './core/auth/session.provider';
import { API_BASE_URL } from './data/api-config';
import { FakeKeycloakClient } from './data/auth/keycloak-client.fake';
import { KEYCLOAK_CLIENT } from './data/auth/keycloak.client';
import { KeycloakSessionProvider } from './data/auth/keycloak-session.provider';

describe('appConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        { provide: KEYCLOAK_CLIENT, useClass: FakeKeycloakClient },
      ],
    });
  });

  it('provides API_BASE_URL from the environment', () => {
    expect(TestBed.inject(API_BASE_URL)).toBe(environment.apiUrl);
  });

  it('resolves HttpClient and TranslocoService', () => {
    expect(TestBed.inject(HttpClient)).toBeTruthy();
    expect(TestBed.inject(TranslocoService)).toBeTruthy();
  });

  it('provides the Keycloak session, anonymous at start', async () => {
    const provider = TestBed.inject(SessionProvider);

    expect(provider).toBeInstanceOf(KeycloakSessionProvider);
    expect(await firstValueFrom(provider.session$)).toBeNull();
  });
});
