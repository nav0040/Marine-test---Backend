import type { FleetPrincipal } from "../../../domain/shipAccess.js";
import { clampLimit, clampPage } from "../../../infrastructure/listPagination.js";
import type { AuditRepositoryPort } from "../../repositoryTypes.js";

export type AuditListQuery = {
  page?: number;
  limit?: number;
  entityType?: string;
  entityId?: string;
};

export class AuditLogUseCase {
  constructor(private readonly audit: AuditRepositoryPort) {}

  async list(_user: FleetPrincipal, q: AuditListQuery) {
    void _user;
    const page = clampPage(q.page);
    const limit = clampLimit(q.limit);

    const r = await this.audit.listPaged(
      { entityType: q.entityType, entityId: q.entityId },
      page,
      limit
    );

    return {
      entries: r.entries,
      total: r.total,
      page,
      pageSize: limit,
    };
  }
}
