import { AppError } from "../../../domain/AppError.js";
import type { ShipRepositoryPort } from "../../repositoryTypes.js";

function isDuplicateKeyError(e: unknown): boolean {
  return typeof e === "object" && e !== null && "code" in e && (e as { code: unknown }).code === 11000;
}

export class ShipManagementUseCase {
  constructor(private readonly ships: ShipRepositoryPort) {}

  async listShips() {
    const ships = await this.ships.listShips();
    return { ships };
  }

  async listShipsPaginated(page: number, limit: number) {
    return await this.ships.listShipsPaginated(page, limit);
  }

  async createShip(body: { name: string; code: string }) {
    try {
      return await this.ships.createShip(body.name, body.code);
    } catch (e: unknown) {
      if (isDuplicateKeyError(e)) {
        throw new AppError(409, "A vessel with this code already exists.");
      }
      throw new AppError(500, "Could not create vessel.");
    }
  }

  async updateShip(id: string, body: { name?: string; code?: string }) {
    try {
      const ship = await this.ships.updateShip(id, body);
      if (!ship) throw new AppError(404, "Vessel not found.");
      return ship;
    } catch (e: unknown) {
      if (e instanceof AppError) throw e;
      if (isDuplicateKeyError(e)) {
        throw new AppError(409, "A vessel with this code already exists.");
      }
      throw new AppError(500, "Could not update vessel.");
    }
  }

  async deleteShip(id: string) {
    const result = await this.ships.deleteShip(id);
    if (result === "not_found") throw new AppError(404, "Vessel not found.");
    if (result === "in_use") {
      throw new AppError(
        409,
        "This vessel is still linked to maintenance tasks, drills, or crew accounts. Remove or reassign those first."
      );
    }
  }
}
