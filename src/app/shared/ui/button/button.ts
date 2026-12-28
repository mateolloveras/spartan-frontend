import { Directive, computed, input } from '@angular/core';

export type SgButtonVariant = 'primary' | 'secondary' | 'ghost';

const BASE =
  'inline-flex items-center justify-center gap-2 font-label text-label-caps uppercase ' +
  'rounded-control cursor-pointer disabled:opacity-50 disabled:pointer-events-none ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-inlay';

const VARIANTS: Record<SgButtonVariant, string> = {
  primary: 'forged px-8 py-4 text-on-primary-container',
  secondary: 'inlay bg-transparent px-8 py-4 text-secondary hover:bg-secondary/10',
  ghost:
    'bg-surface-container-highest p-2 text-on-surface-variant hover:bg-surface-bright hover:text-primary',
};

/** Estilo sobre el elemento nativo: conserva disabled, type, routerLink y el teclado. */
@Directive({
  selector: 'button[sgButton], a[sgButton]',
  host: { '[class]': 'classes()' },
})
export class SgButton {
  readonly variant = input<SgButtonVariant>('primary');

  protected readonly classes = computed(() => `${BASE} ${VARIANTS[this.variant()]}`);
}
