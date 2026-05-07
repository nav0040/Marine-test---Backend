import type { Request, Response } from "express";
export declare function idempotentRouteKey(req: Request): string;
export declare function replayIfIdempotent(req: Request, res: Response): Promise<boolean>;
export declare function storeIdempotentResult(req: Request, statusCode: number, body: unknown): Promise<void>;
