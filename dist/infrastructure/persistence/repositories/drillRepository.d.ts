import type { DrillFilters } from "../../../application/ports/filters.js";
import type { DrillRepositoryPort } from "../../../application/ports/DrillRepositoryPort.js";
import type { ScheduledDrillProps } from "../../../domain/types.js";
export type { DrillFilters };
export declare function reconcileMissedDrills(now?: Date): Promise<number>;
export declare function queryScheduledDrills(filters: DrillFilters, pagination?: {
    page: number;
    limit: number;
}): Promise<{
    items: ScheduledDrillProps[];
    total: number;
    page?: number;
    pageSize?: number;
}>;
export declare function findDrillById(id: string): Promise<ScheduledDrillProps | null>;
export declare function createScheduledDrill(data: {
    shipId: string;
    drillType: string;
    scheduledAt: Date;
    complianceWindowEndsAt: Date;
    expectedParticipants: number;
    createdById: string;
}): Promise<ScheduledDrillProps>;
export declare function setDrillAttendance(id: string, rows: {
    userId: string;
    attended: boolean;
}[]): Promise<ScheduledDrillProps | null>;
export declare function completeScheduledDrill(id: string): Promise<ScheduledDrillProps | null>;
export declare function cancelScheduledDrill(id: string): Promise<ScheduledDrillProps | null>;
export declare const drillRepository: DrillRepositoryPort;
