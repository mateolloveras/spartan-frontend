import { Component, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  SgBadge,
  SgButton,
  SgCard,
  SgField,
  SgIcon,
  SgInput,
  SgPagination,
  SgPhalanxBar,
  SgStat,
  SgStatePanel,
  SgTable,
} from '../../shared/ui';
import {
  BADGE_TONES,
  BUTTON_VARIANTS,
  CARDS,
  DIVIDERS,
  FILL_SAMPLES,
  ICON_NAMES,
  ICON_SIZES,
  PAGINATION_CASES,
  PHALANX_BARS,
  SURFACES,
  SWATCHES,
  TABLE_ROWS,
  TYPE_SCALE,
} from './ui-kit.data';

@Component({
  selector: 'app-ui-kit-page',
  imports: [
    TranslocoDirective,
    SgBadge,
    SgButton,
    SgCard,
    SgField,
    SgIcon,
    SgInput,
    SgPagination,
    SgPhalanxBar,
    SgStat,
    SgStatePanel,
    SgTable,
  ],
  templateUrl: './ui-kit.page.html',
  host: { class: 'block' },
})
export class UiKitPage {
  protected readonly typeScale = TYPE_SCALE;
  protected readonly swatches = SWATCHES;
  protected readonly surfaces = SURFACES;
  protected readonly dividers = DIVIDERS;
  protected readonly iconSizes = ICON_SIZES;
  protected readonly fillSamples = FILL_SAMPLES;
  protected readonly iconNames = ICON_NAMES;
  protected readonly buttonVariants = BUTTON_VARIANTS;
  protected readonly badgeTones = BADGE_TONES;
  protected readonly cards = CARDS;
  protected readonly phalanxBars = PHALANX_BARS;
  protected readonly rows = TABLE_ROWS;
  protected readonly paginationCases = PAGINATION_CASES;
  protected readonly page = signal(1);
}
