import { Component, computed, input } from '@angular/core';
import { SgIcon } from '../icon/icon';

export type SgStateKind = 'loading' | 'error' | 'empty';

const BASE = 'slab flex flex-col items-center gap-4 border px-8 py-12 text-center';

const BORDERS: Record<SgStateKind, string> = {
  loading: 'border-outline-variant',
  error: 'border-error/40',
  empty: 'border-outline-variant',
};

const ICON_TONES: Record<SgStateKind, string> = {
  loading: 'text-outline',
  error: 'text-error',
  empty: 'text-outline',
};

/** Estado de carga, error o vacío. Las acciones se proyectan. */
@Component({
  selector: 'sg-state-panel',
  imports: [SgIcon],
  templateUrl: './state-panel.html',
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'role()',
    '[attr.aria-busy]': 'busy()',
  },
})
export class SgStatePanel {
  readonly kind = input.required<SgStateKind>();
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly icon = input<string>();

  protected readonly classes = computed(() => `${BASE} ${BORDERS[this.kind()]}`);
  protected readonly iconTone = computed(() => ICON_TONES[this.kind()]);
  protected readonly role = computed(() => (this.kind() === 'error' ? 'alert' : 'status'));
  protected readonly busy = computed(() => (this.kind() === 'loading' ? 'true' : null));
}
