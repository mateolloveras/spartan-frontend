import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import es from '../../public/i18n/es.json';
import { routes } from './app.routes';
import { UserRole } from './core/auth/session.model';
import { provideFakeSession } from './data/auth/in-memory-session.provider';
import { NAVIGATION } from './layout/navigation';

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

describe('routes', () => {
  async function visit(url: string, ...roles: UserRole[]) {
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
        provideFakeSession({ name: 'Leónidas I', roles }),
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
    return { root: harness.fixture.nativeElement as HTMLElement, router: TestBed.inject(Router) };
  }

  it('has the 14 section routes', () => {
    expect(entries).toHaveLength(14);
  });

  it.each(entries)('loads the %s section %s inside the shell', async (role, path, title) => {
    const { root } = await visit(path, role);

    expect(root.querySelector('app-shell app-coming-soon-page h1')?.textContent?.trim()).toBe(
      title,
    );
    const current = root.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0].getAttribute('href')).toBe(path);
  });

  it.each<[string, UserRole, string]>([
    ['/', 'admin', '/admin/dashboard'],
    ['/', 'employee', '/employee/dashboard'],
    ['/', 'client', '/client/dashboard'],
    ['/admin', 'admin', '/admin/dashboard'],
    ['/employee', 'employee', '/employee/dashboard'],
    ['/client', 'client', '/client/dashboard'],
  ])('redirects %s with role %s to %s', async (url, role, target) => {
    const { router } = await visit(url, role);

    expect(router.url).toBe(target);
  });

  it('sends a session without roles to the not found page', async () => {
    const { root, router } = await visit('/');

    expect(router.url).toBe('/not-found');
    expect(root.querySelector('app-not-found-page')).not.toBeNull();
  });

  it.each(['/no-existe', '/admin/no-existe', '/auth/login'])(
    'shows the not found page outside the shell for %s',
    async (url) => {
      const { root } = await visit(url, 'client');

      expect(root.querySelector('app-not-found-page')).not.toBeNull();
      expect(root.querySelector('app-shell')).toBeNull();
    },
  );
});
