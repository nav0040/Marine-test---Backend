export type UserRole = "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
export type MaintenanceStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";
export type DrillStatus = "SCHEDULED" | "COMPLETED" | "MISSED" | "CANCELLED";
export interface TaskNote {
    text: string;
    authorId: string;
    createdAt: Date;
}
export interface MaintenanceTaskProps {
    id: string;
    shipId: string;
    title: string;
    description: string;
    dueDate: Date;
    status: MaintenanceStatus;
    assignedUserIds: string[];
    notes: TaskNote[];
    completedAt?: Date;
    createdAt: Date;
}
export interface AttendanceEntry {
    userId: string;
    attended: boolean;
}
export interface ScheduledDrillProps {
    id: string;
    shipId: string;
    drillType: string;
    scheduledAt: Date;
    complianceWindowEndsAt: Date;
    status: DrillStatus;
    attendance: AttendanceEntry[];
    expectedParticipants: number;
    completedAt?: Date;
    createdAt: Date;
}
export interface ComplianceWindow {
    from: Date;
    to: Date;
}
export interface ComplianceMetrics {
    completedMaintenancePercent: number | null;
    drillParticipationPercent: number | null;
    overallWeightedPercent: number | null;
    passesMaintenanceGate: boolean;
    passesDrillGate: boolean;
    isOverallHealthy: boolean;
    weights: {
        maintenance: number;
        drills: number;
    };
    period: {
        from: string;
        to: string;
    };
    gateHints?: {
        failsMaintenanceGate: boolean;
        failsDrillGate: boolean;
        summary: string | null;
    };
}
