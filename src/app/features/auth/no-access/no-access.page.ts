import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { SessionProvider } from '../../../core/auth/session.provider';
import { SgButton, SgIcon } from '../../../shared/ui';

/** Sesión sin ningún rol de la app: la única acción es salir. */
@Component({
  selector: 'app-no-access-page',
  imports: [TranslocoDirective, SgButton, SgIcon],
  templateUrl: './no-access.page.html',
  host: { class: 'block' },
})
export class NoAccessPage {
  private readonly session = inject(SessionProvider);

  protected signOut(): void {
    void this.session.logout();
  }
}
