import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { AppError } from "../../domain/AppError.js";
import { validateBody, validateQuery } from "../../infrastructure/validation/validateRequest.js";
import {
  createShipBodySchema,
  shipListQuerySchema,
  updateShipBodySchema,
} from "../../infrastructure/validation/schemas/shipSchemas.js";
import type { ShipManagementUseCase } from "../useCases/ships/ShipManagementUseCase.js";

export class ShipManagementController {
  constructor(private readonly useCase: ShipManagementUseCase) {}

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const paging =
        req.query.page !== undefined ||
        req.query.limit !== undefined ||
        req.query.paginated === "true";
      if (paging) {
        const q = await validateQuery(shipListQuerySchema, req.query);
        const out = await this.useCase.listShipsPaginated(q.page, q.limit);
        res.json(out);
      } else {
        const out = await this.useCase.listShips();
        res.json(out);
      }
    } catch (e) {
      next(e);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = await validateBody(createShipBodySchema, req.body);
      const ship = await this.useCase.createShip(body);
      res.status(201).json(ship);
    } catch (e) {
      next(e);
    }
  };

  patch = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(400, "Invalid vessel id.");
      }
      const body = await validateBody(updateShipBodySchema, req.body);
      const ship = await this.useCase.updateShip(id, body);
      res.json(ship);
    } catch (e) {
      next(e);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(400, "Invalid vessel id.");
      }
      await this.useCase.deleteShip(id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  };
}
