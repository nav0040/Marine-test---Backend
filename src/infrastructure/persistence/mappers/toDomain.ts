import type { Types } from "mongoose";
import type { MaintenanceTaskProps, ScheduledDrillProps, TaskNote } from "../../../domain/types.js";

export function mapMaintenanceTask(doc: {
  _id: Types.ObjectId;
  shipId: Types.ObjectId;
  title: string;
  description?: string;
  dueDate: Date;
  status: MaintenanceTaskProps["status"];
  assignedUserIds: Types.ObjectId[];
  notes: { text: string; authorId: Types.ObjectId; createdAt: Date }[];
  completedAt?: Date | null;
  createdAt: Date;
}): MaintenanceTaskProps {
  return {
    id: doc._id.toString(),
    shipId: doc.shipId.toString(),
    title: doc.title,
    description: doc.description ?? "",
    dueDate: doc.dueDate,
    status: doc.status,
    assignedUserIds: doc.assignedUserIds.map((id) => id.toString()),
    notes: doc.notes.map(
      (n): TaskNote => ({
        text: n.text,
        authorId: n.authorId.toString(),
        createdAt: n.createdAt,
      })
    ),
    completedAt: doc.completedAt ?? undefined,
    createdAt: doc.createdAt,
  };
}

export function mapScheduledDrill(doc: {
  _id: Types.ObjectId;
  shipId: Types.ObjectId;
  drillType: string;
  scheduledAt: Date;
  complianceWindowEndsAt: Date;
  status: ScheduledDrillProps["status"];
  attendance: { userId: Types.ObjectId; attended: boolean }[];
  expectedParticipants: number;
  completedAt?: Date | null;
  createdAt: Date;
}): ScheduledDrillProps {
  return {
    id: doc._id.toString(),
    shipId: doc.shipId.toString(),
    drillType: doc.drillType,
    scheduledAt: doc.scheduledAt,
    complianceWindowEndsAt: doc.complianceWindowEndsAt,
    status: doc.status,
    attendance: doc.attendance.map((a) => ({
      userId: a.userId.toString(),
      attended: a.attended,
    })),
    expectedParticipants: doc.expectedParticipants,
    completedAt: doc.completedAt ?? undefined,
    createdAt: doc.createdAt,
  };
}
