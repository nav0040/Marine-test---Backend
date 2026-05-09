import * as yup from "yup";

export const createCrewBodySchema = yup.object({
  email: yup.string().email().max(254).required(),
  password: yup.string().min(10).max(128).required(),
  name: yup.string().min(1).max(120).trim().required(),
  shipIds: yup.array(yup.string().min(1).required()).min(1).max(32).required(),
});

export const crewListQuerySchema = yup.object({
  shipId: yup.string().optional(),
  page: yup.number().integer().min(1).optional(),
  pageSize: yup.number().integer().min(1).max(100).optional(),
  search: yup.string().max(200).optional(),
  scope: yup.mixed<"active" | "inactive" | "all">().oneOf(["active", "inactive", "all"]).optional(),
});
