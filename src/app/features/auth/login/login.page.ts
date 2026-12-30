import { Component, inject, input, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { SessionProvider } from '../../../core/auth/session.provider';
import { SgButton, SgIcon, SgStatePanel } from '../../../shared/ui';
import { PAGE_RELOAD } from './page-reload';

type LoginState = 'ready' | 'redirecting' | 'unavailable';

/** Las credenciales se escriben solo en Keycloak: aquí hay un único botón. */
@Component({
  selector: 'app-login-page',
  imports: [TranslocoDirective, SgButton, SgIcon, SgStatePanel],
  templateUrl: './login.page.html',
  host: {
    class: 'block',
    '(window:pageshow)': 'onPageShow($event)',
  },
})
export class LoginPage {
  private readonly session = inject(SessionProvider);
  private readonly reload = inject(PAGE_RELOAD);

  /** Query param, por withComponentInputBinding. Lo valida SessionProvider. */
  readonly returnUrl = input<string>();

  protected readonly state = signal<LoginState>(this.session.available ? 'ready' : 'unavailable');
  protected readonly corners = [
    'top-2 left-2 border-t-2 border-l-2 items-start justify-start',
    'top-2 right-2 border-t-2 border-r-2 items-start justify-end',
    'bottom-2 left-2 border-b-2 border-l-2 items-end justify-start',
    'bottom-2 right-2 border-b-2 border-r-2 items-end justify-end',
  ];

  protected enter(): void {
    this.state.set('redirecting');
    this.session.login(this.returnUrl()).catch(() => this.state.set('unavailable'));
  }

  /** init solo puede llamarse una vez: reintentar es recargar. */
  protected retry(): void {
    this.reload();
  }

  /** Volver "atrás" desde Keycloak puede restaurar la página con el botón deshabilitado. */
  protected onPageShow(event: PageTransitionEvent): void {
    if (event.persisted && this.state() === 'redirecting') this.state.set('ready');
  }
}
