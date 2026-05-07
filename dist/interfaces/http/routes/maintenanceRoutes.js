import { Router } from "express";
import { z } from "zod";
import { recordAuditAndEmit } from "../../../application/domainEvents.js";
import { replayIfIdempotent, storeIdempotentResult } from "../../../application/idempotency.js";
import { maintenanceRepository } from "../../../infrastructure/persistence/repositories/maintenanceRepository.js";
import { authMiddleware, canAccessShip, forbidReadOnlyViewer, requireRole } from "../middleware/authMiddleware.js";
import { clampLimit, clampPage } from "../listPagination.js";
function snapshotTask(t) {
    return {
        title: t.title,
        description: t.description,
        dueDate: t.dueDate.toISOString(),
        status: t.status,
        assignedUserIds: [...t.assignedUserIds],
    };
}
export function maintenanceRouter() {
    const r = Router();
    r.use(authMiddleware);
    r.get("/", async (req, res) => {
        const q = z
            .object({
            shipId: z.string().optional(),
            status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
            dueFrom: z.string().datetime().optional(),
            dueTo: z.string().datetime().optional(),
            page: z.coerce.number().int().min(1).optional(),
            limit: z.coerce.number().int().min(1).max(100).optional(),
        })
            .safeParse(req.query);
        if (!q.success) {
            res.status(400).json({ error: q.error.flatten() });
            return;
        }
        const user = req.user;
        const filters = {};
        if (user.role === "CREW") {
            filters.shipIds = user.shipIds;
            filters.assignedUserId = user.id;
        }
        if (q.data.shipId) {
            if (!canAccessShip(user, q.data.shipId)) {
                res.status(403).json({ error: "Cannot access this ship" });
                return;
            }
            if (user.role === "CREW") {
                filters.shipId = q.data.shipId;
                filters.shipIds = undefined;
            }
            else {
                filters.shipId = q.data.shipId;
            }
        }
        if (q.data.status)
            filters.status = q.data.status;
        if (q.data.dueFrom)
            filters.dueFrom = new Date(q.data.dueFrom);
        if (q.data.dueTo)
            filters.dueTo = new Date(q.data.dueTo);
        const page = clampPage(q.data.page);
        const limit = clampLimit(q.data.limit);
        const pagination = { page, limit };
        const result = await maintenanceRepository.queryMaintenanceTasks(filters, pagination);
        const payload = {
            tasks: result.items.map((t) => ({
                id: t.id,
                shipId: t.shipId,
                title: t.title,
                description: t.description,
                dueDate: t.dueDate.toISOString(),
                status: t.status,
                assignedUserIds: t.assignedUserIds,
                completedAt: t.completedAt?.toISOString() ?? null,
                notes: t.notes.map((n) => ({
                    text: n.text,
                    authorId: n.authorId,
                    createdAt: n.createdAt.toISOString(),
                })),
            })),
            total: result.total,
            page: result.page ?? page,
            pageSize: result.pageSize ?? limit,
        };
        res.json(payload);
    });
    r.post("/", requireRole("ADMIN"), async (req, res) => {
        const schema = z.object({
            shipId: z.string(),
            title: z.string().min(1),
            description: z.string().optional(),
            dueDate: z.string().datetime(),
            assignedUserIds: z.array(z.string()).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.flatten() });
            return;
        }
        const user = req.user;
        if (!canAccessShip(user, parsed.data.shipId)) {
            res.status(403).json({ error: "Cannot assign to this ship" });
            return;
        }
        const task = await maintenanceRepository.createMaintenanceTask({
            shipId: parsed.data.shipId,
            title: parsed.data.title,
            description: parsed.data.description ?? "",
            dueDate: new Date(parsed.data.dueDate),
            createdById: user.id,
            assignedUserIds: parsed.data.assignedUserIds,
        });
        await recordAuditAndEmit({
            actorId: user.id,
            action: "MAINTENANCE_CREATED",
            entityType: "MaintenanceTask",
            entityId: task.id,
            summary: `Created maintenance: ${task.title}`,
            metadata: { shipId: task.shipId },
        });
        res.status(201).json(task);
    });
    r.patch("/:id", forbidReadOnlyViewer, async (req, res) => {
        if (await replayIfIdempotent(req, res))
            return;
        const schema = z.object({
            title: z.string().optional(),
            description: z.string().optional(),
            dueDate: z.string().datetime().optional(),
            status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
            assignedUserIds: z.array(z.string()).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.flatten() });
            return;
        }
        const user = req.user;
        const existing = await maintenanceRepository.findMaintenanceTaskById(req.params.id);
        if (!existing) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        if (!canAccessShip(user, existing.shipId)) {
            res.status(403).json({ error: "Forbidden" });
            return;
        }
        if (user.role === "CREW") {
            if (!existing.assignedUserIds.includes(user.id)) {
                res.status(403).json({ error: "Not assigned to this task" });
                return;
            }
            if (parsed.data.assignedUserIds || parsed.data.title || parsed.data.dueDate) {
                res.status(403).json({ error: "Crew cannot change assignment or schedule fields" });
                return;
            }
        }
        const beforeSnap = snapshotTask(existing);
        const updated = await maintenanceRepository.updateMaintenanceTask(req.params.id, {
            ...parsed.data,
            dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
        });
        if (!updated) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        await recordAuditAndEmit({
            actorId: user.id,
            action: "MAINTENANCE_UPDATED",
            entityType: "MaintenanceTask",
            entityId: updated.id,
            summary: `Updated maintenance: ${updated.title}`,
            diff: { before: beforeSnap, after: snapshotTask(updated) },
        });
        res.json(updated);
        await storeIdempotentResult(req, res.statusCode, updated);
    });
    r.post("/:id/notes", forbidReadOnlyViewer, async (req, res) => {
        const schema = z.object({ text: z.string().min(1) });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.flatten() });
            return;
        }
        const user = req.user;
        const existing = await maintenanceRepository.findMaintenanceTaskById(req.params.id);
        if (!existing) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        if (!canAccessShip(user, existing.shipId)) {
            res.status(403).json({ error: "Forbidden" });
            return;
        }
        if (user.role === "CREW" && !existing.assignedUserIds.includes(user.id)) {
            res.status(403).json({ error: "Not assigned to this task" });
            return;
        }
        const task = await maintenanceRepository.pushMaintenanceNote(req.params.id, parsed.data.text, user.id);
        await recordAuditAndEmit({
            actorId: user.id,
            action: "MAINTENANCE_NOTE_ADDED",
            entityType: "MaintenanceTask",
            entityId: req.params.id,
            summary: "Note added",
            metadata: { preview: parsed.data.text.slice(0, 120) },
        });
        res.json(task);
    });
    return r;
}
