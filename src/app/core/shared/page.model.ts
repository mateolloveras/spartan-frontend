export interface Page<T> {
  readonly items: readonly T[];
  /** Desde 1. */
  readonly page: number;
  /** Máx. 100 (contrato). */
  readonly pageSize: number;
  readonly totalCount: number;
}
