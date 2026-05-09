import type { DashboardOptions } from "../../DashboardService.js";
import {
  buildDashboard,
  buildDashboardComplianceOnly,
  buildDashboardCrewSection,
  buildDashboardDrillsOnly,
  buildDashboardMaintenanceOnly,
  buildWeeklyComplianceTrend,
} from "../../DashboardService.js";
import { AppError } from "../../../domain/AppError.js";
import type { FleetPrincipal } from "../../../domain/shipAccess.js";
import { canAccessShip } from "../../../domain/shipAccess.js";

export type DashboardQuery = {
  shipId?: string;
  from?: string;
  to?: string;
};

function toOptions(user: FleetPrincipal, q: DashboardQuery): DashboardOptions {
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
  async getDashboard(user: FleetPrincipal, q: DashboardQuery) {
    return buildDashboard(toOptions(user, q));
  }

  async getMaintenanceSummary(user: FleetPrincipal, q: DashboardQuery) {
    return buildDashboardMaintenanceOnly(toOptions(user, q));
  }

  async getDrillSummary(user: FleetPrincipal, q: DashboardQuery) {
    return buildDashboardDrillsOnly(toOptions(user, q));
  }

  async getComplianceSummary(user: FleetPrincipal, q: DashboardQuery) {
    return buildDashboardComplianceOnly(toOptions(user, q));
  }

  async getCrewSummary(user: FleetPrincipal, q: DashboardQuery) {
    return buildDashboardCrewSection(toOptions(user, q));
  }

  async getWeeklyTrend(user: FleetPrincipal, q: DashboardQuery & { weeks?: number }) {
    const opts = toOptions(user, q);
    const weeks = q.weeks ?? 8;
    return buildWeeklyComplianceTrend({
      ...opts,
      weeks,
      anchorTo: opts.periodTo,
    });
  }
}
