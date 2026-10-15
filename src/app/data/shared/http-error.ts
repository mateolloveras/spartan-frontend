import { HttpErrorResponse } from '@angular/common/http';
import { MonoTypeOperatorFunction, catchError, throwError } from 'rxjs';
import { AppError, AppErrorKind } from '../../core/errors/app-error';

const KIND_BY_STATUS: Readonly<Record<number, AppErrorKind>> = {
  400: 'validation',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not-found',
  409: 'conflict',
};

const UNKNOWN = 'unknown';

const toCamel = (s: string): string =>
  s.charAt(0).toLowerCase() + s.slice(1).replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

function readText(body: Record<string, unknown>, key: string): string | undefined {
  const value = body[key];
  return typeof value === 'string' ? value : undefined;
}

function readFieldErrors(body: Record<string, unknown>): Record<string, readonly string[]> | undefined {
  const errors = body['errors'];
  if (!isPlainObject(errors)) return undefined;
  const result: Record<string, readonly string[]> = {};
  for (const [key, value] of Object.entries(errors)) {
    if (!Array.isArray(value)) continue;
    const messages = value.filter((m): m is string => typeof m === 'string');
    if (messages.length > 0) result[toCamel(key)] = messages;
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

export function toAppError(err: unknown): AppError {
  if (!(err instanceof HttpErrorResponse)) {
    return { kind: UNKNOWN, message: UNKNOWN };
  }
  const kind = KIND_BY_STATUS[err.status] ?? UNKNOWN;
  const body = isPlainObject(err.error) ? err.error : {};
  const message = readText(body, 'detail') ?? readText(body, 'title') ?? UNKNOWN;
  const fieldErrors = kind === 'validation' ? readFieldErrors(body) : undefined;
  return fieldErrors ? { kind, message, fieldErrors } : { kind, message };
}

/** Úsese al final del pipe de cada llamada HTTP. */
export function mapHttpError<T>(): MonoTypeOperatorFunction<T> {
  return catchError((e: unknown) => throwError(() => toAppError(e)));
}
