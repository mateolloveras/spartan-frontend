import { UserRole } from '../../core/auth/session.model';

/** Pantalla de inicio de un rol. Sin rol no hay inicio. */
export function homeUrl(role: UserRole | null): string | null {
  return role ? `/${role}/dashboard` : null;
}
