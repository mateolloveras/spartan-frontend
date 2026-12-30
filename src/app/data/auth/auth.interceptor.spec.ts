import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../api-config';
import { toAppError } from '../shared/http-error';
import { authInterceptor, isApiUrl } from './auth.interceptor';
import { BROWSER_LOCATION } from './browser-location';
import { FakeKeycloakClient } from './keycloak-client.fake';
import { KEYCLOAK_CLIENT } from './keycloak.client';
import { KeycloakSessionProvider } from './keycloak-session.provider';

const API = 'http://localhost:5000/api';
const tick = () => new Promise((resolve) => setTimeout(resolve));

describe('authInterceptor', () => {
  let client: FakeKeycloakClient;

  async function setup(mode: 'anonymous' | 'authenticated' = 'authenticated') {
    client = new FakeKeycloakClient();
    client.initMode = mode;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: API },
        KeycloakSessionProvider,
        { provide: KEYCLOAK_CLIENT, useValue: client },
        {
          provide: BROWSER_LOCATION,
          useValue: {
            origin: 'http://app.test',
            pathname: '/admin/users',
            search: '?page=2',
            hash: '',
            reload: () => undefined,
          },
        },
      ],
    });
    await TestBed.inject(KeycloakSessionProvider).init();
    return { http: TestBed.inject(HttpClient), backend: TestBed.inject(HttpTestingController) };
  }

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('only matches the API base url and its children', () => {
    expect(isApiUrl(API, API)).toBe(true);
    expect(isApiUrl(`${API}/x`, API)).toBe(true);
    expect(isApiUrl(`${API}-otro`, API)).toBe(false);
    expect(isApiUrl('/i18n/es.json', '/api')).toBe(false);
    expect(isApiUrl('/api/x', '/api')).toBe(true);
  });

  it.each([API, `${API}/x`])('adds the bearer token to %s', async (url) => {
    const { http, backend } = await setup();

    http.get(url).subscribe();
    await tick();

    const request = backend.expectOne(url).request;
    expect(request.headers.get('Authorization')).toBe('Bearer fake-access-1');
  });

  it.each([
    `${API}-otro`,
    '/i18n/es.json',
    'http://localhost:8080/realms/spartan-gym/protocol/openid-connect/userinfo',
  ])('does not add it to %s', async (url) => {
    const { http, backend } = await setup();

    http.get(url).subscribe();

    expect(backend.expectOne(url).request.headers.has('Authorization')).toBe(false);
    expect(client.updateCalls).toEqual([]);
  });

  it('sends the request without header when anonymous', async () => {
    const { http, backend } = await setup('anonymous');

    http.get(`${API}/x`).subscribe();
    await tick();

    expect(backend.expectOne(`${API}/x`).request.headers.has('Authorization')).toBe(false);
  });

  it('reauthenticates once for several 401, keeping the current url', async () => {
    const { http, backend } = await setup();
    const results = [1, 2, 3].map((id) =>
      firstValueFrom(http.get(`${API}/${id}`)).catch(toAppError),
    );
    await tick();

    for (const id of [1, 2, 3]) {
      backend.expectOne(`${API}/${id}`).flush(null, { status: 401, statusText: 'Unauthorized' });
    }

    for (const result of await Promise.all(results)) {
      expect(result).toMatchObject({ kind: 'unauthorized' });
    }
    expect(client.loginCalls).toEqual([{ redirectUri: 'http://app.test/admin/users?page=2' }]);
  });

  it('does not redirect again within 60 seconds', async () => {
    sessionStorage.setItem('spartan_reauth_at', String(Date.now() - 30_000));
    const { http, backend } = await setup();
    const result = firstValueFrom(http.get(`${API}/x`)).catch(toAppError);
    await tick();

    backend.expectOne(`${API}/x`).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(await result).toMatchObject({ kind: 'unauthorized' });
    expect(client.loginCalls).toEqual([]);
  });

  it('leaves a 403 alone', async () => {
    const { http, backend } = await setup();
    const result = firstValueFrom(http.get(`${API}/x`)).catch(toAppError);
    await tick();

    backend.expectOne(`${API}/x`).flush(null, { status: 403, statusText: 'Forbidden' });

    expect(await result).toMatchObject({ kind: 'forbidden' });
    expect(client.loginCalls).toEqual([]);
    expect(client.clearCalls).toBe(0);
    expect(localStorage.getItem('spartan_token')).toBe('fake-access-1');
  });

  it('does not send the request when the refresh fails', async () => {
    const { http, backend } = await setup();
    client.refreshMode = 'fail';

    const error = await firstValueFrom(http.get(`${API}/x`)).catch(toAppError);

    expect(error).toMatchObject({ kind: 'unauthorized' });
    backend.expectNone(`${API}/x`);
    expect(localStorage.getItem('spartan_token')).toBeNull();
    expect(JSON.stringify(error)).not.toContain('fake-access');
  });
});
