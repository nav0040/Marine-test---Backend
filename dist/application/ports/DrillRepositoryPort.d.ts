import type { ScheduledDrillProps } from "../../domain/types.js";
import type { DrillFilters } from "./filters.js";
import type { Paginated } from "./common.js";
export interface DrillRepositoryPort {
    reconcileMissedDrills(now?: Date): Promise<number>;
    queryScheduledDrills(filters: DrillFilters, pagination?: {
        page: number;
        limit: number;
    }): Promise<Paginated<ScheduledDrillProps>>;
    findDrillById(id: string): Promise<ScheduledDrillProps | null>;
    createScheduledDrill(data: {
        shipId: string;
        drillType: string;
        scheduledAt: Date;
        complianceWindowEndsAt: Date;
        expectedParticipants: number;
        createdById: string;
    }): Promise<ScheduledDrillProps>;
    setDrillAttendance(id: string, rows: {
        userId: string;
        attended: boolean;
    }[]): Promise<ScheduledDrillProps | null>;
    completeScheduledDrill(id: string): Promise<ScheduledDrillProps | null>;
    cancelScheduledDrill(id: string): Promise<ScheduledDrillProps | null>;
}
