import { recordAuditAndEmit } from "../../domainEvents.js";
import { AppError } from "../../../domain/AppError.js";
export class UserManagementUseCase {
    users;
    ships;
    constructor(users, ships) {
        this.users = users;
        this.ships = ships;
    }
    async getMe(userId) {
        const u = await this.users.findUserById(userId);
        if (!u) {
            throw new AppError(404, "User not found", { error: "User not found" });
        }
        if (u.isActive === false) {
            throw new AppError(403, "Account disabled", { error: "Account disabled" });
        }
        return {
            id: u._id.toString(),
            email: u.email,
            name: u.name,
            role: u.role,
            shipIds: (u.shipIds ?? []).map((id) => id.toString()),
        };
    }
    async listCrew(query) {
        const { shipId, page, pageSize, search, scope } = query;
        if (page != null) {
            const pg = page;
            const ps = pageSize ?? 20;
            const result = await this.users.listCrewPaginated({
                shipId,
                page: pg,
                pageSize: ps,
                search,
                scope,
            });
            return {
                mode: "paginated",
                crew: result.crew,
                total: result.total,
                page: pg,
                pageSize: ps,
                summary: result.summary,
            };
        }
        const crew = await this.ships.findUsersForAssignment(shipId);
        return { mode: "list", crew };
    }
    async createCrew(actor, body) {
        const shipsOk = await this.ships.assertShipIdsExist(body.shipIds);
        if (!shipsOk) {
            throw new AppError(400, "One or more ship IDs are invalid", {
                error: "One or more ship IDs are invalid",
            });
        }
        const existing = await this.users.findUserByEmail(body.email);
        if (existing) {
            throw new AppError(409, "An account with this email already exists", {
                error: "An account with this email already exists",
            });
        }
        try {
            const u = await this.users.createUser({
                email: body.email,
                password: body.password,
                name: body.name,
                role: "CREW",
                shipIds: body.shipIds,
            });
            const id = u._id.toString();
            await recordAuditAndEmit({
                actorId: actor.id,
                action: "USER_CREW_CREATED",
                entityType: "User",
                entityId: id,
                summary: `Crew account created for ${body.email}`,
                metadata: { shipIds: body.shipIds },
            });
            return {
                id,
                email: u.email,
                name: u.name,
                shipIds: body.shipIds,
            };
        }
        catch (e) {
            const msg = e instanceof Error ? e.message : "Create failed";
            throw new AppError(500, msg, { error: msg });
        }
    }
    async deactivateCrew(actor, id) {
        if (!id?.trim()) {
            throw new AppError(400, "Invalid id", { error: "Invalid id" });
        }
        const result = await this.users.softDeactivateCrewById(id);
        if (!result.ok) {
            if (result.reason === "NOT_FOUND") {
                throw new AppError(404, "Crew member not found", { error: "Crew member not found" });
            }
            if (result.reason === "NOT_CREW") {
                throw new AppError(400, "Only crew accounts can be removed from the directory this way", {
                    error: "Only crew accounts can be removed from the directory this way",
                });
            }
            if (result.reason === "ALREADY_INACTIVE") {
                throw new AppError(409, "This account is already removed", {
                    error: "This account is already removed",
                });
            }
            throw new AppError(500, "Remove failed", { error: "Remove failed" });
        }
        await recordAuditAndEmit({
            actorId: actor.id,
            action: "USER_CREW_DEACTIVATED",
            entityType: "User",
            entityId: id,
            summary: `Crew account deactivated (${result.email})`,
            metadata: {},
        });
        return { ok: true };
    }
}
