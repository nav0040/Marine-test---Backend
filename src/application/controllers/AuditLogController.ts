import type { NextFunction, Request, Response } from "express";
import { validateQuery } from "../../infrastructure/validation/validateRequest.js";
import {
  auditListQuerySchema,
} from "../../infrastructure/validation/schemas/auditSchemas.js";
import type { AuditLogUseCase } from "../useCases/audit/AuditLogUseCase.js";

export class AuditLogController {
  constructor(private readonly useCase: AuditLogUseCase) {}

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = await validateQuery(auditListQuerySchema, req.query);
      const user = req.user!;
      const payload = await this.useCase.list(user, q);
      res.json(payload);
    } catch (e) {
      next(e);
    }
  };
}
