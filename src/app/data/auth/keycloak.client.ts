import { InjectionToken } from '@angular/core';
import type Keycloak from 'keycloak-js';

/** Lo que la app usa del adaptador oficial; los specs lo reemplazan por un doble. */
export type KeycloakClient = Pick<
  Keycloak,
  | 'init'
  | 'login'
  | 'logout'
  | 'updateToken'
  | 'clearToken'
  | 'authenticated'
  | 'token'
  | 'tokenParsed'
  | 'onAuthSuccess'
  | 'onAuthRefreshSuccess'
  | 'onAuthRefreshError'
  | 'onAuthLogout'
>;

export const KEYCLOAK_CLIENT = new InjectionToken<KeycloakClient>('KEYCLOAK_CLIENT');
