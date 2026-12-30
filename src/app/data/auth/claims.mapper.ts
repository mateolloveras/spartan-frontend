import { Session, USER_ROLES } from '../../core/auth/session.model';

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};

const asText = (value: unknown): string => (typeof value === 'string' ? value : '');

/** Claims del access token (contrato auth.md). Los roles propios de Keycloak se descartan. */
export function toSession(claims: unknown): Session {
  const source = asRecord(claims);
  const granted = asRecord(source['realm_access'])['roles'];
  const roles = Array.isArray(granted) ? granted : [];
  return {
    name: asText(source['name']) || asText(source['preferred_username']),
    roles: USER_ROLES.filter((role) => roles.includes(role)),
  };
}
