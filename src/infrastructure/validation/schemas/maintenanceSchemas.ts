import * as yup from "yup";

const isoDateTime = () =>
  yup
    .string()
    .test("iso", "Must be a valid ISO date string", (v) => !v || !Number.isNaN(Date.parse(v)));

export const maintenanceListQuerySchema = yup.object({
  shipId: yup.string().optional(),
  status: yup.mixed<"PENDING" | "IN_PROGRESS" | "COMPLETED">().oneOf(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
  dueFrom: isoDateTime().optional(),
  dueTo: isoDateTime().optional(),
  page: yup.number().integer().min(1).optional(),
  limit: yup.number().integer().min(1).max(100).optional(),
});

export const createMaintenanceBodySchema = yup.object({
  shipId: yup.string().required(),
  title: yup.string().trim().min(1).required(),
  description: yup.string().optional(),
  dueDate: isoDateTime().required(),
  assignedUserIds: yup.array(yup.string().required()).optional(),
});

export const patchMaintenanceBodySchema = yup.object({
  title: yup.string().optional(),
  description: yup.string().optional(),
  dueDate: isoDateTime().optional(),
  status: yup.mixed<"PENDING" | "IN_PROGRESS" | "COMPLETED">().oneOf(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
  assignedUserIds: yup.array(yup.string().required()).optional(),
});

export const maintenanceNoteBodySchema = yup.object({
  text: yup.string().trim().min(1).required(),
});
