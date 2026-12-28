import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'sg-phalanx-bar',
  templateUrl: './phalanx-bar.html',
  host: { class: 'block' },
})
export class SgPhalanxBar {
  /** 0 a 100. */
  readonly value = input.required<number>();
  /** Para lectores de pantalla, ya traducido. */
  readonly label = input.required<string>();
  readonly segments = input(8);

  protected readonly clamped = computed(() => {
    const value = this.value();
    return Number.isNaN(value) ? 0 : Math.min(Math.max(value, 0), 100);
  });

  protected readonly fills = computed(() => {
    const count = Math.max(1, Math.floor(this.segments()) || 1);
    const filled = (this.clamped() / 100) * count;
    return Array.from({ length: count }, (_, i) => Math.min(Math.max(filled - i, 0), 1) * 100);
  });
}
