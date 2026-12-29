import { Provider } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Session } from '../../core/auth/session.model';
import { SessionProvider } from '../../core/auth/session.provider';

/** Sesión falsa hasta que T-007 integre Keycloak. */
export class InMemorySessionProvider extends SessionProvider {
  readonly session$: Observable<Session>;

  constructor(session: Session) {
    super();
    this.session$ = of(session);
  }
}

export function provideFakeSession(session: Session): Provider {
  return { provide: SessionProvider, useFactory: () => new InMemorySessionProvider(session) };
}
