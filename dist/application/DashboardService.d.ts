import type { ComplianceMetrics, ComplianceWindow, MaintenanceTaskProps, ScheduledDrillProps } from "../domain/types.js";
export interface DashboardOptions {
    shipId?: string;
    shipIds?: string[];
    periodFrom: Date;
    periodTo: Date;
}
export declare function queryDashboardTasks(opts: DashboardOptions): Promise<MaintenanceTaskProps[]>;
export declare function queryDashboardDrills(opts: DashboardOptions): Promise<ScheduledDrillProps[]>;
export declare function reconcileDashboardDrills(): Promise<void>;
export declare function serializeTask(t: MaintenanceTaskProps): {
    id: string;
    shipId: string;
    title: string;
    description: string;
    dueDate: string;
    status: import("../domain/types.js").MaintenanceStatus;
    assignedUserIds: string[];
    completedAt: string | null;
    notesCount: number;
};
export declare function serializeDrill(d: ScheduledDrillProps): {
    id: string;
    shipId: string;
    drillType: string;
    scheduledAt: string;
    complianceWindowEndsAt: string;
    status: import("../domain/types.js").DrillStatus;
    expectedParticipants: number;
    attendanceCount: number;
    completedAt: string | null;
};
export declare function computeComplianceMetrics(allTasks: MaintenanceTaskProps[], allDrills: ScheduledDrillProps[], opts: DashboardOptions): ComplianceMetrics;
export declare function computeMaintenanceSection(allTasks: MaintenanceTaskProps[], period: ComplianceWindow, now: Date): {
    openCount: number;
    overdueCount: number;
    completedInPeriodCount: number;
    overdueTasks: {
        id: string;
        shipId: string;
        title: string;
        description: string;
        dueDate: string;
        status: import("../domain/types.js").MaintenanceStatus;
        assignedUserIds: string[];
        completedAt: string | null;
        notesCount: number;
    }[];
    overdueByShip: Record<string, number>;
};
export declare function computeDrillsSection(allDrills: ScheduledDrillProps[], now: Date): {
    upcoming: {
        id: string;
        shipId: string;
        drillType: string;
        scheduledAt: string;
        complianceWindowEndsAt: string;
        status: import("../domain/types.js").DrillStatus;
        expectedParticipants: number;
        attendanceCount: number;
        completedAt: string | null;
    }[];
    missed: {
        id: string;
        shipId: string;
        drillType: string;
        scheduledAt: string;
        complianceWindowEndsAt: string;
        status: import("../domain/types.js").DrillStatus;
        expectedParticipants: number;
        attendanceCount: number;
        completedAt: string | null;
    }[];
};
export declare function buildDashboardMaintenanceOnly(opts: DashboardOptions): Promise<{
    openCount: number;
    overdueCount: number;
    completedInPeriodCount: number;
    overdueTasks: {
        id: string;
        shipId: string;
        title: string;
        description: string;
        dueDate: string;
        status: import("../domain/types.js").MaintenanceStatus;
        assignedUserIds: string[];
        completedAt: string | null;
        notesCount: number;
    }[];
    overdueByShip: Record<string, number>;
}>;
export declare function buildDashboardDrillsOnly(opts: DashboardOptions): Promise<{
    upcoming: {
        id: string;
        shipId: string;
        drillType: string;
        scheduledAt: string;
        complianceWindowEndsAt: string;
        status: import("../domain/types.js").DrillStatus;
        expectedParticipants: number;
        attendanceCount: number;
        completedAt: string | null;
    }[];
    missed: {
        id: string;
        shipId: string;
        drillType: string;
        scheduledAt: string;
        complianceWindowEndsAt: string;
        status: import("../domain/types.js").DrillStatus;
        expectedParticipants: number;
        attendanceCount: number;
        completedAt: string | null;
    }[];
}>;
export declare function buildDashboardComplianceOnly(opts: DashboardOptions): Promise<ComplianceMetrics>;
export declare function buildDashboardCrewSection(opts: DashboardOptions): Promise<{
    totalCrew: number;
    crewOnboardedInPeriod: number;
    period: {
        from: string;
        to: string;
    };
}>;
export declare function buildWeeklyComplianceTrend(opts: DashboardOptions & {
    weeks: number;
    anchorTo?: Date;
}): Promise<{
    points: {
        periodFrom: string;
        periodTo: string;
        completedMaintenancePercent: number | null;
        drillParticipationPercent: number | null;
        overallWeightedPercent: number | null;
    }[];
}>;
export declare function buildDashboard(opts: DashboardOptions): Promise<{
    maintenance: {
        openCount: number;
        overdueCount: number;
        completedInPeriodCount: number;
        overdueTasks: {
            id: string;
            shipId: string;
            title: string;
            description: string;
            dueDate: string;
            status: import("../domain/types.js").MaintenanceStatus;
            assignedUserIds: string[];
            completedAt: string | null;
            notesCount: number;
        }[];
        overdueByShip: Record<string, number>;
    };
    drills: {
        upcoming: {
            id: string;
            shipId: string;
            drillType: string;
            scheduledAt: string;
            complianceWindowEndsAt: string;
            status: import("../domain/types.js").DrillStatus;
            expectedParticipants: number;
            attendanceCount: number;
            completedAt: string | null;
        }[];
        missed: {
            id: string;
            shipId: string;
            drillType: string;
            scheduledAt: string;
            complianceWindowEndsAt: string;
            status: import("../domain/types.js").DrillStatus;
            expectedParticipants: number;
            attendanceCount: number;
            completedAt: string | null;
        }[];
    };
    compliance: ComplianceMetrics;
}>;
