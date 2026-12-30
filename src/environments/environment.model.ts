/** Datos públicos del realm; nunca secretos. */
export interface KeycloakSettings {
  readonly url: string;
  readonly realm: string;
  readonly clientId: string;
}

export interface Environment {
  /** URL base de la API, sin barra final. */
  readonly apiUrl: string;
  /** Módulos de data/ que todavía usan el repositorio en memoria. */
  readonly fakeModules: readonly string[];
  readonly keycloak: KeycloakSettings;
}
