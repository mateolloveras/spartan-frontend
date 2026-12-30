import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { primaryRole } from '../../core/auth/session.model';
import { SessionProvider } from '../../core/auth/session.provider';
import { Footer } from '../footer/footer';
import { NAVIGATION } from '../navigation';
import { Sidebar } from '../sidebar/sidebar';
import { Topbar } from '../topbar/topbar';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Footer, Sidebar, Topbar],
  templateUrl: './shell.html',
  host: { class: 'stone-bg block min-h-dvh' },
})
export class Shell {
  private readonly sessionProvider = inject(SessionProvider);
  private readonly session = toSignal(this.sessionProvider.session$, { requireSync: true });

  protected readonly userName = computed(() => this.session()?.name ?? '');
  protected readonly role = computed(() => primaryRole(this.session()?.roles ?? []));
  protected readonly navigation = computed(() => {
    const role = this.role();
    return role ? NAVIGATION[role] : null;
  });

  protected signOut(): void {
    void this.sessionProvider.logout();
  }
}
