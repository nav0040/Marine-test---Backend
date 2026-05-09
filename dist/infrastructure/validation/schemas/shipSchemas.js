import * as yup from "yup";
/** IMO numbers are 7 digits; fleet ops often use short hull/internal codes — keep flexible but safe. */
export const createShipBodySchema = yup.object({
    name: yup.string().trim().min(1, "Vessel name is required").max(120, "Max 120 characters").required(),
    code: yup
        .string()
        .trim()
        .transform((v) => (typeof v === "string" ? v.toUpperCase() : v))
        .required("Vessel code is required")
        .min(2, "At least 2 characters")
        .max(16, "Max 16 characters")
        .matches(/^[A-Z0-9]+$/, "Use letters and numbers only (no spaces)"),
});
export const updateShipBodySchema = yup
    .object({
    name: yup.string().trim().min(1, "Vessel name is required").max(120, "Max 120 characters").optional(),
    code: yup
        .string()
        .trim()
        .transform((v) => (typeof v === "string" ? v.toUpperCase() : v))
        .min(2, "At least 2 characters")
        .max(16, "Max 16 characters")
        .matches(/^[A-Z0-9]+$/, "Use letters and numbers only (no spaces)")
        .optional(),
})
    .test("at-least-one", "Provide at least one field to update", (v) => {
    if (!v)
        return false;
    return v.name !== undefined || v.code !== undefined;
});
export const shipListQuerySchema = yup.object({
    page: yup.number().integer().min(1).default(1),
    limit: yup.number().integer().min(1).max(50).default(12),
});
