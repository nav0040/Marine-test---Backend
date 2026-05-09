import type { NextFunction, Request, Response } from "express";
import { validateBody, validateQuery } from "../../infrastructure/validation/validateRequest.js";
import {
  createCrewBodySchema,
  crewListQuerySchema,
} from "../../infrastructure/validation/schemas/userSchemas.js";
import type { UserManagementUseCase } from "../useCases/users/UserManagementUseCase.js";

export class UserManagementController {
  constructor(private readonly useCase: UserManagementUseCase) {}

  me = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = await this.useCase.getMe(req.user!.id);
      res.json(payload);
    } catch (e) {
      next(e);
    }
  };

  listCrew = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = await validateQuery(crewListQuerySchema, req.query);
      const result = await this.useCase.listCrew(q);
      if (result.mode === "paginated") {
        res.json({
          crew: result.crew,
          total: result.total,
          page: result.page,
          pageSize: result.pageSize,
          summary: result.summary,
        });
        return;
      }
      res.json({ crew: result.crew });
    } catch (e) {
      next(e);
    }
  };

  createCrew = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = await validateBody(createCrewBodySchema, req.body);
      const out = await this.useCase.createCrew(req.user!, body);
      res.status(201).json(out);
    } catch (e) {
      next(e);
    }
  };

  deactivateCrew = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.useCase.deactivateCrew(req.user!, req.params.id!);
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  };
}
