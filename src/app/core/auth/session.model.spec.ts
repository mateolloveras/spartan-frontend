import { primaryRole } from './session.model';

describe('primaryRole', () => {
  it('returns the only role', () => {
    expect(primaryRole(['client'])).toBe('client');
    expect(primaryRole(['employee'])).toBe('employee');
    expect(primaryRole(['admin'])).toBe('admin');
  });

  it('prefers admin, then employee, then client, whatever the order', () => {
    expect(primaryRole(['client', 'admin', 'employee'])).toBe('admin');
    expect(primaryRole(['employee', 'client', 'admin'])).toBe('admin');
    expect(primaryRole(['client', 'employee'])).toBe('employee');
  });

  it('returns null without roles', () => {
    expect(primaryRole([])).toBeNull();
  });
});
