import type { AnyObjectSchema, InferType } from "yup";
import { ValidationError } from "yup";
import { AppError } from "../../domain/AppError.js";

export function formatYupError(err: ValidationError): Record<string, unknown> {
  return {
    error: err.errors,
    fields: err.inner.reduce<Record<string, string[]>>((acc, e) => {
      const p = e.path ?? "_root";
      acc[p] = acc[p] ?? [];
      acc[p].push(e.message);
      return acc;
    }, {}),
  };
}

export async function validateBody<TSchema extends AnyObjectSchema>(
  schema: TSchema,
  body: unknown
): Promise<InferType<TSchema>> {
  try {
    return await schema.validate(body, { abortEarly: false, stripUnknown: true });
  } catch (e) {
    if (e instanceof ValidationError) {
      throw new AppError(400, "Validation failed", formatYupError(e));
    }
    throw e;
  }
}

/** Coerce typical Express `req.query` string values before Yup validation. */
export function normalizeExpressQuery(query: unknown): Record<string, unknown> {
  if (!query || typeof query !== "object") return {};
  const o = { ...(query as Record<string, unknown>) };
  const numKeys = ["page", "limit", "pageSize", "weeks", "expectedParticipants"];
  for (const key of numKeys) {
    const v = o[key];
    if (typeof v === "string" && v !== "" && !Number.isNaN(Number(v))) {
      o[key] = Number(v);
    }
  }
  if (o["includeCancelled"] === "true") o["includeCancelled"] = true;
  if (o["includeCancelled"] === "false") o["includeCancelled"] = false;
  return o;
}

export async function validateQuery<TSchema extends AnyObjectSchema>(
  schema: TSchema,
  query: unknown
): Promise<InferType<TSchema>> {
  try {
    const normalized = normalizeExpressQuery(query);
    return await schema.validate(normalized, { abortEarly: false, stripUnknown: true });
  } catch (e) {
    if (e instanceof ValidationError) {
      throw new AppError(400, "Validation failed", formatYupError(e));
    }
    throw e;
  }
}
