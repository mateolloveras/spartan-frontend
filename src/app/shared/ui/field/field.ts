import { Component, computed, input } from '@angular/core';

let nextId = 0;

/** Etiqueta, ayuda y error de un control con sgInput (que no debe traer id propio). */
@Component({
  selector: 'sg-field',
  templateUrl: './field.html',
  host: { class: 'block' },
})
export class SgField {
  readonly label = input.required<string>();
  readonly hint = input<string>();
  readonly error = input<string>();

  readonly controlId = `sg-field-${nextId++}`;
  protected readonly descriptionId = `${this.controlId}-desc`;

  readonly describedById = computed(() =>
    this.error() || this.hint() ? this.descriptionId : null,
  );
}
