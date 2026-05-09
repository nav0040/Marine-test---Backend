import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  authMiddleware,
  forbidReadOnlyViewer,
  requireRole,
} from "../middleware/authMiddleware.js";
import * as compositionRoot from "../compositionRoot.js";

export function drillsRoutes(): Router {
  const r = Router();
  r.use(authMiddleware);

  r.get("/", asyncHandler(compositionRoot.drillManagementController.list));
  r.post("/", requireRole("ADMIN"), asyncHandler(compositionRoot.drillManagementController.schedule));
  r.patch(
    "/:id/attendance",
    forbidReadOnlyViewer,
    asyncHandler(compositionRoot.drillManagementController.patchAttendance)
  );
  r.post(
    "/:id/complete",
    forbidReadOnlyViewer,
    asyncHandler(compositionRoot.drillManagementController.complete)
  );
  r.post("/:id/cancel", requireRole("ADMIN"), asyncHandler(compositionRoot.drillManagementController.cancel));

  return r;
}
