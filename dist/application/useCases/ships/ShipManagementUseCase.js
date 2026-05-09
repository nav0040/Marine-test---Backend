import { AppError } from "../../../domain/AppError.js";
function isDuplicateKeyError(e) {
    return typeof e === "object" && e !== null && "code" in e && e.code === 11000;
}
export class ShipManagementUseCase {
    ships;
    constructor(ships) {
        this.ships = ships;
    }
    async listShips() {
        const ships = await this.ships.listShips();
        return { ships };
    }
    async listShipsPaginated(page, limit) {
        return await this.ships.listShipsPaginated(page, limit);
    }
    async createShip(body) {
        try {
            return await this.ships.createShip(body.name, body.code);
        }
        catch (e) {
            if (isDuplicateKeyError(e)) {
                throw new AppError(409, "A vessel with this code already exists.");
            }
            throw new AppError(500, "Could not create vessel.");
        }
    }
    async updateShip(id, body) {
        try {
            const ship = await this.ships.updateShip(id, body);
            if (!ship)
                throw new AppError(404, "Vessel not found.");
            return ship;
        }
        catch (e) {
            if (e instanceof AppError)
                throw e;
            if (isDuplicateKeyError(e)) {
                throw new AppError(409, "A vessel with this code already exists.");
            }
            throw new AppError(500, "Could not update vessel.");
        }
    }
    async deleteShip(id) {
        const result = await this.ships.deleteShip(id);
        if (result === "not_found")
            throw new AppError(404, "Vessel not found.");
        if (result === "in_use") {
            throw new AppError(409, "This vessel is still linked to maintenance tasks, drills, or crew accounts. Remove or reassign those first.");
        }
    }
}
