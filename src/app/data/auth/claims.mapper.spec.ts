import { toSession } from './claims.mapper';

describe('toSession', () => {
  it('reads the name and the realm roles', () => {
    const claims = { name: 'Gorgo', realm_access: { roles: ['employee'] } };

    expect(toSession(claims)).toEqual({ name: 'Gorgo', roles: ['employee'] });
  });

  it('drops the Keycloak roles and the duplicates', () => {
    const roles = ['offline_access', 'admin', 'default-roles-spartan-gym', 'admin', 'client'];

    expect(toSession({ realm_access: { roles } }).roles).toEqual(['client', 'admin']);
  });

  it.each([
    {},
    { realm_access: null },
    { realm_access: {} },
    { realm_access: { roles: 'admin' } },
    undefined,
    'token',
  ])('has no roles for %j', (claims) => {
    expect(toSession(claims).roles).toEqual([]);
  });

  it('falls back to preferred_username and then to empty', () => {
    expect(toSession({ preferred_username: 'gorgo' }).name).toBe('gorgo');
    expect(toSession({ name: '', preferred_username: 'gorgo' }).name).toBe('gorgo');
    expect(toSession({}).name).toBe('');
  });

  it('ignores a root role claim', () => {
    expect(toSession({ role: 'admin' }).roles).toEqual([]);
  });
});
