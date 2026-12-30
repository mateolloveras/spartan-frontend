import { DOCUMENT, Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { safeReturnUrl } from '../../core/auth/return-url';
import { Session } from '../../core/auth/session.model';
import { SessionProvider } from '../../core/auth/session.provider';
import { BROWSER_LOCATION } from './browser-location';
import { toSession } from './claims.mapper';
import { KEYCLOAK_CLIENT } from './keycloak.client';
import { ReauthThrottle } from './reauth.throttle';
import { TokenStorage } from './token.storage';

/** Tope propio: la librería puede no resolver ni rechazar. */
export const INIT_TIMEOUT_MS = 9000;
const MIN_VALIDITY_S = 30;

/**
 * Sesión contra Keycloak. El token se renueva solo antes de llamar a la API (sin refresco en
 * segundo plano), para que la sesión venza por inactividad en Keycloak.
 */
@Injectable()
export class KeycloakSessionProvider extends SessionProvider {
  private readonly client = inject(KEYCLOAK_CLIENT);
  private readonly storage = inject(TokenStorage);
  private readonly throttle = inject(ReauthThrottle);
  private readonly location = inject(BROWSER_LOCATION);
  private readonly window = inject(DOCUMENT).defaultView;

  private readonly state = new BehaviorSubject<Session | null>(null);
  readonly session$: Observable<Session | null> = this.state.asObservable();

  private unreachable = false;
  private closing = false;

  get available(): boolean {
    return !this.unreachable;
  }

  /** Nunca rechaza: la app arranca aunque Keycloak no responda. */
  async init(): Promise<void> {
    this.storage.clear(); // un token viejo no sobrevive a ningún camino de arranque
    this.client.onAuthSuccess = () => this.publish();
    this.client.onAuthRefreshSuccess = () => this.publish();
    this.client.onAuthRefreshError = () => this.expire();
    this.client.onAuthLogout = () => this.close();

    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('timeout')), INIT_TIMEOUT_MS);
    });
    try {
      await Promise.race([
        this.client.init({
          onLoad: 'check-sso',
          silentCheckSsoRedirectUri: `${this.location.origin}/silent-check-sso.html`,
          pkceMethod: 'S256',
          checkLoginIframe: false,
          messageReceiveTimeout: 5000,
        }),
        timeout,
      ]);
      this.publish();
    } catch {
      this.unreachable = true; // un resultado tardío se ignora (ver publish)
      this.close();
    } finally {
      clearTimeout(timer);
    }
  }

  login(returnUrl?: string): Promise<void> {
    const target = safeReturnUrl(returnUrl) ?? '/';
    return this.client.login({ redirectUri: `${this.location.origin}${target}` });
  }

  async logout(): Promise<void> {
    this.closing = true; // un refresh en vuelo no vuelve a escribir el token
    this.storage.clear();
    // "Atrás" no debe restaurar desde bfcache una app con la sesión en memoria
    this.window?.addEventListener('pageshow', (event) => {
      if (event.persisted) this.location.reload();
    });
    try {
      // Sin clearToken previo: logout necesita el ID token como id_token_hint
      await this.client.logout({ redirectUri: `${this.location.origin}/auth/login` });
    } catch {
      this.closing = false;
      this.expire();
    }
  }

  /** null = anónimo. Rechaza, sin datos del token, si la sesión no se pudo renovar. */
  async accessToken(): Promise<string | null> {
    if (!this.state.value) return null;
    try {
      await this.client.updateToken(MIN_VALIDITY_S);
    } catch {
      this.expire();
      throw new Error('session expired');
    }
    return this.client.token ?? null;
  }

  /** Ante un 401: vuelve a pasar por Keycloak y regresa a la URL actual. */
  reauthenticate(): void {
    // Durante el logout no se redirige: pisaría la navegación que cierra la sesión en Keycloak
    if (this.closing || !this.state.value || !this.throttle.tryAcquire()) return;
    const { pathname, search, hash } = this.location;
    this.login(`${pathname}${search}${hash}`).catch(() => undefined);
  }

  private publish(): void {
    const token = this.client.token;
    if (this.unreachable || this.closing || !token) return;
    this.storage.save(token);
    this.state.next(toSession(this.client.tokenParsed));
  }

  private close(): void {
    this.storage.clear();
    if (this.state.value) this.state.next(null);
  }

  private expire(): void {
    this.close();
    void this.client.clearToken(); // vuelve a disparar onAuthLogout; close() es idempotente
  }
}
