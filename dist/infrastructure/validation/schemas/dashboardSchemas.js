import * as yup from "yup";
const isoDateTime = () => yup
    .string()
    .test("iso", "Must be a valid ISO date string", (v) => !v || !Number.isNaN(Date.parse(v)));
export const dashboardQuerySchema = yup.object({
    shipId: yup.string().optional(),
    from: isoDateTime().optional(),
    to: isoDateTime().optional(),
});
export const dashboardWeeklyTrendQuerySchema = dashboardQuerySchema.shape({
    weeks: yup.number().integer().min(2).max(52).optional(),
});
