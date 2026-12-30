import type {
  KeycloakInitOptions,
  KeycloakLoginOptions,
  KeycloakLogoutOptions,
  KeycloakTokenParsed,
} from 'keycloak-js';
import { KeycloakClient } from './keycloak.client';

export type FakeInitMode = 'anonymous' | 'authenticated' | 'reject' | 'hang';
export type FakeRefreshMode = 'valid' | 'refreshed' | 'fail';

/** Doble del adaptador para specs. Los tokens son cadenas ficticias. */
export class FakeKeycloakClient implements KeycloakClient {
  initMode: FakeInitMode = 'anonymous';
  refreshMode: FakeRefreshMode = 'valid';
  claims: KeycloakTokenParsed = { name: 'Gorgo', realm_access: { roles: ['client'] } };

  authenticated = false;
  token?: string;
  tokenParsed?: KeycloakTokenParsed;

  onAuthSuccess?: () => void;
  onAuthRefreshSuccess?: () => void;
  onAuthRefreshError?: () => void;
  onAuthLogout?: () => void;

  initOptions: KeycloakInitOptions | undefined;
  readonly loginCalls: (KeycloakLoginOptions | undefined)[] = [];
  readonly logoutCalls: (KeycloakLogoutOptions | undefined)[] = [];
  readonly updateCalls: (number | undefined)[] = [];
  clearCalls = 0;
  loginError: Error | null = null;
  logoutError: Error | null = null;
  /** Deja resolver a mano un init que quedó colgado. */
  resolveHangingInit: (() => void) | undefined;

  private issued = 0;

  init(options?: KeycloakInitOptions): Promise<boolean> {
    this.initOptions = options;
    switch (this.initMode) {
      case 'reject':
        return Promise.reject(new Error('unreachable'));
      case 'hang':
        return new Promise((resolve) => {
          this.resolveHangingInit = () => {
            this.authenticate();
            resolve(true);
          };
        });
      case 'authenticated':
        this.authenticate();
        return Promise.resolve(true);
      default:
        this.authenticated = false;
        return Promise.resolve(false);
    }
  }

  login(options?: KeycloakLoginOptions): Promise<void> {
    this.loginCalls.push(options);
    return this.loginError ? Promise.reject(this.loginError) : new Promise<void>(() => undefined);
  }

  logout(options?: KeycloakLogoutOptions): Promise<void> {
    this.logoutCalls.push(options);
    return this.logoutError ? Promise.reject(this.logoutError) : Promise.resolve();
  }

  updateToken(minValidity?: number): Promise<boolean> {
    this.updateCalls.push(minValidity);
    if (this.refreshMode === 'fail') {
      this.onAuthRefreshError?.();
      return Promise.reject(new Error('refresh failed'));
    }
    if (this.refreshMode === 'refreshed') {
      this.issueToken();
      this.onAuthRefreshSuccess?.();
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  }

  /** Como el real, borra después de un microtask. */
  async clearToken(): Promise<void> {
    this.clearCalls++;
    await Promise.resolve();
    if (!this.token) return;
    this.token = undefined;
    this.tokenParsed = undefined;
    this.authenticated = false;
    this.onAuthLogout?.();
  }

  private authenticate(): void {
    this.authenticated = true;
    this.issueToken();
    this.onAuthSuccess?.();
  }

  private issueToken(): void {
    this.token = `fake-access-${++this.issued}`;
    this.tokenParsed = this.claims;
  }
}
