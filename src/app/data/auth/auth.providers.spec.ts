import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { config } from 'rxjs';
import { vi } from 'vitest';
import { API_BASE_URL } from '../api-config';
import { provideKeycloakAuth } from './auth.providers';
import { FakeInitMode, FakeKeycloakClient } from './keycloak-client.fake';
import { KEYCLOAK_CLIENT } from './keycloak.client';

const URL = 'http://api.test/api/auth/whoami';

describe('provideKeycloakAuth', () => {
  async function start(mode: FakeInitMode) {
    const client = new FakeKeycloakClient();
    client.initMode = mode;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://api.test/api' },
        provideKeycloakAuth({ url: 'http://kc.test', realm: 'r', clientId: 'c' }),
        { provide: KEYCLOAK_CLIENT, useValue: client },
      ],
    });
    // Resuelve sin haber respondido whoami: el arranque no lo espera
    await TestBed.inject(ApplicationInitStatus).donePromise;
    return TestBed.inject(HttpTestingController);
  }

  beforeEach(() => localStorage.clear());

  it('calls whoami once when there is a session', async () => {
    const backend = await start('authenticated');

    backend.expectOne(URL).flush({ roles: ['client'] });
    backend.verify();
  });

  it.each<FakeInitMode>(['anonymous', 'reject'])('does not call it when %s', async (mode) => {
    const backend = await start(mode);

    backend.expectNone(URL);
  });

  it('ignores a failing whoami', async () => {
    const unhandled = vi.fn();
    config.onUnhandledError = unhandled;
    try {
      const backend = await start('authenticated');
      backend.expectOne(URL).flush(null, { status: 500, statusText: 'Server Error' });
      await new Promise((resolve) => setTimeout(resolve)); // RxJS lo reporta en un macrotask

      expect(unhandled).not.toHaveBeenCalled();
    } finally {
      config.onUnhandledError = null;
    }
  });
});
