import type { ComplianceWindow, MaintenanceTaskProps, ScheduledDrillProps } from "../types.js";
export declare function isMaintenanceCompletedOnTime(task: MaintenanceTaskProps): boolean;
export declare function isMaintenanceOverdue(task: MaintenanceTaskProps, now?: Date): boolean;
export declare function isDrillMissed(drill: ScheduledDrillProps, now?: Date): boolean;
export declare function completedMaintenancePercent(tasks: MaintenanceTaskProps[], window: ComplianceWindow): number | null;
export declare function drillParticipationPercent(drills: ScheduledDrillProps[], window: ComplianceWindow): number | null;
export declare function weightedOverall(maintenancePct: number | null, drillPct: number | null, wM: number, wD: number): number | null;
