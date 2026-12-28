import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';

export type SgCardTone = 'slab' | 'parchment';
export type SgCardCut = 'none' | 'tr' | 'tr-bl';

const SURFACES: Record<SgCardTone, string> = { slab: 'slab', parchment: 'parchment' };
const CUTS: Record<Exclude<SgCardCut, 'none'>, string> = { tr: 'cut-tr', 'tr-bl': 'cut-tr-bl' };

@Component({
  selector: 'sg-card',
  imports: [NgTemplateOutlet],
  templateUrl: './card.html',
  host: { class: 'block' },
})
export class SgCard {
  readonly tone = input<SgCardTone>('slab');
  readonly inlay = input(false);
  readonly cut = input<SgCardCut>('none');

  protected readonly flat = computed(
    () =>
      `${SURFACES[this.tone()]} ${this.inlay() ? 'inlay' : 'border border-outline-variant'} ` +
      'rounded-control h-full',
  );

  /** Borde con corte: la capa externa es el color del borde y la interna la superficie, 1px adentro. */
  protected readonly outer = computed(() => {
    const cut = this.cut();
    if (cut === 'none') return '';
    const border = this.inlay() ? 'bg-gold-inlay' : 'bg-outline-variant';
    return `${CUTS[cut]} ${border} p-px h-full [--cut:var(--cut-md)]`;
  });

  // Con 1px de borde y corte de 45°, el corte interior es (corte - 0.586px)
  protected readonly inner = computed(() => {
    const cut = this.cut();
    if (cut === 'none') return '';
    return `${CUTS[cut]} ${SURFACES[this.tone()]} h-full [--cut:calc(var(--cut-md)_-_0.586px)]`;
  });
}
