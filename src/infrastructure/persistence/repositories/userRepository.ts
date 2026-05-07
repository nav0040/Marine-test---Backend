import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/UserModel.js";
import type { UserRole } from "../../../domain/types.js";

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

function crewRoleScopeFilter(scope: CrewScope): Record<string, unknown> {
  const filter: Record<string, unknown> = { role: "CREW" };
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
