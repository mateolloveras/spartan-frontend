import { Session } from '../app/core/auth/session.model';

export interface Environment {
  /** URL base de la API, sin barra final. */
  readonly apiUrl: string;
  /** Módulos de data/ que todavía usan el repositorio en memoria. */
  readonly fakeModules: readonly string[];
  /** Sesión falsa hasta T-007 (Keycloak). */
  readonly fakeSession: Session;
}
