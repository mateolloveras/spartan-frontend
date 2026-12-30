import { AppErrorKind } from '../../core/errors/app-error';
import es from '../../../../public/i18n/es.json';

const kinds: Record<AppErrorKind, true> = {
  validation: true,
  unauthorized: true,
  forbidden: true,
  'not-found': true,
  conflict: true,
  unknown: true,
};

describe('es.json', () => {
  it('has common.retry', () => {
    expect(es.common.retry.length).toBeGreaterThan(0);
  });

  it('has the form.errors keys', () => {
    for (const k of ['required', 'minlength', 'email', 'invalid'] as const) {
      expect(es.form.errors[k].length).toBeGreaterThan(0);
    }
  });

  it('has the session keys', () => {
    const texts = [
      es.common.logout,
      ...Object.values(es.auth.login),
      ...Object.values(es.auth.noAccess),
    ];
    expect(texts).toHaveLength(10);
    for (const text of texts) expect(text.length).toBeGreaterThan(0);
  });

  it('has an errors.<kind> text for every AppErrorKind', () => {
    const errors = es.errors as Record<string, string>;
    for (const kind of Object.keys(kinds)) {
      expect((errors[kind] ?? '').length).toBeGreaterThan(0);
    }
  });
});
