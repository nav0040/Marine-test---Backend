/** Shared list API limits — enforced on maintenance, drills, and audit collection routes. */
export declare const LIST_DEFAULT_PAGE = 1;
export declare const LIST_DEFAULT_LIMIT = 20;
export declare const LIST_MAX_LIMIT = 100;
export declare function clampPage(page: number | undefined): number;
export declare function clampLimit(limit: number | undefined): number;
