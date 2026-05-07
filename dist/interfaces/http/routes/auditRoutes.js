import { Router } from "express";
import { z } from "zod";
import { AuditLogModel } from "../../../infrastructure/persistence/models/AuditLogModel.js";
import { authMiddleware, requireRole } from "../middleware/authMiddleware.js";
import { clampLimit, clampPage } from "../listPagination.js";
export function auditRouter() {
    const r = Router();
    r.use(authMiddleware);
    r.use(requireRole("ADMIN", "COMPLIANCE_VIEWER"));
    r.get("/", async (req, res) => {
        const q = z
            .object({
            page: z.coerce.number().int().min(1).optional(),
            limit: z.coerce.number().int().min(1).max(100).optional(),
            entityType: z.string().optional(),
            entityId: z.string().optional(),
        })
            .safeParse(req.query);
        if (!q.success) {
            res.status(400).json({ error: q.error.flatten() });
            return;
        }
        const page = clampPage(q.data.page);
        const limit = clampLimit(q.data.limit);
        const skip = (page - 1) * limit;
        const filter = {};
        if (q.data.entityType)
            filter.entityType = q.data.entityType;
        if (q.data.entityId)
            filter.entityId = q.data.entityId;
        const [total, rows] = await Promise.all([
            AuditLogModel.countDocuments(filter),
            AuditLogModel.find(filter).sort({ at: -1 }).skip(skip).limit(limit).lean(),
        ]);
        res.json({
            entries: rows.map((row) => ({
                id: row._id.toString(),
                at: row.at.toISOString(),
                actorId: row.actorId?.toString(),
                action: row.action,
                entityType: row.entityType,
                entityId: row.entityId,
                summary: row.summary,
                diff: row.diff,
                metadata: row.metadata,
            })),
            total,
            page,
            pageSize: limit,
        });
    });
    return r;
}
