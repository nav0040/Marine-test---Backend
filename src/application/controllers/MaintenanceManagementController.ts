import type { NextFunction, Request, Response } from "express";
import { replayIfIdempotent, storeIdempotentResult } from "../../infrastructure/http/idempotency.js";
import { validateBody, validateQuery } from "../../infrastructure/validation/validateRequest.js";
import {
  createMaintenanceBodySchema,
  maintenanceListQuerySchema,
  maintenanceNoteBodySchema,
  patchMaintenanceBodySchema,
} from "../../infrastructure/validation/schemas/maintenanceSchemas.js";
import type { MaintenanceManagementUseCase } from "../useCases/maintenance/MaintenanceManagementUseCase.js";

export class MaintenanceManagementController {
  constructor(private readonly useCase: MaintenanceManagementUseCase) {}

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = await validateQuery(maintenanceListQuerySchema, req.query);
      const user = req.user!;
      const payload = await this.useCase.listTasks(user, q);
      res.json(payload);
    } catch (e) {
      next(e);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = await validateBody(createMaintenanceBodySchema, req.body);
      const user = req.user!;
      const task = await this.useCase.createTask(user, body);
      res.status(201).json(task);
    } catch (e) {
      next(e);
    }
  };

  patch = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (await replayIfIdempotent(req, res)) return;
      const body = await validateBody(patchMaintenanceBodySchema, req.body);
      const user = req.user!;
      const updated = await this.useCase.updateTask(user, req.params.id!, body);
      res.json(updated);
      await storeIdempotentResult(req, res.statusCode, updated);
    } catch (e) {
      next(e);
    }
  };

  addNote = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = await validateBody(maintenanceNoteBodySchema, req.body);
      const user = req.user!;
      const task = await this.useCase.addNote(user, req.params.id!, body.text);
      res.json(task);
    } catch (e) {
      next(e);
    }
  };
}
