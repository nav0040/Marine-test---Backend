import mongoose from "mongoose";
import { MaintenanceTaskModel } from "../../infrastructure/models/MaintenanceTaskModel.js";
import { ScheduledDrillModel } from "../../infrastructure/models/ScheduledDrillModel.js";
import { ShipModel } from "../../infrastructure/models/ShipModel.js";
import { UserModel } from "../../infrastructure/models/UserModel.js";
import type { ShipRepositoryPort } from "../repositoryTypes.js";

export async function listShips(): Promise<{ id: string; name: string; code: string }[]> {
  const ships = await ShipModel.find().sort({ name: 1 }).lean();
  return ships.map((s) => ({ id: s._id.toString(), name: s.name, code: s.code }));
}

export async function listShipsPaginated(
  page: number,
  limit: number
): Promise<{
  ships: { id: string; name: string; code: string }[];
  total: number;
  page: number;
  limit: number;
}> {
  const p = Math.max(1, Math.floor(Number(page)) || 1);
  const l = Math.min(50, Math.max(1, Math.floor(Number(limit)) || 12));
  const skip = (p - 1) * l;
  const [ships, total] = await Promise.all([
    ShipModel.find().sort({ name: 1 }).skip(skip).limit(l).lean(),
    ShipModel.countDocuments(),
  ]);
  return {
    ships: ships.map((s) => ({ id: s._id.toString(), name: s.name, code: s.code })),
    total,
    page: p,
    limit: l,
  };
}

export async function createShip(name: string, code: string): Promise<{ id: string; name: string; code: string }> {
  const n = name.trim();
  const c = code.trim().toUpperCase();
  const s = await ShipModel.create({ name: n, code: c });
  return { id: s._id.toString(), name: s.name, code: s.code };
}

export async function updateShip(
  id: string,
  patch: { name?: string; code?: string }
): Promise<{ id: string; name: string; code: string } | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const updates: Record<string, string> = {};
  if (patch.name !== undefined) updates.name = patch.name.trim();
  if (patch.code !== undefined) updates.code = patch.code.trim().toUpperCase();
  if (Object.keys(updates).length === 0) {
    const s = await ShipModel.findById(id).lean();
    return s ? { id: s._id.toString(), name: s.name, code: s.code } : null;
  }
  const s = await ShipModel.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  return s ? { id: s._id.toString(), name: s.name, code: s.code } : null;
}

export async function deleteShip(id: string): Promise<"ok" | "not_found" | "in_use"> {
  if (!mongoose.Types.ObjectId.isValid(id)) return "not_found";
  const oid = new mongoose.Types.ObjectId(id);
  const [tasks, drills, crewRefs] = await Promise.all([
    MaintenanceTaskModel.countDocuments({ shipId: oid }),
    ScheduledDrillModel.countDocuments({ shipId: oid }),
    UserModel.countDocuments({ shipIds: oid }),
  ]);
  if (tasks > 0 || drills > 0 || crewRefs > 0) return "in_use";
  const r = await ShipModel.deleteOne({ _id: oid });
  if (r.deletedCount === 0) return "not_found";
  return "ok";
}

export async function findUsersForAssignment(shipId?: string): Promise<
  {
    id: string;
    name: string;
    email: string;
    shipIds: string[];
    createdAt: string;
  }[]
> {
  const filter: Record<string, unknown> = {
    role: "CREW",
    $nor: [{ isActive: false }],
  };
  if (shipId) filter.shipIds = new mongoose.Types.ObjectId(shipId);
  const users = await UserModel.find(filter).sort({ name: 1 }).lean();
  return users.map((u) => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    shipIds: (u.shipIds ?? []).map((id) => id.toString()),
    createdAt: (u as { createdAt?: Date }).createdAt
      ? new Date((u as { createdAt: Date }).createdAt).toISOString()
      : new Date(0).toISOString(),
  }));
}

export async function assertShipIdsExist(shipIds: string[]): Promise<boolean> {
  if (shipIds.length === 0) return false;
  const ids = shipIds.map((id) => new mongoose.Types.ObjectId(id));
  const n = await ShipModel.countDocuments({ _id: { $in: ids } });
  return n === shipIds.length;
}

export const shipRepository: ShipRepositoryPort = {
  listShips,
  listShipsPaginated,
  createShip,
  updateShip,
  deleteShip,
  findUsersForAssignment,
  assertShipIdsExist,
};
