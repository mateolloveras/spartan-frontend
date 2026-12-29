import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-footer',
  imports: [TranslocoDirective],
  templateUrl: './footer.html',
  host: { class: 'block' },
})
export class Footer {}
