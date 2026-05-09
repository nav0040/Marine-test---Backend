import type { NextFunction, Request, Response } from "express";
import { ValidationError } from "yup";
import { AppError } from "../../domain/AppError.js";
import { formatYupError } from "../validation/validateRequest.js";

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json(err.body);
    return;
  }
  if (err instanceof ValidationError) {
    res.status(400).json(formatYupError(err));
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}
