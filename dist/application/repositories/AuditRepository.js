import { AuditLogModel } from "../../infrastructure/models/AuditLogModel.js";
async function listPaged(filters, page, pageSize) {
    const skip = (page - 1) * pageSize;
    const filter = {};
    if (filters.entityType)
        filter.entityType = filters.entityType;
    if (filters.entityId)
        filter.entityId = filters.entityId;
    const [total, rows] = await Promise.all([
        AuditLogModel.countDocuments(filter),
        AuditLogModel.find(filter).sort({ at: -1 }).skip(skip).limit(pageSize).lean(),
    ]);
    const entries = rows.map((row) => ({
        id: row._id.toString(),
        at: row.at.toISOString(),
        actorId: row.actorId?.toString(),
        action: row.action,
        entityType: row.entityType,
        entityId: row.entityId,
        summary: row.summary ?? undefined,
        diff: row.diff,
        metadata: row.metadata,
    }));
    return { entries, total };
}
export const auditRepository = { listPaged };
