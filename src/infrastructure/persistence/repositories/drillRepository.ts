import type { FilterQuery } from "mongoose";
import mongoose from "mongoose";
import type { DrillFilters } from "../../../application/ports/filters.js";
import type { DrillRepositoryPort } from "../../../application/ports/DrillRepositoryPort.js";
import type { ScheduledDrillProps } from "../../../domain/types.js";
import { ScheduledDrillModel } from "../models/ScheduledDrillModel.js";
import { mapScheduledDrill } from "../mappers/toDomain.js";

export type { DrillFilters };

function buildQuery(filters: DrillFilters): FilterQuery<typeof ScheduledDrillModel> {
  const q: FilterQuery<typeof ScheduledDrillModel> = {};
  if (filters.shipIds?.length) {
    q.shipId = { $in: filters.shipIds };
  } else if (filters.shipId) {
    q.shipId = filters.shipId;
  }
  if (filters.scheduledFrom || filters.scheduledTo) {
    q.scheduledAt = {};
    if (filters.scheduledFrom) q.scheduledAt.$gte = filters.scheduledFrom;
    if (filters.scheduledTo) q.scheduledAt.$lte = filters.scheduledTo;
  }
  if (filters.excludeCancelled) {
    q.status = { $ne: "CANCELLED" };
  }
  return q;
}

export async function reconcileMissedDrills(now: Date = new Date()): Promise<number> {
  const res = await ScheduledDrillModel.updateMany(
    {
      status: "SCHEDULED",
      complianceWindowEndsAt: { $lt: now },
    },
    { $set: { status: "MISSED" } }
  );
  return res.modifiedCount ?? 0;
}

export async function queryScheduledDrills(
  filters: DrillFilters,
  pagination?: { page: number; limit: number }
): Promise<{
  items: ScheduledDrillProps[];
  total: number;
  page?: number;
  pageSize?: number;
}> {
  const q = buildQuery(filters);
  const total = await ScheduledDrillModel.countDocuments(q);
  const docs = pagination
    ? await ScheduledDrillModel.find(q)
        .sort({ scheduledAt: 1 })
        .skip((pagination.page - 1) * pagination.limit)
        .limit(pagination.limit)
        .lean()
    : await ScheduledDrillModel.find(q).sort({ scheduledAt: 1 }).lean();
  const items = docs.map((d) =>
    mapScheduledDrill({
      ...d,
      _id: d._id,
      shipId: d.shipId,
      attendance: d.attendance ?? [],
    })
  );
  return pagination
    ? { items, total, page: pagination.page, pageSize: pagination.limit }
    : { items, total };
}

export async function findDrillById(id: string): Promise<ScheduledDrillProps | null> {
  const d = await ScheduledDrillModel.findById(id).lean();
  if (!d) return null;
  return mapScheduledDrill({
    ...d,
    _id: d._id,
    shipId: d.shipId,
    attendance: d.attendance ?? [],
  });
}

export async function createScheduledDrill(data: {
  shipId: string;
  drillType: string;
  scheduledAt: Date;
  complianceWindowEndsAt: Date;
  expectedParticipants: number;
  createdById: string;
}): Promise<ScheduledDrillProps> {
  const doc = await ScheduledDrillModel.create({
    shipId: new mongoose.Types.ObjectId(data.shipId),
    drillType: data.drillType,
    scheduledAt: data.scheduledAt,
    complianceWindowEndsAt: data.complianceWindowEndsAt,
    expectedParticipants: data.expectedParticipants,
    createdById: new mongoose.Types.ObjectId(data.createdById),
  });
  const r = await findDrillById(doc._id.toString());
  if (!r) throw new Error("Failed to load created drill");
  return r;
}

export async function setDrillAttendance(
  id: string,
  rows: { userId: string; attended: boolean }[]
): Promise<ScheduledDrillProps | null> {
  await ScheduledDrillModel.findByIdAndUpdate(id, {
    $set: {
      attendance: rows.map((a) => ({
        userId: new mongoose.Types.ObjectId(a.userId),
        attended: a.attended,
      })),
    },
  });
  return findDrillById(id);
}

export async function completeScheduledDrill(id: string): Promise<ScheduledDrillProps | null> {
  await ScheduledDrillModel.findByIdAndUpdate(id, {
    $set: {
      status: "COMPLETED",
      completedAt: new Date(),
    },
  });
  return findDrillById(id);
}

export async function cancelScheduledDrill(id: string): Promise<ScheduledDrillProps | null> {
  await ScheduledDrillModel.findByIdAndUpdate(id, {
    $set: {
      status: "CANCELLED",
      completedAt: null,
    },
  });
  return findDrillById(id);
}

export const drillRepository: DrillRepositoryPort = {
  reconcileMissedDrills,
  queryScheduledDrills,
  findDrillById,
  createScheduledDrill,
  setDrillAttendance,
  completeScheduledDrill,
  cancelScheduledDrill,
};
