import type { FilterQuery } from "mongoose";
import mongoose from "mongoose";
import type { MaintenanceFilters } from "../../../application/ports/filters.js";
import type { MaintenanceRepositoryPort } from "../../../application/ports/MaintenanceRepositoryPort.js";
import type { MaintenanceTaskProps } from "../../../domain/types.js";
import { MaintenanceTaskModel } from "../models/MaintenanceTaskModel.js";
import { mapMaintenanceTask } from "../mappers/toDomain.js";

export type { MaintenanceFilters };

function buildQuery(filters: MaintenanceFilters): FilterQuery<typeof MaintenanceTaskModel> {
  const q: FilterQuery<typeof MaintenanceTaskModel> = {};
  if (filters.shipIds?.length) {
    q.shipId = { $in: filters.shipIds };
  } else if (filters.shipId) {
    q.shipId = filters.shipId;
  }
  if (filters.status) q.status = filters.status;
  if (filters.dueFrom || filters.dueTo) {
    q.dueDate = {};
    if (filters.dueFrom) q.dueDate.$gte = filters.dueFrom;
    if (filters.dueTo) q.dueDate.$lte = filters.dueTo;
  }
  if (filters.assignedUserId) {
    q.assignedUserIds = new mongoose.Types.ObjectId(filters.assignedUserId);
  }
  return q;
}

export async function queryMaintenanceTasks(
  filters: MaintenanceFilters,
  pagination?: { page: number; limit: number }
): Promise<{
  items: MaintenanceTaskProps[];
  total: number;
  page?: number;
  pageSize?: number;
}> {
  const q = buildQuery(filters);
  const total = await MaintenanceTaskModel.countDocuments(q);
  const docs = pagination
    ? await MaintenanceTaskModel.find(q)
        .sort({ dueDate: 1 })
        .skip((pagination.page - 1) * pagination.limit)
        .limit(pagination.limit)
        .lean()
    : await MaintenanceTaskModel.find(q).sort({ dueDate: 1 }).lean();
  const items = docs.map((d) =>
    mapMaintenanceTask({
      ...d,
      _id: d._id,
      shipId: d.shipId,
      assignedUserIds: d.assignedUserIds ?? [],
      notes: d.notes ?? [],
    })
  );
  return pagination
    ? { items, total, page: pagination.page, pageSize: pagination.limit }
    : { items, total };
}

export async function findMaintenanceTaskById(id: string): Promise<MaintenanceTaskProps | null> {
  const d = await MaintenanceTaskModel.findById(id).lean();
  if (!d) return null;
  return mapMaintenanceTask({
    ...d,
    _id: d._id,
    shipId: d.shipId,
    assignedUserIds: d.assignedUserIds ?? [],
    notes: d.notes ?? [],
  });
}

export async function createMaintenanceTask(data: {
  shipId: string;
  title: string;
  description: string;
  dueDate: Date;
  createdById: string;
  assignedUserIds?: string[];
}): Promise<MaintenanceTaskProps> {
  const doc = await MaintenanceTaskModel.create({
    shipId: new mongoose.Types.ObjectId(data.shipId),
    title: data.title,
    description: data.description,
    dueDate: data.dueDate,
    createdById: new mongoose.Types.ObjectId(data.createdById),
    assignedUserIds: (data.assignedUserIds ?? []).map((id) => new mongoose.Types.ObjectId(id)),
  });
  const found = await findMaintenanceTaskById(doc._id.toString());
  if (!found) throw new Error("Failed to load created task");
  return found;
}

export async function updateMaintenanceTask(
  id: string,
  patch: {
    title?: string;
    description?: string;
    dueDate?: Date;
    status?: MaintenanceTaskProps["status"];
    assignedUserIds?: string[];
  },
  completedAtPolicy: "auto" | "preserve" = "auto"
): Promise<MaintenanceTaskProps | null> {
  const update: Record<string, unknown> = {};
  if (patch.title !== undefined) update.title = patch.title;
  if (patch.description !== undefined) update.description = patch.description;
  if (patch.dueDate !== undefined) update.dueDate = patch.dueDate;
  if (patch.status !== undefined) {
    update.status = patch.status;
    if (patch.status === "COMPLETED" && completedAtPolicy === "auto") {
      update.completedAt = new Date();
    }
    if (patch.status !== "COMPLETED") {
      update.completedAt = null;
    }
  }
  if (patch.assignedUserIds !== undefined) {
    update.assignedUserIds = patch.assignedUserIds.map((x) => new mongoose.Types.ObjectId(x));
  }
  await MaintenanceTaskModel.findByIdAndUpdate(id, { $set: update });
  return findMaintenanceTaskById(id);
}

export async function pushMaintenanceNote(taskId: string, text: string, authorId: string): Promise<MaintenanceTaskProps | null> {
  await MaintenanceTaskModel.findByIdAndUpdate(taskId, {
    $push: {
      notes: {
        text,
        authorId: new mongoose.Types.ObjectId(authorId),
        createdAt: new Date(),
      },
    },
  });
  return findMaintenanceTaskById(taskId);
}

export const maintenanceRepository: MaintenanceRepositoryPort = {
  queryMaintenanceTasks,
  findMaintenanceTaskById,
  createMaintenanceTask,
  updateMaintenanceTask,
  pushMaintenanceNote,
};
