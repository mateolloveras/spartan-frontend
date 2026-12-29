import { HttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';
import { appConfig } from './app.config';
import { SessionProvider } from './core/auth/session.provider';
import { API_BASE_URL } from './data/api-config';

describe('appConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
  });

  it('provides API_BASE_URL from the environment', () => {
    expect(TestBed.inject(API_BASE_URL)).toBe(environment.apiUrl);
  });

  it('resolves HttpClient and TranslocoService', () => {
    expect(TestBed.inject(HttpClient)).toBeTruthy();
    expect(TestBed.inject(TranslocoService)).toBeTruthy();
  });

  it('provides the fake session from the environment', async () => {
    const session = await firstValueFrom(TestBed.inject(SessionProvider).session$);
    expect(session).toEqual(environment.fakeSession);
  });
});
