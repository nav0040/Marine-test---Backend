import { Router } from "express";
import { z } from "zod";
import { recordAuditAndEmit } from "../../../application/domainEvents.js";
import { replayIfIdempotent, storeIdempotentResult } from "../../../application/idempotency.js";
import { env } from "../../../config/env.js";
import { drillRepository } from "../../../infrastructure/persistence/repositories/drillRepository.js";
import { authMiddleware, canAccessShip, forbidReadOnlyViewer, requireRole } from "../middleware/authMiddleware.js";
import { clampLimit, clampPage } from "../listPagination.js";
export function drillsRouter() {
    const r = Router();
    r.use(authMiddleware);
    r.get("/", async (req, res) => {
        await drillRepository.reconcileMissedDrills();
        const q = z
            .object({
            shipId: z.string().optional(),
            scheduledFrom: z.string().datetime().optional(),
            scheduledTo: z.string().datetime().optional(),
            includeCancelled: z.coerce.boolean().optional(),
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
        if (q.data.scheduledFrom)
            filters.scheduledFrom = new Date(q.data.scheduledFrom);
        if (q.data.scheduledTo)
            filters.scheduledTo = new Date(q.data.scheduledTo);
        if (!q.data.includeCancelled) {
            filters.excludeCancelled = true;
        }
        const page = clampPage(q.data.page);
        const limit = clampLimit(q.data.limit);
        const pagination = { page, limit };
        const result = await drillRepository.queryScheduledDrills(filters, pagination);
        res.json({
            drills: result.items.map((d) => ({
                id: d.id,
                shipId: d.shipId,
                drillType: d.drillType,
                scheduledAt: d.scheduledAt.toISOString(),
                complianceWindowEndsAt: d.complianceWindowEndsAt.toISOString(),
                status: d.status,
                expectedParticipants: d.expectedParticipants,
                attendance: d.attendance,
                completedAt: d.completedAt?.toISOString() ?? null,
            })),
            total: result.total,
            page: result.page ?? page,
            pageSize: result.pageSize ?? limit,
        });
    });
    r.post("/", requireRole("ADMIN"), async (req, res) => {
        const schema = z.object({
            shipId: z.string(),
            drillType: z.string().min(1),
            scheduledAt: z.string().datetime(),
            expectedParticipants: z.number().int().positive(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.flatten() });
            return;
        }
        const user = req.user;
        if (!canAccessShip(user, parsed.data.shipId)) {
            res.status(403).json({ error: "Forbidden" });
            return;
        }
        const scheduledAt = new Date(parsed.data.scheduledAt);
        const complianceWindowEndsAt = new Date(scheduledAt.getTime() + env.drillComplianceWindowHours * 60 * 60 * 1000);
        const drill = await drillRepository.createScheduledDrill({
            shipId: parsed.data.shipId,
            drillType: parsed.data.drillType,
            scheduledAt,
            complianceWindowEndsAt,
            expectedParticipants: parsed.data.expectedParticipants,
            createdById: user.id,
        });
        await recordAuditAndEmit({
            actorId: user.id,
            action: "DRILL_SCHEDULED",
            entityType: "ScheduledDrill",
            entityId: drill.id,
            summary: `Scheduled ${drill.drillType}`,
            metadata: { shipId: drill.shipId, scheduledAt: drill.scheduledAt.toISOString() },
        });
        res.status(201).json(drill);
    });
    r.patch("/:id/attendance", forbidReadOnlyViewer, async (req, res) => {
        if (await replayIfIdempotent(req, res))
            return;
        const schema = z.object({
            attendance: z.array(z.object({
                userId: z.string(),
                attended: z.boolean(),
            })),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.flatten() });
            return;
        }
        const user = req.user;
        const drill = await drillRepository.findDrillById(req.params.id);
        if (!drill) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        if (!canAccessShip(user, drill.shipId)) {
            res.status(403).json({ error: "Forbidden" });
            return;
        }
        const prevAttendance = drill.attendance;
        const updated = await drillRepository.setDrillAttendance(req.params.id, parsed.data.attendance);
        await recordAuditAndEmit({
            actorId: user.id,
            action: "DRILL_ATTENDANCE_UPDATED",
            entityType: "ScheduledDrill",
            entityId: req.params.id,
            summary: "Attendance updated",
            diff: {
                before: { attendance: prevAttendance },
                after: { attendance: updated?.attendance ?? [] },
            },
        });
        res.json(updated);
        await storeIdempotentResult(req, res.statusCode, updated);
    });
    r.post("/:id/complete", forbidReadOnlyViewer, async (req, res) => {
        if (await replayIfIdempotent(req, res))
            return;
        const user = req.user;
        const drill = await drillRepository.findDrillById(req.params.id);
        if (!drill) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        if (!canAccessShip(user, drill.shipId)) {
            res.status(403).json({ error: "Forbidden" });
            return;
        }
        if (drill.status !== "SCHEDULED") {
            res.status(400).json({ error: "Drill cannot be completed" });
            return;
        }
        const now = new Date();
        if (now > drill.complianceWindowEndsAt) {
            res.status(400).json({ error: "Compliance window has ended" });
            return;
        }
        const updated = await drillRepository.completeScheduledDrill(req.params.id);
        await recordAuditAndEmit({
            actorId: user.id,
            action: "DRILL_COMPLETED",
            entityType: "ScheduledDrill",
            entityId: req.params.id,
            summary: `Completed drill ${drill.drillType}`,
        });
        res.json(updated);
        await storeIdempotentResult(req, res.statusCode, updated);
    });
    r.post("/:id/cancel", requireRole("ADMIN"), async (req, res) => {
        const user = req.user;
        const drill = await drillRepository.findDrillById(req.params.id);
        if (!drill) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        if (!canAccessShip(user, drill.shipId)) {
            res.status(403).json({ error: "Forbidden" });
            return;
        }
        if (drill.status !== "SCHEDULED") {
            res.status(400).json({ error: "Only scheduled drills can be cancelled" });
            return;
        }
        const updated = await drillRepository.cancelScheduledDrill(req.params.id);
        await recordAuditAndEmit({
            actorId: user.id,
            action: "DRILL_CANCELLED",
            entityType: "ScheduledDrill",
            entityId: req.params.id,
            summary: `Cancelled drill ${drill.drillType}`,
        });
        res.json(updated);
    });
    return r;
}
