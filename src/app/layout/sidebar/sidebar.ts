import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { SgButton, SgIcon } from '../../shared/ui';
import { RoleNavigation } from '../navigation';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, TranslocoDirective, SgButton, SgIcon],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  readonly userName = input.required<string>();
  readonly navigation = input.required<RoleNavigation | null>();
  readonly signOut = output<void>();
}
