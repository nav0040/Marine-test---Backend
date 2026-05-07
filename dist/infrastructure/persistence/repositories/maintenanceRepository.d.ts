import type { MaintenanceFilters } from "../../../application/ports/filters.js";
import type { MaintenanceRepositoryPort } from "../../../application/ports/MaintenanceRepositoryPort.js";
import type { MaintenanceTaskProps } from "../../../domain/types.js";
export type { MaintenanceFilters };
export declare function queryMaintenanceTasks(filters: MaintenanceFilters, pagination?: {
    page: number;
    limit: number;
}): Promise<{
    items: MaintenanceTaskProps[];
    total: number;
    page?: number;
    pageSize?: number;
}>;
export declare function findMaintenanceTaskById(id: string): Promise<MaintenanceTaskProps | null>;
export declare function createMaintenanceTask(data: {
    shipId: string;
    title: string;
    description: string;
    dueDate: Date;
    createdById: string;
    assignedUserIds?: string[];
}): Promise<MaintenanceTaskProps>;
export declare function updateMaintenanceTask(id: string, patch: {
    title?: string;
    description?: string;
    dueDate?: Date;
    status?: MaintenanceTaskProps["status"];
    assignedUserIds?: string[];
}, completedAtPolicy?: "auto" | "preserve"): Promise<MaintenanceTaskProps | null>;
export declare function pushMaintenanceNote(taskId: string, text: string, authorId: string): Promise<MaintenanceTaskProps | null>;
export declare const maintenanceRepository: MaintenanceRepositoryPort;
