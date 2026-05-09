import * as yup from "yup";
export const auditListQuerySchema = yup.object({
    page: yup.number().integer().min(1).optional(),
    limit: yup.number().integer().min(1).max(100).optional(),
    entityType: yup.string().optional(),
    entityId: yup.string().optional(),
});
