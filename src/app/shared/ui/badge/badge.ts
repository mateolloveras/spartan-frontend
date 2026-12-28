import { Component, computed, input } from '@angular/core';

export type SgBadgeTone = 'blood' | 'gold' | 'muted';

const BASE =
  'inline-flex items-center gap-2 border px-3 py-2 font-label text-xs uppercase rounded-control';

const TONES: Record<SgBadgeTone, string> = {
  blood: 'bg-primary-container/20 text-primary border-primary-container/40',
  gold: 'bg-secondary/10 text-secondary border-secondary/30',
  muted: 'bg-surface-container-highest/40 text-on-surface-variant border-outline-variant/40',
};

const DOTS: Record<SgBadgeTone, string> = {
  blood: 'size-2 rounded-full bg-primary',
  gold: 'size-2 rounded-full bg-secondary',
  muted: 'size-2 rounded-full bg-on-surface-variant/40',
};

@Component({
  selector: 'sg-badge',
  templateUrl: './badge.html',
  host: { '[class]': 'classes()' },
})
export class SgBadge {
  readonly tone = input<SgBadgeTone>('muted');
  readonly dot = input(false);

  protected readonly classes = computed(() => `${BASE} ${TONES[this.tone()]}`);
  protected readonly dotClass = computed(() => DOTS[this.tone()]);
}
