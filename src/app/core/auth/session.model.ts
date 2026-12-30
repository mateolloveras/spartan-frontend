export type UserRole = 'client' | 'employee' | 'admin';

export const USER_ROLES: readonly UserRole[] = ['client', 'employee', 'admin'];

export interface Session {
  readonly name: string;
  /** Puede estar vacío o traer varios (ver contrato auth.md). */
  readonly roles: readonly UserRole[];
}

const ROLE_PRIORITY: readonly UserRole[] = ['admin', 'employee', 'client'];

/** Rol que define el menú y la pantalla de inicio. Prioridad: admin, employee, client. Sin roles: null. */
export function primaryRole(roles: readonly UserRole[]): UserRole | null {
  return ROLE_PRIORITY.find((role) => roles.includes(role)) ?? null;
}
