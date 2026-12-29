import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { UserRole } from '../../core/auth/session.model';
import { SgIcon } from '../../shared/ui';

@Component({
  selector: 'app-topbar',
  imports: [TranslocoDirective, SgIcon],
  templateUrl: './topbar.html',
})
export class Topbar {
  readonly userRole = input.required<UserRole | null>();
}
