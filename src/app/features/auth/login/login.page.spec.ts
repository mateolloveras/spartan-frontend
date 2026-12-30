import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { vi } from 'vitest';
import es from '../../../../../public/i18n/es.json';
import {
  StubSessionProvider,
  provideStubSession,
} from '../../../shared/testing/stub-session.provider';
import { LoginPage } from './login.page';
import { PAGE_RELOAD } from './page-reload';

describe('LoginPage', () => {
  async function setup(options: { available?: boolean; loginError?: Error } = {}) {
    const reload = vi.fn();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { es },
          translocoConfig: { availableLangs: ['es'], defaultLang: 'es' },
          preloadLangs: true,
        }),
      ],
      providers: [provideStubSession(null), { provide: PAGE_RELOAD, useValue: reload }],
    });
    const stub = TestBed.inject(StubSessionProvider);
    stub.available = options.available ?? true;
    stub.loginError = options.loginError ?? null;
    const fixture = TestBed.createComponent(LoginPage);
    fixture.componentRef.setInput('returnUrl', '/client/workouts?x=1#y');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return {
      stub,
      fixture,
      root,
      reload,
      button: () => root.querySelector('button')!,
    };
  }

  it('shows the texts and no credential fields', async () => {
    const { root, button } = await setup();

    expect(root.querySelectorAll('input, form')).toHaveLength(0);
    expect(root.querySelectorAll('h1')).toHaveLength(1);
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('MOLON LABE');
    expect(root.textContent).toContain('Vení a tomarlas');
    expect(root.textContent).toContain('Portal de Guerra • Acceso a la Falange');
    expect(root.textContent).toContain('Solo los dignos cruzarán');
    expect(root.textContent).toContain(es.auth.login.quote);
    expect(root.querySelectorAll('button')).toHaveLength(1);
    expect(button().textContent).toContain('Entrar a la Falange');
    const lambdas = [...button().querySelectorAll('[aria-hidden="true"]')];
    expect(lambdas.map((el) => el.textContent)).toEqual(['Λ', 'Λ']);
  });

  it('logs in with the return url and disables the button', async () => {
    const { stub, fixture, button } = await setup();

    button().click();
    await fixture.whenStable();

    expect(stub.logins).toEqual(['/client/workouts?x=1#y']);
    expect(button().disabled).toBe(true);

    window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
    await fixture.whenStable();
    expect(button().disabled).toBe(false);
  });

  it('shows the error without the login button when unavailable, and retry reloads', async () => {
    const { root, reload, button } = await setup({ available: false });

    expect(root.querySelector('[role="alert"]')?.textContent).toContain(
      'No pudimos conectar con el portal',
    );
    expect(root.textContent).not.toContain('Entrar a la Falange');
    expect(button().textContent?.trim()).toBe('Reintentar');
    button().click();
    expect(reload).toHaveBeenCalled();
  });

  it('shows the same error when login rejects', async () => {
    const { root, fixture, button } = await setup({ loginError: new Error('no url') });

    button().click();
    await fixture.whenStable();

    expect(root.querySelector('[role="alert"]')).not.toBeNull();
    expect(root.textContent).not.toContain('Entrar a la Falange');
  });
});
