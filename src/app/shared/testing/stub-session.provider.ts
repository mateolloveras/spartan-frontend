import { Provider } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Session } from '../../core/auth/session.model';
import { SessionProvider } from '../../core/auth/session.provider';

/** Sesión controlable para specs de app, features, layout y shared. */
export class StubSessionProvider extends SessionProvider {
  readonly state: BehaviorSubject<Session | null>;
  readonly session$: BehaviorSubject<Session | null>;
  available = true;
  loginError: Error | null = null;
  readonly logins: (string | undefined)[] = [];
  logouts = 0;

  constructor(session: Session | null) {
    super();
    this.state = new BehaviorSubject(session);
    this.session$ = this.state;
  }

  /** Como el real, no resuelve: la página se va hacia el servicio de ingreso. */
  login(returnUrl?: string): Promise<void> {
    this.logins.push(returnUrl);
    return this.loginError ? Promise.reject(this.loginError) : new Promise<void>(() => undefined);
  }

  logout(): Promise<void> {
    this.logouts++;
    return Promise.resolve();
  }
}

export function provideStubSession(session: Session | null): Provider[] {
  return [
    { provide: StubSessionProvider, useFactory: () => new StubSessionProvider(session) },
    { provide: SessionProvider, useExisting: StubSessionProvider },
  ];
}
