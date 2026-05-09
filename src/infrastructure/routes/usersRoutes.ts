import { Router } from "express";
import rateLimit from "express-rate-limit";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  authMiddleware,
  forbidReadOnlyViewer,
  requireRole,
} from "../middleware/authMiddleware.js";
import * as compositionRoot from "../compositionRoot.js";

export function usersRoutes(): Router {
  const r = Router();
  r.use(authMiddleware);

  const crewCreateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
  });

  r.get("/me", asyncHandler(compositionRoot.userManagementController.me));
  r.get("/crew", requireRole("ADMIN"), asyncHandler(compositionRoot.userManagementController.listCrew));
  r.delete(
    "/crew/:id",
    requireRole("ADMIN"),
    forbidReadOnlyViewer,
    asyncHandler(compositionRoot.userManagementController.deactivateCrew)
  );
  r.post(
    "/crew",
    requireRole("ADMIN"),
    forbidReadOnlyViewer,
    crewCreateLimiter,
    asyncHandler(compositionRoot.userManagementController.createCrew)
  );

  return r;
}
