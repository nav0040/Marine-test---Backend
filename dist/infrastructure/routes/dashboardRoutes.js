import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import * as compositionRoot from "../compositionRoot.js";
export function dashboardRoutes() {
    const r = Router();
    r.use(authMiddleware);
    r.get("/", asyncHandler(compositionRoot.dashboardController.getDashboard));
    r.get("/maintenance-summary", asyncHandler(compositionRoot.dashboardController.maintenanceSummary));
    r.get("/drill-summary", asyncHandler(compositionRoot.dashboardController.drillSummary));
    r.get("/compliance-summary", asyncHandler(compositionRoot.dashboardController.complianceSummary));
    r.get("/crew-summary", asyncHandler(compositionRoot.dashboardController.crewSummary));
    r.get("/weekly-trend", asyncHandler(compositionRoot.dashboardController.weeklyTrend));
    return r;
}
