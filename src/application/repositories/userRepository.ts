import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { UserModel } from "../../infrastructure/models/UserModel.js";
import type { UserRole } from "../../domain/types.js";
import type { UserRepositoryPort } from "../repositoryTypes.js";

export async function findUserByEmail(email: string) {
  return UserModel.findOne({ email: email.toLowerCase() });
}

export async function findUserById(id: string) {
  return UserModel.findById(id).lean();
}

export async function createUser(input: {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  shipIds?: string[];
}) {
  const passwordHash = await bcrypt.hash(input.password, 10);
  const shipIds = input.shipIds?.map((id) => new mongoose.Types.ObjectId(id));
  const u = await UserModel.create({
    email: input.email.toLowerCase(),
    passwordHash,
    name: input.name,
    role: input.role,
    shipIds: shipIds ?? [],
  });
  return u;
}

export type CrewScope = { shipId?: string; shipIds?: string[] };

/** Excludes soft-deleted (inactive) crew; legacy documents without isActive stay included. */
function activeCrewOnly(): Record<string, unknown> {
  return { $nor: [{ isActive: false }] };
}

function crewRoleScopeFilter(scope: CrewScope): Record<string, unknown> {
  const filter: Record<string, unknown> = { role: "CREW", ...activeCrewOnly() };
  if (scope.shipId) {
    filter.shipIds = new mongoose.Types.ObjectId(scope.shipId);
  } else if (scope.shipIds?.length) {
    filter.shipIds = {
      $in: scope.shipIds.map((id) => new mongoose.Types.ObjectId(id)),
    };
  }
  return filter;
}

export async function countCrewInScope(scope: CrewScope): Promise<number> {
  return UserModel.countDocuments(crewRoleScopeFilter(scope));
}

export async function countCrewCreatedInScope(
  scope: CrewScope & { periodFrom: Date; periodTo: Date }
): Promise<number> {
  return UserModel.countDocuments({
    ...crewRoleScopeFilter(scope),
    createdAt: { $gte: scope.periodFrom, $lte: scope.periodTo },
  });
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export type CrewDirectoryScope = "active" | "inactive" | "all";

function crewShipMatch(shipId?: string): Record<string, unknown> {
  if (!shipId) return {};
  return { shipIds: new mongoose.Types.ObjectId(shipId) };
}

function scopeStatusFilter(scope: CrewDirectoryScope): Record<string, unknown> {
  if (scope === "active") return activeCrewOnly();
  if (scope === "inactive") return { isActive: false };
  return {};
}

function crewRowStatus(u: { isActive?: boolean }): "ACTIVE" | "REMOVED" {
  return u.isActive === false ? "REMOVED" : "ACTIVE";
}

/** Fleet-wide active vs removed counts (optional ship filter). Ignores search text. */
export async function countCrewByStatus(shipId?: string): Promise<{ activeTotal: number; removedTotal: number }> {
  const ship = crewShipMatch(shipId);
  const [activeTotal, removedTotal] = await Promise.all([
    UserModel.countDocuments({ role: "CREW", ...ship, ...activeCrewOnly() }),
    UserModel.countDocuments({ role: "CREW", ...ship, isActive: false }),
  ]);
  return { activeTotal, removedTotal };
}

export async function listCrewPaginated(params: {
  shipId?: string;
  page: number;
  pageSize: number;
  search?: string;
  scope?: CrewDirectoryScope;
}): Promise<{
  crew: {
    id: string;
    name: string;
    email: string;
    shipIds: string[];
    createdAt: string;
    status: "ACTIVE" | "REMOVED";
  }[];
  total: number;
  summary: { activeTotal: number; removedTotal: number };
}> {
  const page = Math.max(1, params.page);
  const pageSize = Math.min(100, Math.max(1, params.pageSize));
  const scope: CrewDirectoryScope = params.scope ?? "active";
  const filter: Record<string, unknown> = {
    role: "CREW",
    ...crewShipMatch(params.shipId),
    ...scopeStatusFilter(scope),
  };
  const search = params.search?.trim();
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [summary, total, users] = await Promise.all([
    countCrewByStatus(params.shipId),
    UserModel.countDocuments(filter),
    UserModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
  ]);
  return {
    summary,
    total,
    crew: users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      shipIds: (u.shipIds ?? []).map((id: { toString: () => string }) => id.toString()),
      createdAt: (u as { createdAt?: Date }).createdAt
        ? new Date((u as { createdAt: Date }).createdAt).toISOString()
        : new Date(0).toISOString(),
      status: crewRowStatus(u as { isActive?: boolean }),
    })),
  };
}

export async function softDeactivateCrewById(
  id: string
): Promise<
  | { ok: true; email: string }
  | { ok: false; reason: "NOT_FOUND" | "NOT_CREW" | "ALREADY_INACTIVE" }
> {
  let oid: mongoose.Types.ObjectId;
  try {
    oid = new mongoose.Types.ObjectId(id);
  } catch {
    return { ok: false, reason: "NOT_FOUND" };
  }
  const u = await UserModel.findById(oid).lean();
  if (!u) return { ok: false, reason: "NOT_FOUND" };
  if (u.role !== "CREW") return { ok: false, reason: "NOT_CREW" };
  if (u.isActive === false) return { ok: false, reason: "ALREADY_INACTIVE" };
  const email = typeof u.email === "string" ? u.email : id;
  await UserModel.updateOne({ _id: oid }, { $set: { isActive: false } });
  return { ok: true, email };
}

export const userRepository: UserRepositoryPort = {
  findUserByEmail,
  findUserById,
  createUser,
  listCrewPaginated,
  softDeactivateCrewById,
};
