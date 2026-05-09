import * as yup from "yup";
const isoDateTime = () => yup
    .string()
    .test("iso", "Must be a valid ISO date string", (v) => !v || !Number.isNaN(Date.parse(v)));
export const drillListQuerySchema = yup.object({
    shipId: yup.string().optional(),
    scheduledFrom: isoDateTime().optional(),
    scheduledTo: isoDateTime().optional(),
    includeCancelled: yup.boolean().optional(),
    page: yup.number().integer().min(1).optional(),
    limit: yup.number().integer().min(1).max(100).optional(),
});
export const scheduleDrillBodySchema = yup.object({
    shipId: yup.string().required(),
    drillType: yup.string().trim().min(1).required(),
    scheduledAt: isoDateTime().required(),
    expectedParticipants: yup.number().integer().positive().required(),
});
export const drillAttendanceBodySchema = yup.object({
    attendance: yup
        .array(yup.object({
        userId: yup.string().required(),
        attended: yup.boolean().required(),
    }))
        .required(),
});
