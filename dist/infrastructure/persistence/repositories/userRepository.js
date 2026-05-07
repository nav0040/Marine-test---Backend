import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/UserModel.js";
export async function findUserByEmail(email) {
    return UserModel.findOne({ email: email.toLowerCase() });
}
export async function findUserById(id) {
    return UserModel.findById(id).lean();
}
export async function createUser(input) {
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
function crewRoleScopeFilter(scope) {
    const filter = { role: "CREW" };
    if (scope.shipId) {
        filter.shipIds = new mongoose.Types.ObjectId(scope.shipId);
    }
    else if (scope.shipIds?.length) {
        filter.shipIds = {
            $in: scope.shipIds.map((id) => new mongoose.Types.ObjectId(id)),
        };
    }
    return filter;
}
export async function countCrewInScope(scope) {
    return UserModel.countDocuments(crewRoleScopeFilter(scope));
}
export async function countCrewCreatedInScope(scope) {
    return UserModel.countDocuments({
        ...crewRoleScopeFilter(scope),
        createdAt: { $gte: scope.periodFrom, $lte: scope.periodTo },
    });
}
