import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';
import { AppError } from '../../core/errors/app-error';
import { mapHttpError, toAppError } from './http-error';

const http = (status: number, error: unknown = null): HttpErrorResponse =>
  new HttpErrorResponse({ status, error });

describe('toAppError', () => {
  it('maps 400 with errors to validation with camelCase fieldErrors', () => {
    const e = toAppError(
      http(400, {
        title: 'Validation',
        detail: 'x',
        errors: { page_size: ['a', 'b'], class_session_id: ['c'] },
      }),
    );
    expect(e.kind).toBe('validation');
    expect(e.fieldErrors).toEqual({ pageSize: ['a', 'b'], classSessionId: ['c'] });
  });

  it('maps 400 without errors to validation without fieldErrors', () => {
    const e = toAppError(http(400, { detail: 'Dominio' }));
    expect(e.kind).toBe('validation');
    expect('fieldErrors' in e).toBe(false);
  });

  it('tolerates malformed errors', () => {
    expect('fieldErrors' in toAppError(http(400, { errors: 'boom' }))).toBe(false);
    expect('fieldErrors' in toAppError(http(400, { errors: ['x'] }))).toBe(false);
    const e = toAppError(http(400, { errors: { a_b: 'x', c_d: [1, 'ok'], e: [] } }));
    expect(e.fieldErrors).toEqual({ cD: ['ok'] });
  });

  it.each([
    [401, 'unauthorized'],
    [403, 'forbidden'],
    [404, 'not-found'],
    [409, 'conflict'],
  ] as const)('maps %i to %s', (status, kind) => {
    expect(toAppError(http(status, { detail: 'd' }))).toEqual({ kind, message: 'd' });
  });

  it.each([422, 405, 415, 500, 502, 503])('maps %i to unknown', (status) => {
    expect(toAppError(http(status)).kind).toBe('unknown');
  });

  it('maps network failure (status 0, ProgressEvent) to unknown', () => {
    const e = toAppError(http(0, new ProgressEvent('error')));
    expect(e).toEqual({ kind: 'unknown', message: 'unknown' });
  });

  it('uses unknown message for string or null bodies', () => {
    expect(toAppError(http(500, 'text')).message).toBe('unknown');
    expect(toAppError(http(500, null)).message).toBe('unknown');
  });

  it('prefers detail over title, falls back to title', () => {
    expect(toAppError(http(409, { detail: 'd', title: 't' })).message).toBe('d');
    expect(toAppError(http(405, { title: 'Method Not Allowed' })).message).toBe('Method Not Allowed');
  });

  it('ignores type and trace_id', () => {
    const e = toAppError(http(404, { detail: 'd', type: 'x', trace_id: 'y' }));
    expect(e).toEqual({ kind: 'not-found', message: 'd' });
  });

  it('maps non-HTTP errors to unknown', () => {
    expect(toAppError(new TypeError('x'))).toEqual({ kind: 'unknown', message: 'unknown' });
  });

  it('omits fieldErrors outside validation', () => {
    expect('fieldErrors' in toAppError(http(409, { errors: { a: ['x'] } }))).toBe(false);
  });
});

describe('mapHttpError', () => {
  it('passes successful values through', async () => {
    await expect(firstValueFrom(of(1).pipe(mapHttpError()))).resolves.toBe(1);
  });

  it('translates errors to AppError', async () => {
    const result = await firstValueFrom(throwError(() => http(403)).pipe(mapHttpError())).catch(
      (e: AppError) => e,
    );
    expect((result as AppError).kind).toBe('forbidden');
  });
});
