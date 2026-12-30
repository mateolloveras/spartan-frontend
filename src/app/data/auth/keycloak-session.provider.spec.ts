import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Session } from '../../core/auth/session.model';
import { BROWSER_LOCATION } from './browser-location';
import { FakeInitMode, FakeKeycloakClient } from './keycloak-client.fake';
import { KEYCLOAK_CLIENT } from './keycloak.client';
import { INIT_TIMEOUT_MS, KeycloakSessionProvider } from './keycloak-session.provider';

const ORIGIN = 'http://app.test';

describe('KeycloakSessionProvider', () => {
  let client: FakeKeycloakClient;
  let location: {
    origin: string;
    pathname: string;
    search: string;
    hash: string;
    reload: () => void;
  };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    client = new FakeKeycloakClient();
    location = {
      origin: ORIGIN,
      pathname: '/client/workouts',
      search: '?x=1',
      hash: '#y',
      reload: vi.fn(),
    };
    TestBed.configureTestingModule({
      providers: [
        KeycloakSessionProvider,
        { provide: KEYCLOAK_CLIENT, useValue: client },
        { provide: BROWSER_LOCATION, useValue: location },
      ],
    });
  });
  afterEach(() => vi.useRealTimers());

  function create() {
    const provider = TestBed.inject(KeycloakSessionProvider);
    const sessions: (Session | null)[] = [];
    provider.session$.subscribe((session) => sessions.push(session));
    return { provider, sessions };
  }

  async function start(mode: FakeInitMode) {
    client.initMode = mode;
    const context = create();
    await context.provider.init();
    return context;
  }

  const token = () => localStorage.getItem('spartan_token');

  it('starts without session, synchronously and available', () => {
    const { provider, sessions } = create();

    expect(sessions).toEqual([null]);
    expect(provider.available).toBe(true);
  });

  it('calls init with the exact options, callbacks already bound', async () => {
    const bound: boolean[] = [];
    const init = client.init.bind(client);
    client.init = (options) => {
      bound.push(
        !!client.onAuthSuccess,
        !!client.onAuthRefreshSuccess,
        !!client.onAuthRefreshError,
        !!client.onAuthLogout,
      );
      return init(options);
    };

    await start('anonymous');

    expect(bound).toEqual([true, true, true, true]);
    expect(client.initOptions).toEqual({
      onLoad: 'check-sso',
      silentCheckSsoRedirectUri: `${ORIGIN}/silent-check-sso.html`,
      pkceMethod: 'S256',
      checkLoginIframe: false,
      messageReceiveTimeout: 5000,
    });
    expect('onTokenExpired' in client).toBe(false);
  });

  it('removes a stale token when there is no session', async () => {
    localStorage.setItem('spartan_token', 'stale');

    const { provider, sessions } = await start('anonymous');

    expect(token()).toBeNull();
    expect(sessions).toEqual([null]);
    expect(provider.available).toBe(true);
    expect(await provider.accessToken()).toBeNull();
    expect(client.updateCalls).toEqual([]);
  });

  it('publishes the session and saves the access token', async () => {
    const { sessions } = await start('authenticated');

    expect(sessions.at(-1)).toEqual({ name: 'Gorgo', roles: ['client'] });
    expect(token()).toBe('fake-access-1');
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(1);
  });

  it('asks for 30 seconds of validity and rewrites the token after a refresh', async () => {
    const { provider } = await start('authenticated');
    client.refreshMode = 'refreshed';

    expect(await provider.accessToken()).toBe('fake-access-2');
    expect(client.updateCalls).toEqual([30]);
    expect(token()).toBe('fake-access-2');
    expect(localStorage.length).toBe(1);
  });

  it('closes the session when the refresh fails', async () => {
    const { provider, sessions } = await start('authenticated');
    client.refreshMode = 'fail';

    await expect(provider.accessToken()).rejects.toThrow('session expired');

    expect(token()).toBeNull();
    expect(sessions.at(-1)).toBeNull();
    expect(sessions.filter((s) => s === null)).toHaveLength(2); // inicial y cierre, sin repetidos
    expect(client.token).toBeUndefined();
    expect(await provider.accessToken()).toBeNull();
  });

  it('is unavailable when init rejects', async () => {
    const { provider, sessions } = await start('reject');

    expect(provider.available).toBe(false);
    expect(sessions).toEqual([null]);
  });

  it('gives up after 9 seconds and ignores a late result', async () => {
    vi.useFakeTimers();
    client.initMode = 'hang';
    const { provider, sessions } = create();
    let done = false;
    const init = provider.init().then(() => (done = true));

    await vi.advanceTimersByTimeAsync(INIT_TIMEOUT_MS - 1);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await init;
    expect(provider.available).toBe(false);

    client.resolveHangingInit?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(sessions).toEqual([null]);
    expect(token()).toBeNull();
    expect(INIT_TIMEOUT_MS).toBe(9000);
  });

  it.each<[string | undefined, string]>([
    ['/client/workouts?x=1#y', `${ORIGIN}/client/workouts?x=1#y`],
    ['https://example.com', `${ORIGIN}/`],
    ['//example.com', `${ORIGIN}/`],
    [undefined, `${ORIGIN}/`],
  ])('logs in with a redirect uri for %s', (returnUrl, redirectUri) => {
    void create().provider.login(returnUrl);

    expect(client.loginCalls).toEqual([{ redirectUri }]);
  });

  it('clears the token and logs out in Keycloak without clearing the client first', async () => {
    const { provider, sessions } = await start('authenticated');

    await provider.logout();

    expect(token()).toBeNull();
    expect(client.logoutCalls).toEqual([{ redirectUri: `${ORIGIN}/auth/login` }]);
    expect(client.clearCalls).toBe(0);
    expect(sessions.at(-1)).not.toBeNull(); // la página se está yendo: no se publica null

    client.refreshMode = 'refreshed';
    await provider.accessToken();
    expect(token()).toBeNull();
  });

  it('closes the local session when logout fails', async () => {
    const { provider, sessions } = await start('authenticated');
    client.logoutError = new Error('no url');

    await provider.logout();

    expect(sessions.at(-1)).toBeNull();
    expect(client.token).toBeUndefined();
  });

  it('reloads when the page comes back from bfcache after logout', async () => {
    const { provider } = await start('authenticated');
    await provider.logout();

    window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));

    expect(location.reload).toHaveBeenCalled();
  });

  it('reauthenticates once, back to the current url', async () => {
    const { provider } = await start('authenticated');

    provider.reauthenticate();
    provider.reauthenticate();

    expect(client.loginCalls).toEqual([{ redirectUri: `${ORIGIN}/client/workouts?x=1#y` }]);
  });

  it('does not reauthenticate while logging out', async () => {
    const { provider } = await start('authenticated');

    await provider.logout();
    provider.reauthenticate();

    expect(client.loginCalls).toEqual([]);
  });

  it('does not reauthenticate without session', async () => {
    const { provider } = await start('anonymous');

    provider.reauthenticate();

    expect(client.loginCalls).toEqual([]);
  });
});
