import type { NextFunction, Request, Response } from "express";
import { validateQuery } from "../../infrastructure/validation/validateRequest.js";
import {
  dashboardQuerySchema,
  dashboardWeeklyTrendQuerySchema,
} from "../../infrastructure/validation/schemas/dashboardSchemas.js";
import type { DashboardUseCase } from "../useCases/dashboard/DashboardUseCase.js";

export class DashboardController {
  constructor(private readonly useCase: DashboardUseCase) {}

  getDashboard = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = await validateQuery(dashboardQuerySchema, req.query);
      const user = req.user!;
      const dash = await this.useCase.getDashboard(user, q);
      res.json(dash);
    } catch (e) {
      next(e);
    }
  };

  maintenanceSummary = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = await validateQuery(dashboardQuerySchema, req.query);
      const user = req.user!;
      res.json(await this.useCase.getMaintenanceSummary(user, q));
    } catch (e) {
      next(e);
    }
  };

  drillSummary = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = await validateQuery(dashboardQuerySchema, req.query);
      const user = req.user!;
      res.json(await this.useCase.getDrillSummary(user, q));
    } catch (e) {
      next(e);
    }
  };

  complianceSummary = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = await validateQuery(dashboardQuerySchema, req.query);
      const user = req.user!;
      res.json(await this.useCase.getComplianceSummary(user, q));
    } catch (e) {
      next(e);
    }
  };

  crewSummary = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = await validateQuery(dashboardQuerySchema, req.query);
      const user = req.user!;
      res.json(await this.useCase.getCrewSummary(user, q));
    } catch (e) {
      next(e);
    }
  };

  weeklyTrend = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = await validateQuery(dashboardWeeklyTrendQuerySchema, req.query);
      const user = req.user!;
      const trend = await this.useCase.getWeeklyTrend(user, q);
      res.json(trend);
    } catch (e) {
      next(e);
    }
  };
}
