import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authMiddleware, requireRole } from "../middleware/authMiddleware.js";
import * as compositionRoot from "../compositionRoot.js";

export function auditRoutes(): Router {
  const r = Router();
  r.use(authMiddleware);
  r.use(requireRole("ADMIN", "COMPLIANCE_VIEWER"));

  r.get("/", asyncHandler(compositionRoot.auditLogController.list));

  return r;
}
