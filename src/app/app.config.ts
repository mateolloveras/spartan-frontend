import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { API_BASE_URL } from './data/api-config';
import { authInterceptor } from './data/auth/auth.interceptor';
import { provideKeycloakAuth } from './data/auth/auth.providers';
import { provideDataLayer } from './data/data.providers';
import { provideAppI18n } from './shared/i18n/i18n.providers';
import { provideSessionLossRedirect } from './shared/navigation/session-loss.redirect';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])), // token solo bajo API_BASE_URL
    { provide: API_BASE_URL, useValue: environment.apiUrl },
    provideDataLayer(environment.fakeModules),
    provideKeycloakAuth(environment.keycloak),
    provideSessionLossRedirect(),
    provideAppI18n(),
  ],
};
