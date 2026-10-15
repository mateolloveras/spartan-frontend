import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { provideAppI18n } from './i18n.providers';

describe('provideAppI18n', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideAppI18n()],
    });
  });

  it('uses es as the only and default language', () => {
    const t = TestBed.inject(TranslocoService);
    expect(t.getDefaultLang()).toBe('es');
    expect(t.getAvailableLangs()).toEqual(['es']);
  });

  it('loads /i18n/es.json and translates', async () => {
    const t = TestBed.inject(TranslocoService);
    const http = TestBed.inject(HttpTestingController);
    const loaded = firstValueFrom(t.load('es'));
    const req = http.expectOne('/i18n/es.json');
    expect(req.request.method).toBe('GET');
    req.flush({ common: { retry: 'Reintentar' } });
    await loaded;
    expect(t.translate('common.retry')).toBe('Reintentar');
    http.verify();
  });
});
