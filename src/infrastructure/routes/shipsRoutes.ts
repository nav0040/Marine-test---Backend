import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  authMiddleware,
  requireRole,
} from "../middleware/authMiddleware.js";
import * as compositionRoot from "../compositionRoot.js";

export function shipsRoutes(): Router {
  const r = Router();
  r.use(authMiddleware);

  r.get("/", asyncHandler(compositionRoot.shipManagementController.list));
  r.post("/", requireRole("ADMIN"), asyncHandler(compositionRoot.shipManagementController.create));
  r.patch("/:id", requireRole("ADMIN"), asyncHandler(compositionRoot.shipManagementController.patch));
  r.delete("/:id", requireRole("ADMIN"), asyncHandler(compositionRoot.shipManagementController.delete));

  return r;
}
