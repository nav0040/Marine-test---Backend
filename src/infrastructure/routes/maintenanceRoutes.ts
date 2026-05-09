import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  authMiddleware,
  forbidReadOnlyViewer,
  requireRole,
} from "../middleware/authMiddleware.js";
import * as compositionRoot from "../compositionRoot.js";

export function maintenanceRoutes(): Router {
  const r = Router();
  r.use(authMiddleware);

  r.get("/", asyncHandler(compositionRoot.maintenanceManagementController.list));
  r.post("/", requireRole("ADMIN"), asyncHandler(compositionRoot.maintenanceManagementController.create));
  r.patch(
    "/:id",
    forbidReadOnlyViewer,
    asyncHandler(compositionRoot.maintenanceManagementController.patch)
  );
  r.post(
    "/:id/notes",
    forbidReadOnlyViewer,
    asyncHandler(compositionRoot.maintenanceManagementController.addNote)
  );

  return r;
}
