import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { primaryRole } from '../../core/auth/session.model';
import { SessionProvider } from '../../core/auth/session.provider';
import { homeUrl } from '../../shared/navigation/home-url';
import { SgButton, SgIcon } from '../../shared/ui';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, TranslocoDirective, SgButton, SgIcon],
  templateUrl: './not-found.page.html',
  host: { class: 'block' },
})
export class NotFoundPage {
  private readonly session = toSignal(inject(SessionProvider).session$, { requireSync: true });

  protected readonly home = computed(
    () => homeUrl(primaryRole(this.session()?.roles ?? [])) ?? '/',
  );
}
