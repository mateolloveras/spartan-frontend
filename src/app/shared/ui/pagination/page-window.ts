export type PageItem = number | 'ellipsis';

/** Cantidad máxima de posiciones visibles. */
const SLOTS = 7;

export function totalPagesOf(totalCount: number, pageSize: number): number {
  return Math.max(1, Math.ceil(totalCount / Math.max(1, pageSize)));
}

/** Páginas visibles: todas si entran; si no, extremos, vecinas de la actual y elipsis. */
export function pageWindow(current: number, totalPages: number): readonly PageItem[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);

  if (totalPages <= SLOTS) return range(1, totalPages);
  if (current <= 4) return [...range(1, 5), 'ellipsis', totalPages];
  if (current >= totalPages - 3) return [1, 'ellipsis', ...range(totalPages - 4, totalPages)];
  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', totalPages];
}
