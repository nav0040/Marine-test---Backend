import type { MaintenanceTaskProps } from "../../domain/types.js";
import type { MaintenanceFilters } from "./filters.js";
import type { Paginated } from "./common.js";
export interface MaintenanceRepositoryPort {
    queryMaintenanceTasks(filters: MaintenanceFilters, pagination?: {
        page: number;
        limit: number;
    }): Promise<Paginated<MaintenanceTaskProps>>;
    findMaintenanceTaskById(id: string): Promise<MaintenanceTaskProps | null>;
    createMaintenanceTask(data: {
        shipId: string;
        title: string;
        description: string;
        dueDate: Date;
        createdById: string;
        assignedUserIds?: string[];
    }): Promise<MaintenanceTaskProps>;
    updateMaintenanceTask(id: string, patch: {
        title?: string;
        description?: string;
        dueDate?: Date;
        status?: MaintenanceTaskProps["status"];
        assignedUserIds?: string[];
    }, completedAtPolicy?: "auto" | "preserve"): Promise<MaintenanceTaskProps | null>;
    pushMaintenanceNote(taskId: string, text: string, authorId: string): Promise<MaintenanceTaskProps | null>;
}
