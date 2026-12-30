import { safeReturnUrl } from './return-url';

describe('safeReturnUrl', () => {
  it.each([
    '/',
    '/client/dashboard',
    '/client/workouts?x=1#y',
    '/auth/login-history',
    '/auth/no-access',
  ])('accepts the internal url %s', (url) => {
    expect(safeReturnUrl(url)).toBe(url);
  });

  it.each<[string, unknown]>([
    ['absolute url', 'https://example.com'],
    ['protocol relative', '//example.com'],
    ['backslash', '/\\example.com'],
    ['tab', '/\t/example.com'],
    ['newline', '/\n/example.com'],
    ['delete char', '/a\u007F'],
    ['relative', 'client/dashboard'],
    ['array', ['/a', '/b']],
    ['empty', ''],
    ['undefined', undefined],
    ['null', null],
    ['login', '/auth/login'],
    ['login with query', '/auth/login?returnUrl=/a'],
    ['login with fragment', '/auth/login#a'],
  ])('rejects %s', (_name, url) => {
    expect(safeReturnUrl(url)).toBeNull();
  });
});
