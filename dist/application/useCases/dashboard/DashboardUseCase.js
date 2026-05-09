import { buildDashboard, buildDashboardComplianceOnly, buildDashboardCrewSection, buildDashboardDrillsOnly, buildDashboardMaintenanceOnly, buildWeeklyComplianceTrend, } from "../../DashboardService.js";
import { AppError } from "../../../domain/AppError.js";
import { canAccessShip } from "../../../domain/shipAccess.js";
function toOptions(user, q) {
    const shipId = q.shipId;
    if (shipId && !canAccessShip(user, shipId)) {
        throw new AppError(403, "Forbidden", { error: "Forbidden" });
    }
    const to = q.to ? new Date(q.to) : new Date();
    const from = q.from ? new Date(q.from) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
    const shipIds = !shipId && user.role === "CREW" ? user.shipIds : undefined;
    return {
        shipId,
        shipIds,
        periodFrom: from,
        periodTo: to,
    };
}
export class DashboardUseCase {
    async getDashboard(user, q) {
        return buildDashboard(toOptions(user, q));
    }
    async getMaintenanceSummary(user, q) {
        return buildDashboardMaintenanceOnly(toOptions(user, q));
    }
    async getDrillSummary(user, q) {
        return buildDashboardDrillsOnly(toOptions(user, q));
    }
    async getComplianceSummary(user, q) {
        return buildDashboardComplianceOnly(toOptions(user, q));
    }
    async getCrewSummary(user, q) {
        return buildDashboardCrewSection(toOptions(user, q));
    }
    async getWeeklyTrend(user, q) {
        const opts = toOptions(user, q);
        const weeks = q.weeks ?? 8;
        return buildWeeklyComplianceTrend({
            ...opts,
            weeks,
            anchorTo: opts.periodTo,
        });
    }
}
