import { Component, input } from '@angular/core';

@Component({
  selector: 'sg-stat',
  templateUrl: './stat.html',
  host: { class: 'block' },
})
export class SgStat {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly unit = input<string>();
  readonly hint = input<string>();
}
