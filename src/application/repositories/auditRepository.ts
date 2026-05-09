import type { AuditDiff } from "../repositoryTypes.js";
import type {
  AuditListFilters,
  AuditListRow,
  AuditRepositoryPort,
} from "../repositoryTypes.js";
import { AuditLogModel } from "../../infrastructure/models/AuditLogModel.js";

async function listPaged(
  filters: AuditListFilters,
  page: number,
  pageSize: number
): Promise<{ entries: AuditListRow[]; total: number }> {
  const skip = (page - 1) * pageSize;
  const filter: Record<string, unknown> = {};
  if (filters.entityType) filter.entityType = filters.entityType;
  if (filters.entityId) filter.entityId = filters.entityId;

  const [total, rows] = await Promise.all([
    AuditLogModel.countDocuments(filter),
    AuditLogModel.find(filter).sort({ at: -1 }).skip(skip).limit(pageSize).lean(),
  ]);

  const entries: AuditListRow[] = rows.map((row) => ({
    id: row._id.toString(),
    at: row.at.toISOString(),
    actorId: row.actorId?.toString(),
    action: row.action,
    entityType: row.entityType,
    entityId: row.entityId,
    summary: row.summary ?? undefined,
    diff: row.diff as AuditDiff | undefined,
    metadata: row.metadata as Record<string, unknown> | undefined,
  }));

  return { entries, total };
}

export const auditRepository: AuditRepositoryPort = { listPaged };
