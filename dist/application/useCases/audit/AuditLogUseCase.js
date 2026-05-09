import { clampLimit, clampPage } from "../../../infrastructure/listPagination.js";
export class AuditLogUseCase {
    audit;
    constructor(audit) {
        this.audit = audit;
    }
    async list(_user, q) {
        void _user;
        const page = clampPage(q.page);
        const limit = clampLimit(q.limit);
        const r = await this.audit.listPaged({ entityType: q.entityType, entityId: q.entityId }, page, limit);
        return {
            entries: r.entries,
            total: r.total,
            page,
            pageSize: limit,
        };
    }
}
