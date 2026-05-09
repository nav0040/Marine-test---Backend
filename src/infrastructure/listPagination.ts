/** Shared list API limits — enforced on maintenance, drills, and audit collection routes. */
export const LIST_DEFAULT_PAGE = 1;
export const LIST_DEFAULT_LIMIT = 20;
export const LIST_MAX_LIMIT = 100;

export function clampPage(page: number | undefined): number {
  const p = page ?? LIST_DEFAULT_PAGE;
  return Number.isFinite(p) && p >= 1 ? Math.floor(p) : LIST_DEFAULT_PAGE;
}

export function clampLimit(limit: number | undefined): number {
  const n = limit ?? LIST_DEFAULT_LIMIT;
  if (!Number.isFinite(n)) return LIST_DEFAULT_LIMIT;
  return Math.min(LIST_MAX_LIMIT, Math.max(1, Math.floor(n)));
}
