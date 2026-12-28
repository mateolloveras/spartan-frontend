/** Datos de muestra del kit. Las clases van como literales completos para que Tailwind las detecte. */

export const TYPE_SCALE = [
  { name: 'headline-xl', classes: 'font-headline text-headline-xl' },
  { name: 'headline-lg', classes: 'font-headline text-headline-lg' },
  { name: 'headline-lg-mobile', classes: 'font-headline text-headline-lg-mobile' },
  { name: 'headline-md', classes: 'font-headline text-headline-md' },
  { name: 'body-lg', classes: 'font-body text-body-lg' },
  { name: 'body-md', classes: 'font-body text-body-md' },
  { name: 'label-caps', classes: 'font-label text-label-caps uppercase' },
  { name: 'stat-lg', classes: 'font-label text-stat-lg' },
] as const;

export const SWATCHES = [
  { name: 'surface', classes: 'bg-surface' },
  { name: 'surface-container-lowest', classes: 'bg-surface-container-lowest' },
  { name: 'surface-container-low', classes: 'bg-surface-container-low' },
  { name: 'surface-container', classes: 'bg-surface-container' },
  { name: 'surface-container-high', classes: 'bg-surface-container-high' },
  { name: 'surface-container-highest', classes: 'bg-surface-container-highest' },
  { name: 'surface-bright', classes: 'bg-surface-bright' },
  { name: 'outline', classes: 'bg-outline' },
  { name: 'outline-variant', classes: 'bg-outline-variant' },
  { name: 'on-surface', classes: 'bg-on-surface' },
  { name: 'on-surface-variant', classes: 'bg-on-surface-variant' },
  { name: 'primary', classes: 'bg-primary' },
  { name: 'primary-container', classes: 'bg-primary-container' },
  { name: 'secondary', classes: 'bg-secondary' },
  { name: 'secondary-container', classes: 'bg-secondary-container' },
  { name: 'tertiary-container', classes: 'bg-tertiary-container' },
  { name: 'error', classes: 'bg-error' },
  { name: 'error-container', classes: 'bg-error-container' },
  { name: 'gold-inlay', classes: 'bg-gold-inlay' },
  { name: 'crimson', classes: 'bg-crimson' },
] as const;

export const SURFACES = [
  { key: 'forged', classes: 'forged h-24' },
  { key: 'carved', classes: 'carved h-24' },
  { key: 'slab', classes: 'slab h-24 border border-outline-variant' },
  { key: 'parchment', classes: 'parchment h-24 border border-outline-variant' },
  { key: 'inlay', classes: 'inlay h-24' },
  { key: 'stoneBg', classes: 'stone-bg h-24 border border-outline-variant' },
  { key: 'torchlight', classes: 'torchlight h-24 border border-outline-variant' },
  { key: 'blade', classes: 'blade h-24 bg-primary-container' },
  { key: 'cutTr', classes: 'cut-tr h-24 bg-surface-container-highest' },
  { key: 'cutTrBl', classes: 'cut-tr-bl h-24 bg-surface-container-highest' },
] as const;

export const DIVIDERS = [
  { key: 'spear', classes: 'spear' },
  { key: 'spear', classes: 'spear [--spear-color:var(--color-gold-inlay)]' },
  { key: 'meander', classes: 'meander' },
  { key: 'meander', classes: 'meander [--meander-color:var(--color-gold-inlay)]' },
] as const;

export const ICON_SIZES = [16, 24, 32, 48] as const;

export const FILL_SAMPLES = ['shield', 'key', 'sports_martial_arts', 'fitness_center'] as const;

/** Mismo listado que public/fonts/material-symbols/icons.txt. */
export const ICON_NAMES = [
  'account_balance',
  'account_circle',
  'add',
  'admin_panel_settings',
  'arrow_forward',
  'assignment',
  'bolt',
  'calendar_month',
  'campaign',
  'check_circle',
  'chevron_left',
  'chevron_right',
  'delete',
  'description',
  'directions_run',
  'double_arrow',
  'edit',
  'error',
  'event_busy',
  'expand_more',
  'fitness_center',
  'groups',
  'help_outline',
  'history_edu',
  'info',
  'key',
  'lock_open',
  'logout',
  'military_tech',
  'more_horiz',
  'more_vert',
  'new_releases',
  'notifications',
  'payments',
  'person',
  'person_add',
  'radio_button_unchecked',
  'schedule',
  'search',
  'settings',
  'shield',
  'sports_kabaddi',
  'sports_martial_arts',
  'stars',
  'swords',
  'timer',
  'trending_up',
  'verified',
  'warning',
  'weight',
  'workspace_premium',
] as const;

export const BUTTON_VARIANTS = ['primary', 'secondary', 'ghost'] as const;

export const BADGE_TONES = ['blood', 'gold', 'muted'] as const;

const TONES = ['slab', 'parchment'] as const;
const CUT_OPTIONS = [
  { cut: 'none', cutKey: 'cutNone' },
  { cut: 'tr', cutKey: 'cutTr' },
  { cut: 'tr-bl', cutKey: 'cutTrBl' },
] as const;

/** tone x inlay x cut */
export const CARDS = TONES.flatMap((tone) =>
  [false, true].flatMap((inlay) => CUT_OPTIONS.map((option) => ({ tone, inlay, ...option }))),
);

export const PHALANX_BARS = [
  { key: 'empty', value: 0, segments: 8 },
  { key: 'partial', value: 84, segments: 8 },
  { key: 'partial', value: 50, segments: 5 },
  { key: 'full', value: 100, segments: 8 },
] as const;

export const TABLE_ROWS = [
  { name: 'Daximus Thorne', code: 'ML-00482', role: 'client', active: true },
  { name: 'Artemis Krow', code: 'ML-00511', role: 'employee', active: true },
  { name: 'Cassius Vale', code: 'ML-00203', role: 'client', active: false },
  { name: 'General Tiberius', code: 'ML-00001', role: 'employee', active: true },
] as const;

/** Con 20 por página: primera, intermedia, última y un solo extremo. */
export const PAGINATION_CASES = [
  { key: 'first', page: 1, totalCount: 300 },
  { key: 'middle', page: 8, totalCount: 300 },
  { key: 'last', page: 15, totalCount: 300 },
  { key: 'single', page: 1, totalCount: 8 },
] as const;
