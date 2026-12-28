import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  Translation,
  TranslocoLoader,
  provideTransloco,
  provideTranslocoScope,
} from '@jsverse/transloco';
import { Observable, of } from 'rxjs';
import uikit from '../../../../public/i18n/uikit/es.json';
import { UiKitPage } from './ui-kit.page';

@Injectable()
class InlineLoader implements TranslocoLoader {
  getTranslation(lang: string): Observable<Translation> {
    return of(lang === 'uikit/es' ? uikit : {});
  }
}

const SECTIONS: Record<string, keyof typeof uikit.section> = {
  'kit-utilities': 'utilities',
  'kit-icon': 'icon',
  'kit-button': 'button',
  'kit-field': 'field',
  'kit-card': 'card',
  'kit-badge': 'badge',
  'kit-stat': 'stat',
  'kit-phalanx': 'phalanx',
  'kit-state-panel': 'statePanel',
  'kit-table': 'table',
  'kit-pagination': 'pagination',
};

describe('UiKitPage', () => {
  it('renders every section with its translated title', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTransloco({
          config: { availableLangs: ['es'], defaultLang: 'es' },
          loader: InlineLoader,
        }),
        provideTranslocoScope('uikit'),
      ],
    });
    const fixture = TestBed.createComponent(UiKitPage);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('h1')?.textContent?.trim()).toBe(uikit.title);
    for (const [id, key] of Object.entries(SECTIONS)) {
      expect(host.querySelector(`#${id} h2`)?.textContent?.trim()).toBe(uikit.section[key]);
    }
  });
});
