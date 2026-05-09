import type { NextFunction, Request, Response } from "express";
import type { NotificationUseCase } from "../useCases/notifications/NotificationUseCase.js";

function readIdsFromBody(body: unknown): string[] | null {
  if (!body || typeof body !== "object") return null;
  const ids = (body as { ids?: unknown }).ids;
  if (!Array.isArray(ids)) return null;
  const out: string[] = [];
  for (const x of ids) {
    if (typeof x === "string" && x.length > 0) out.push(x);
  }
  return out;
}

export class NotificationController {
  constructor(private readonly useCase: NotificationUseCase) {}

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = await this.useCase.listForUser(req.user!);
      res.json(payload);
    } catch (e) {
      next(e);
    }
  };

  markRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ids = readIdsFromBody(req.body);
      if (!ids) {
        res.status(400).json({ message: "Expected body: { ids: string[] }" });
        return;
      }
      await this.useCase.markRead(req.user!, ids);
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  };

  markUnread = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ids = readIdsFromBody(req.body);
      if (!ids) {
        res.status(400).json({ message: "Expected body: { ids: string[] }" });
        return;
      }
      await this.useCase.markUnread(req.user!, ids);
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  };

  markAllRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.useCase.markAllRead(req.user!);
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  };
}
