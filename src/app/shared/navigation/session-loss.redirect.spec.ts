import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { provideStubSession, StubSessionProvider } from '../testing/stub-session.provider';
import { Session } from '../../core/auth/session.model';
import { provideSessionLossRedirect } from './session-loss.redirect';

const session: Session = { name: 'Gorgo', roles: ['employee'] };

describe('provideSessionLossRedirect', () => {
  function setup(initial: Session | null) {
    const navigate = vi.fn().mockResolvedValue(true);
    TestBed.configureTestingModule({
      providers: [
        provideStubSession(initial),
        provideSessionLossRedirect(),
        { provide: Router, useValue: { navigate } },
        { provide: Location, useValue: { path: () => '/employee/classes?x=1#y' } },
      ],
    });
    return { navigate, stub: TestBed.inject(StubSessionProvider) };
  }

  it('goes to the login keeping the url when the session is lost', () => {
    const { navigate, stub } = setup(session);

    stub.state.next(null);

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/auth/login'], {
      queryParams: { returnUrl: '/employee/classes?x=1#y' },
    });
  });

  it('does nothing on an anonymous start', () => {
    const { navigate, stub } = setup(null);

    stub.state.next(null);
    stub.state.next(session);

    expect(navigate).not.toHaveBeenCalled();
  });
});
