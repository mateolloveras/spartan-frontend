import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import es from '../../../../public/i18n/es.json';
import { UserRole } from '../../core/auth/session.model';
import { provideStubSession } from '../../shared/testing/stub-session.provider';
import { NotFoundPage } from './not-found.page';

describe('NotFoundPage', () => {
  async function setup(roles: UserRole[] | null) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { es },
          translocoConfig: { availableLangs: ['es'], defaultLang: 'es' },
          preloadLangs: true,
        }),
      ],
      providers: [provideRouter([]), provideStubSession(roles && { name: 'Gorgo', roles })],
    });
    const fixture = TestBed.createComponent(NotFoundPage);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the texts', async () => {
    const root = await setup(['client']);

    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Página no encontrada');
    expect(root.textContent).toContain('La ruta que buscás no existe.');
    expect(root.querySelector('a')?.textContent?.trim()).toBe('Volver al inicio');
  });

  it.each<[UserRole[] | null, string]>([
    [null, '/'],
    [['admin'], '/admin/dashboard'],
    [['employee'], '/employee/dashboard'],
    [['client'], '/client/dashboard'],
    [[], '/'],
  ])('links to the home of %j', async (roles, href) => {
    const root = await setup(roles);

    expect(root.querySelector('a')?.getAttribute('href')).toBe(href);
  });
});
