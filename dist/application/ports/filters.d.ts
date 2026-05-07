import type { MaintenanceTaskProps } from "../../domain/types.js";
export interface MaintenanceFilters {
    shipId?: string;
    shipIds?: string[];
    status?: MaintenanceTaskProps["status"];
    dueFrom?: Date;
    dueTo?: Date;
    /** When set, only tasks where this user is assignee (Mongo array contains). */
    assignedUserId?: string;
}
export interface DrillFilters {
    shipId?: string;
    shipIds?: string[];
    scheduledFrom?: Date;
    scheduledTo?: Date;
    /** Exclude cancelled drills from listings when true */
    excludeCancelled?: boolean;
}
