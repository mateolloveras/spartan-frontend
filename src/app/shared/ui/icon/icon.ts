import { Component, computed, input } from '@angular/core';

/** Ícono de Material Symbols. Los nombres disponibles están en public/fonts/material-symbols/icons.txt. */
@Component({
  selector: 'sg-icon',
  templateUrl: './icon.html',
  host: { class: 'inline-flex' },
})
export class SgIcon {
  readonly name = input.required<string>();
  readonly filled = input(false);
  /** Tamaño en px. */
  readonly size = input(24);

  protected readonly glyph = computed(() =>
    this.filled() ? 'icon-glyph [--icon-fill:1]' : 'icon-glyph',
  );
}
