import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import es from '../../public/i18n/es.json';
import { routes } from './app.routes';
import { UserRole } from './core/auth/session.model';
import { NAVIGATION } from './layout/navigation';
import { StubSessionProvider, provideStubSession } from './shared/testing/stub-session.provider';

const translate = (key: string): string =>
  key
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], es) as string;

const entries = (Object.keys(NAVIGATION) as UserRole[]).flatMap((role) => {
  const { items, action } = NAVIGATION[role];
  return [...items, ...(action ? [action] : [])].map(
    ({ path, labelKey }) => [role, path, translate(labelKey)] as const,
  );
});

/** null = sin sesión; [] = sesión sin roles. */
type Roles = UserRole[] | null;

const login = (returnUrl: string) => `/auth/login?returnUrl=${encodeURIComponent(returnUrl)}`;

describe('routes', () => {
  async function visit(url: string, roles: Roles) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { es },
          translocoConfig: { availableLangs: ['es'], defaultLang: 'es' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideStubSession(roles && { name: 'Leónidas I', roles }),
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
    const router = TestBed.inject(Router);
    return {
      harness,
      router,
      root: harness.fixture.nativeElement as HTMLElement,
      stub: TestBed.inject(StubSessionProvider),
      // Comparación por árbol: la codificación de la query no importa
      expectUrl: (target: string) =>
        expect(router.url).toBe(router.serializeUrl(router.parseUrl(target))),
    };
  }

  it('has the 14 section routes', () => {
    expect(entries).toHaveLength(14);
  });

  it.each(entries)('loads the %s section %s inside the shell', async (role, path, title) => {
    const { root } = await visit(path, [role]);

    expect(root.querySelector('app-shell app-coming-soon-page h1')?.textContent?.trim()).toBe(
      title,
    );
    const current = root.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0].getAttribute('href')).toBe(path);
  });

  it.each<[string, Roles, string]>([
    // inicio
    ['/', null, '/auth/login'],
    ['/', [], '/auth/no-access'],
    ['/', ['admin'], '/admin/dashboard'],
    ['/', ['employee'], '/employee/dashboard'],
    ['/', ['client'], '/client/dashboard'],
    ['/admin', ['admin'], '/admin/dashboard'],
    ['/employee', ['employee'], '/employee/dashboard'],
    ['/client', ['client'], '/client/dashboard'],
    // authGuard y roleGuard
    ['/admin/users', null, login('/admin/users')],
    ['/employee/classes', null, login('/employee/classes')],
    ['/client/workouts?x=1#y', null, login('/client/workouts?x=1#y')],
    ['/admin/users', [], '/auth/no-access'],
    ['/admin/users', ['client'], '/client/dashboard'],
    ['/admin/users', ['employee'], '/employee/dashboard'],
    ['/employee/classes', ['admin'], '/admin/dashboard'],
    ['/client/dashboard', ['admin'], '/admin/dashboard'],
    ['/client/workouts?x=1#y', ['client'], '/client/workouts?x=1#y'],
    // varios roles
    ['/', ['client', 'employee'], '/employee/dashboard'],
    ['/client/workouts', ['client', 'employee'], '/client/workouts'],
    ['/employee/classes', ['client', 'employee'], '/employee/classes'],
    ['/admin/users', ['client', 'employee'], '/employee/dashboard'],
    // loginGuard
    ['/auth/login', null, '/auth/login'],
    ['/auth/login', [], '/auth/no-access'],
    ['/auth/login', ['client'], '/client/dashboard'],
    [login('/client/workouts?x=1#y'), ['client'], '/client/workouts?x=1#y'],
    [login('/admin/users'), ['client'], '/client/dashboard'],
    [login('https://example.com'), ['client'], '/client/dashboard'],
    [login('//example.com'), ['client'], '/client/dashboard'],
    [login('/auth/login'), ['client'], '/client/dashboard'],
    [login('/%'), ['client'], '/client/dashboard'],
    [login('/(a'), ['client'], '/client/dashboard'],
    // noAccessGuard
    ['/auth/no-access', null, '/auth/login'],
    ['/auth/no-access', [], '/auth/no-access'],
    ['/auth/no-access', ['admin'], '/admin/dashboard'],
    // notFoundGuard
    ['/no-existe', null, '/auth/login'],
    ['/admin/no-existe', null, '/auth/login'],
    ['/no-existe', [], '/auth/no-access'],
    ['/no-existe', ['client'], '/no-existe'],
  ])('takes %s with roles %j to %s', async (url, roles, target) => {
    const { expectUrl } = await visit(url, roles);

    expectUrl(target);
  });

  it.each(['/no-existe', '/admin/no-existe', login('/no-existe')])(
    'shows the not found page outside the shell for %s',
    async (url) => {
      const { root } = await visit(url, ['client']);

      expect(root.querySelector('app-not-found-page')).not.toBeNull();
      expect(root.querySelector('app-shell')).toBeNull();
    },
  );

  it('shows the login and the no access pages outside the shell', async () => {
    const { root } = await visit('/auth/login', null);

    expect(root.querySelector('app-login-page')).not.toBeNull();
    expect(root.querySelector('app-shell')).toBeNull();
  });

  it('passes the requested url to the login', async () => {
    const { root, stub } = await visit('/client/workouts?x=1#y', null);

    root.querySelector('button')!.click();

    expect(stub.logins).toEqual(['/client/workouts?x=1#y']);
  });
});
