import es from '../../../public/i18n/es.json';
import { NAVIGATION, NavItem } from './navigation';

const summary = (items: readonly NavItem[]) => items.map(({ path, icon }) => [path, icon]);

const translate = (key: string): unknown =>
  key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], es);

describe('NAVIGATION', () => {
  it('lists the admin entries in order', () => {
    expect(summary(NAVIGATION.admin.items)).toEqual([
      ['/admin/dashboard', 'shield'],
      ['/admin/users', 'admin_panel_settings'],
      ['/admin/plans', 'payments'],
      ['/admin/memberships', 'description'],
      ['/admin/schedules', 'calendar_month'],
    ]);
  });

  it('lists the employee entries in order', () => {
    expect(summary(NAVIGATION.employee.items)).toEqual([
      ['/employee/dashboard', 'shield'],
      ['/employee/classes', 'calendar_month'],
      ['/employee/workouts', 'fitness_center'],
      ['/employee/clients', 'groups'],
    ]);
  });

  it('lists the client entries in order', () => {
    expect(summary(NAVIGATION.client.items)).toEqual([
      ['/client/dashboard', 'shield'],
      ['/client/schedules', 'calendar_month'],
      ['/client/workouts', 'fitness_center'],
      ['/client/memberships', 'description'],
    ]);
  });

  it('gives only the client a highlighted action', () => {
    expect(NAVIGATION.admin.action).toBeUndefined();
    expect(NAVIGATION.employee.action).toBeUndefined();
    expect(summary([NAVIGATION.client.action!])).toEqual([['/client/log-workout', 'add']]);
  });

  it('has a text in es.json for every entry', () => {
    const entries = Object.values(NAVIGATION).flatMap(({ items, action }) =>
      action ? [...items, action] : [...items],
    );
    for (const { labelKey } of entries) {
      expect(typeof translate(labelKey), labelKey).toBe('string');
    }
  });
});
