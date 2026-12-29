import { homeUrl } from './home-url';

describe('homeUrl', () => {
  it('points to the dashboard of each role', () => {
    expect(homeUrl('admin')).toBe('/admin/dashboard');
    expect(homeUrl('employee')).toBe('/employee/dashboard');
    expect(homeUrl('client')).toBe('/client/dashboard');
  });

  it('is null without a role', () => {
    expect(homeUrl(null)).toBeNull();
  });
});
