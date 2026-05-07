import type { Types } from "mongoose";
import type { MaintenanceTaskProps, ScheduledDrillProps } from "../../../domain/types.js";
export declare function mapMaintenanceTask(doc: {
    _id: Types.ObjectId;
    shipId: Types.ObjectId;
    title: string;
    description?: string;
    dueDate: Date;
    status: MaintenanceTaskProps["status"];
    assignedUserIds: Types.ObjectId[];
    notes: {
        text: string;
        authorId: Types.ObjectId;
        createdAt: Date;
    }[];
    completedAt?: Date | null;
    createdAt: Date;
}): MaintenanceTaskProps;
export declare function mapScheduledDrill(doc: {
    _id: Types.ObjectId;
    shipId: Types.ObjectId;
    drillType: string;
    scheduledAt: Date;
    complianceWindowEndsAt: Date;
    status: ScheduledDrillProps["status"];
    attendance: {
        userId: Types.ObjectId;
        attended: boolean;
    }[];
    expectedParticipants: number;
    completedAt?: Date | null;
    createdAt: Date;
}): ScheduledDrillProps;
