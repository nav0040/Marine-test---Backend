import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { recordAuditAndEmit } from "../../../application/domainEvents.js";
import { authMiddleware, forbidReadOnlyViewer, requireRole } from "../middleware/authMiddleware.js";
import * as shipRepo from "../../../infrastructure/persistence/repositories/shipRepository.js";
import { createUser, findUserByEmail, findUserById, listCrewPaginated, softDeactivateCrewById, } from "../../../infrastructure/persistence/repositories/userRepository.js";
const createCrewSchema = z.object({
    email: z.string().email().max(254),
    password: z.string().min(10).max(128),
    name: z.string().min(1).max(120).trim(),
    shipIds: z.array(z.string().min(1)).min(1).max(32),
});
export function usersRouter() {
    const r = Router();
    r.use(authMiddleware);
    const crewCreateLimiter = rateLimit({
        windowMs: 60 * 60 * 1000,
        max: 40,
        standardHeaders: true,
        legacyHeaders: false,
    });
    r.get("/me", async (req, res) => {
        const u = await findUserById(req.user.id);
        if (!u) {
            res.status(404).json({ error: "User not found" });
            return;
        }
        if (u.isActive === false) {
            res.status(403).json({ error: "Account disabled" });
            return;
        }
        res.json({
            id: u._id.toString(),
            email: u.email,
            name: u.name,
            role: u.role,
            shipIds: (u.shipIds ?? []).map((id) => id.toString()),
        });
    });
    r.get("/crew", requireRole("ADMIN"), async (req, res) => {
        const q = z
            .object({
            shipId: z.string().optional(),
            page: z.coerce.number().int().min(1).optional(),
            pageSize: z.coerce.number().int().min(1).max(100).optional(),
            search: z.string().max(200).optional(),
            scope: z.enum(["active", "inactive", "all"]).optional(),
        })
            .safeParse(req.query);
        if (!q.success) {
            res.status(400).json({ error: q.error.flatten() });
            return;
        }
        const { shipId, page, pageSize, search, scope } = q.data;
        if (page != null) {
            const pg = page;
            const ps = pageSize ?? 20;
            const result = await listCrewPaginated({
                shipId,
                page: pg,
                pageSize: ps,
                search,
                scope,
            });
            res.json({
                crew: result.crew,
                total: result.total,
                page: pg,
                pageSize: ps,
                summary: result.summary,
            });
            return;
        }
        const crew = await shipRepo.findUsersForAssignment(shipId);
        res.json({ crew });
    });
    r.delete("/crew/:id", requireRole("ADMIN"), forbidReadOnlyViewer, async (req, res) => {
        const id = req.params.id;
        if (!id?.trim()) {
            res.status(400).json({ error: "Invalid id" });
            return;
        }
        const result = await softDeactivateCrewById(id);
        if (!result.ok) {
            if (result.reason === "NOT_FOUND") {
                res.status(404).json({ error: "Crew member not found" });
                return;
            }
            if (result.reason === "NOT_CREW") {
                res.status(400).json({ error: "Only crew accounts can be removed from the directory this way" });
                return;
            }
            if (result.reason === "ALREADY_INACTIVE") {
                res.status(409).json({ error: "This account is already removed" });
                return;
            }
            res.status(500).json({ error: "Remove failed" });
            return;
        }
        await recordAuditAndEmit({
            actorId: req.user.id,
            action: "USER_CREW_DEACTIVATED",
            entityType: "User",
            entityId: id,
            summary: `Crew account deactivated (${result.email})`,
            metadata: {},
        });
        res.json({ ok: true });
    });
    r.post("/crew", requireRole("ADMIN"), forbidReadOnlyViewer, crewCreateLimiter, async (req, res) => {
        const parsed = createCrewSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.flatten() });
            return;
        }
        const { email, password, name, shipIds } = parsed.data;
        const shipsOk = await shipRepo.assertShipIdsExist(shipIds);
        if (!shipsOk) {
            res.status(400).json({ error: "One or more ship IDs are invalid" });
            return;
        }
        const existing = await findUserByEmail(email);
        if (existing) {
            res.status(409).json({ error: "An account with this email already exists" });
            return;
        }
        try {
            const u = await createUser({
                email,
                password,
                name,
                role: "CREW",
                shipIds,
            });
            const id = u._id.toString();
            await recordAuditAndEmit({
                actorId: req.user.id,
                action: "USER_CREW_CREATED",
                entityType: "User",
                entityId: id,
                summary: `Crew account created for ${email}`,
                metadata: { shipIds },
            });
            res.status(201).json({
                id,
                email: u.email,
                name: u.name,
                shipIds,
            });
        }
        catch (e) {
            const msg = e instanceof Error ? e.message : "Create failed";
            res.status(500).json({ error: msg });
        }
    });
    return r;
}
