import type { Request, Response } from "express";
import { IdempotencyModel } from "../infrastructure/persistence/models/IdempotencyModel.js";

export function idempotentRouteKey(req: Request): string {
  return `${req.method} ${req.path}`;
}

export async function replayIfIdempotent(req: Request, res: Response): Promise<boolean> {
  const key = req.header("Idempotency-Key") ?? req.header("idempotency-key");
  const user = req.user;
  if (!key || !user) return false;
  const route = idempotentRouteKey(req);
  const prev = await IdempotencyModel.findOne({
    key,
    userId: user.id,
    route,
  }).lean();
  if (!prev) return false;
  res.status(prev.statusCode).json(JSON.parse(prev.responseBody));
  return true;
}

export async function storeIdempotentResult(req: Request, statusCode: number, body: unknown): Promise<void> {
  const key = req.header("Idempotency-Key") ?? req.header("idempotency-key");
  const user = req.user;
  if (!key || !user) return;
  const route = idempotentRouteKey(req);
  await IdempotencyModel.findOneAndUpdate(
    { key, userId: user.id, route },
    {
      $set: {
        statusCode,
        responseBody: JSON.stringify(body),
        createdAt: new Date(),
      },
    },
    { upsert: true }
  );
}
