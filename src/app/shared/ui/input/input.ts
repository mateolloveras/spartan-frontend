import { Directive, HostAttributeToken, inject } from '@angular/core';
import { SgField } from '../field/field';

/**
 * Estilo tallado sobre el control nativo (funciona con formularios reactivos sin ControlValueAccessor).
 * Dentro de un sg-field toma el id, la descripción y el estado de error del campo.
 */
@Directive({
  selector: 'input[sgInput], select[sgInput], textarea[sgInput]',
  host: {
    class:
      'carved block w-full px-4 py-4 font-body text-body-md text-on-surface rounded-control ' +
      'placeholder:text-on-surface-variant/60 disabled:opacity-50 disabled:cursor-not-allowed ' +
      '[&.ng-invalid.ng-touched]:border-b-error aria-invalid:border-b-error',
    '[attr.id]': 'field?.controlId ?? ownId',
    '[attr.aria-describedby]': 'field?.describedById() ?? ownDescribedBy',
    '[attr.aria-invalid]': "field?.error() ? 'true' : ownInvalid",
  },
})
export class SgInput {
  protected readonly field = inject(SgField, { optional: true });
  // Atributos estáticos del consumidor: un binding en null los borraría.
  protected readonly ownId = inject(new HostAttributeToken('id'), { optional: true });
  protected readonly ownDescribedBy = inject(new HostAttributeToken('aria-describedby'), {
    optional: true,
  });
  protected readonly ownInvalid = inject(new HostAttributeToken('aria-invalid'), {
    optional: true,
  });
}
