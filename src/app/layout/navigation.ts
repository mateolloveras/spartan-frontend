import { UserRole } from '../core/auth/session.model';

export interface NavItem {
  /** Ruta absoluta. */
  readonly path: string;
  /** Clave completa de es.json. */
  readonly labelKey: string;
  /** Nombre de Material Symbols. */
  readonly icon: string;
}

export interface RoleNavigation {
  readonly items: readonly NavItem[];
  /** Botón destacado al pie de la barra lateral. */
  readonly action?: NavItem;
}

const item = (path: string, labelKey: string, icon: string): NavItem => ({ path, labelKey, icon });

export const NAVIGATION: Readonly<Record<UserRole, RoleNavigation>> = {
  admin: {
    items: [
      item('/admin/dashboard', 'nav.admin.dashboard', 'shield'),
      item('/admin/users', 'nav.admin.users', 'admin_panel_settings'),
      item('/admin/plans', 'nav.admin.plans', 'payments'),
      item('/admin/memberships', 'nav.admin.memberships', 'description'),
      item('/admin/schedules', 'nav.admin.schedules', 'calendar_month'),
    ],
  },
  employee: {
    items: [
      item('/employee/dashboard', 'nav.employee.dashboard', 'shield'),
      item('/employee/classes', 'nav.employee.classes', 'calendar_month'),
      item('/employee/workouts', 'nav.employee.workouts', 'fitness_center'),
      item('/employee/clients', 'nav.employee.clients', 'groups'),
    ],
  },
  client: {
    items: [
      item('/client/dashboard', 'nav.client.dashboard', 'shield'),
      item('/client/schedules', 'nav.client.schedules', 'calendar_month'),
      item('/client/workouts', 'nav.client.workouts', 'fitness_center'),
      item('/client/memberships', 'nav.client.memberships', 'description'),
    ],
    action: item('/client/log-workout', 'nav.client.logWorkout', 'add'),
  },
};
