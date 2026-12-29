import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { API_BASE_URL } from './data/api-config';
import { provideFakeSession } from './data/auth/in-memory-session.provider';
import { provideDataLayer } from './data/data.providers';
import { provideAppI18n } from './shared/i18n/i18n.providers';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(), // T-007 agrega el interceptor de auth (solo para URLs bajo API_BASE_URL)
    { provide: API_BASE_URL, useValue: environment.apiUrl },
    provideDataLayer(environment.fakeModules),
    provideFakeSession(environment.fakeSession), // T-007 lo reemplaza por la sesión de Keycloak
    provideAppI18n(),
  ],
};
