import mongoose from "mongoose";
import { ShipModel } from "../models/ShipModel.js";
import { UserModel } from "../models/UserModel.js";
export async function listShips() {
    const ships = await ShipModel.find().sort({ name: 1 }).lean();
    return ships.map((s) => ({ id: s._id.toString(), name: s.name, code: s.code }));
}
export async function createShip(name, code) {
    const s = await ShipModel.create({ name, code });
    return { id: s._id.toString(), name: s.name, code: s.code };
}
export async function findUsersForAssignment(shipId) {
    const filter = {
        role: "CREW",
        $nor: [{ isActive: false }],
    };
    if (shipId)
        filter.shipIds = new mongoose.Types.ObjectId(shipId);
    const users = await UserModel.find(filter).sort({ name: 1 }).lean();
    return users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        shipIds: (u.shipIds ?? []).map((id) => id.toString()),
        createdAt: u.createdAt
            ? new Date(u.createdAt).toISOString()
            : new Date(0).toISOString(),
    }));
}
export async function assertShipIdsExist(shipIds) {
    if (shipIds.length === 0)
        return false;
    const ids = shipIds.map((id) => new mongoose.Types.ObjectId(id));
    const n = await ShipModel.countDocuments({ _id: { $in: ids } });
    return n === shipIds.length;
}
