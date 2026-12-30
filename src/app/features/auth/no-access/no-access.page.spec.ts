import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import es from '../../../../../public/i18n/es.json';
import {
  StubSessionProvider,
  provideStubSession,
} from '../../../shared/testing/stub-session.provider';
import { NoAccessPage } from './no-access.page';

describe('NoAccessPage', () => {
  it('shows the texts and logs out', async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { es },
          translocoConfig: { availableLangs: ['es'], defaultLang: 'es' },
          preloadLangs: true,
        }),
      ],
      providers: [provideStubSession({ name: 'Gorgo', roles: [] })],
    });
    const fixture = TestBed.createComponent(NoAccessPage);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Sin acceso');
    expect(root.textContent).toContain('Tu cuenta no tiene un rol asignado.');
    const button = root.querySelector('button')!;
    expect(button.textContent?.trim()).toBe('Salir');
    button.click();
    expect(TestBed.inject(StubSessionProvider).logouts).toBe(1);
  });
});
