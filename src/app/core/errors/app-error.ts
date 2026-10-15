export type AppErrorKind =
  | 'validation' // 400
  | 'unauthorized' // 401
  | 'forbidden' // 403
  | 'not-found' // 404
  | 'conflict' // 409
  | 'unknown'; // red (status 0), 5xx, 405, 415, 422 y cualquier otro

export interface AppError {
  readonly kind: AppErrorKind;
  /** detail ?? title del backend, o 'unknown'. Texto técnico: la UI NO lo muestra; usa errors.<kind>. */
  readonly message: string;
  /** Solo en 'validation' y solo si el 400 trae `errors`. Claves en camelCase. */
  readonly fieldErrors?: Readonly<Record<string, readonly string[]>>;
}
