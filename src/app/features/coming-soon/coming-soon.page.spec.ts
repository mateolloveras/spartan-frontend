import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import es from '../../../../public/i18n/es.json';
import { ComingSoonPage } from './coming-soon.page';

describe('ComingSoonPage', () => {
  it('shows the section name and the coming soon texts', async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { es },
          translocoConfig: { availableLangs: ['es'], defaultLang: 'es' },
          preloadLangs: true,
        }),
      ],
    });
    const fixture = TestBed.createComponent(ComingSoonPage);
    fixture.componentRef.setInput('titleKey', 'nav.client.memberships');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Mi Membresía');
    expect(root.textContent).toContain('Próximamente');
    expect(root.textContent).toContain('Esta sección todavía está en construcción.');
  });
});
