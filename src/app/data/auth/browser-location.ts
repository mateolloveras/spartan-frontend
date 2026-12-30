import { DOCUMENT, InjectionToken, inject } from '@angular/core';

export type BrowserLocation = Pick<Location, 'origin' | 'pathname' | 'search' | 'hash' | 'reload'>;

export const BROWSER_LOCATION = new InjectionToken<BrowserLocation>('BROWSER_LOCATION', {
  providedIn: 'root',
  factory: () => inject(DOCUMENT).location,
});
