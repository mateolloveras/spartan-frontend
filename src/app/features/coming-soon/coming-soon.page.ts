import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { SgStatePanel } from '../../shared/ui';

/** Página provisoria de las secciones que todavía no se construyeron. */
@Component({
  selector: 'app-coming-soon-page',
  imports: [TranslocoDirective, SgStatePanel],
  templateUrl: './coming-soon.page.html',
  host: { class: 'block' },
})
export class ComingSoonPage {
  /** Llega desde data de la ruta. */
  readonly titleKey = input.required<string>();
}
