import { isMaintenanceOverdue } from "../domain/compliance/ComplianceCalculator.js";
import type { UserRole } from "../domain/types.js";
import { drillRepository } from "../infrastructure/persistence/repositories/drillRepository.js";
import { maintenanceRepository } from "../infrastructure/persistence/repositories/maintenanceRepository.js";

export type InAppNotificationDto = {
  id: string;
  kind: "MAINTENANCE_OVERDUE" | "DRILL_UPCOMING";
  severity: "warning" | "info";
  title: string;
  detail: string;
  createdAt: string;
};

/** Deduped overdue tasks + drills starting within alert horizon (server-generated “notifications”). */
export async function buildInAppNotifications(input: {
  role: UserRole;
  shipIds: string[];
  userId: string;
}): Promise<{ items: InAppNotificationDto[] }> {
  await drillRepository.reconcileMissedDrills();

  const now = new Date();
  const horizonMs = 48 * 60 * 60 * 1000;
  const horizonEnd = new Date(now.getTime() + horizonMs);

  let taskFilters: Parameters<typeof maintenanceRepository.queryMaintenanceTasks>[0] = {};
  let drillFilters: Parameters<typeof drillRepository.queryScheduledDrills>[0] = {};

  if (input.role === "CREW") {
    taskFilters = { shipIds: input.shipIds, assignedUserId: input.userId };
    drillFilters = { shipIds: input.shipIds };
  }

  const [taskResult, drillResult] = await Promise.all([
    maintenanceRepository.queryMaintenanceTasks(taskFilters),
    drillRepository.queryScheduledDrills(drillFilters),
  ]);

  const items: InAppNotificationDto[] = [];

  for (const t of taskResult.items) {
    if (isMaintenanceOverdue(t, now)) {
      items.push({
        id: `maint-overdue-${t.id}`,
        kind: "MAINTENANCE_OVERDUE",
        severity: "warning",
        title: `Overdue maintenance: ${t.title}`,
        detail: `Was due ${t.dueDate.toISOString()}`,
        createdAt: now.toISOString(),
      });
    }
  }

  for (const d of drillResult.items) {
    if (
      d.status === "SCHEDULED" &&
      d.scheduledAt >= now &&
      d.scheduledAt <= horizonEnd
    ) {
      items.push({
        id: `drill-soon-${d.id}`,
        kind: "DRILL_UPCOMING",
        severity: "info",
        title: `Upcoming drill: ${d.drillType}`,
        detail: `Scheduled ${d.scheduledAt.toISOString()}`,
        createdAt: now.toISOString(),
      });
    }
  }

  items.sort((a, b) => a.detail.localeCompare(b.detail));
  return { items };
}
