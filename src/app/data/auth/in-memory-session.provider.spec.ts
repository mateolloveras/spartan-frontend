import { TestBed } from '@angular/core/testing';
import { Session } from '../../core/auth/session.model';
import { SessionProvider } from '../../core/auth/session.provider';
import { InMemorySessionProvider, provideFakeSession } from './in-memory-session.provider';

const session: Session = { name: 'Gorgo', roles: ['employee'] };

describe('InMemorySessionProvider', () => {
  it('emits the session synchronously on subscribe', () => {
    let emitted: Session | undefined;
    new InMemorySessionProvider(session).session$.subscribe((value) => (emitted = value));
    expect(emitted).toEqual(session);
  });

  it('is what provideFakeSession resolves for SessionProvider', () => {
    TestBed.configureTestingModule({ providers: [provideFakeSession(session)] });
    expect(TestBed.inject(SessionProvider)).toBeInstanceOf(InMemorySessionProvider);
  });
});
