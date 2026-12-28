import { Directive } from '@angular/core';

/** Estiliza thead, th, td y filas desde la utilidad data-table (primitives.css). */
@Directive({
  selector: 'table[sgTable]',
  host: { class: 'data-table' },
})
export class SgTable {}
