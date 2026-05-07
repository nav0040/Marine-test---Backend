import type { NextFunction, Request, Response } from "express";
import { ACCESS_TOKEN_COOKIE } from "../cookies.js";
import { verifyAccessToken } from "../lib/jwt.js";
import type { UserRole } from "../../../domain/types.js";
import { UserModel } from "../../../infrastructure/persistence/models/UserModel.js";

export interface AuthedUser {
  id: string;
  role: UserRole;
  shipIds: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthedUser;
    }
  }
}

function extractBearerToken(req: Request): string | undefined {
  const h = req.headers.authorization;
  if (h?.startsWith("Bearer ")) return h.slice(7);
  const c = req.cookies?.[ACCESS_TOKEN_COOKIE];
  if (typeof c === "string" && c.length > 0) return c;
  return undefined;
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: "Missing or invalid authorization" });
    return;
  }
  try {
    const p = verifyAccessToken(token);
    const row = await UserModel.findById(p.sub).select("isActive").lean();
    if (!row || row.isActive === false) {
      res.status(401).json({ error: "Account disabled or invalid" });
      return;
    }
    req.user = { id: p.sub, role: p.role, shipIds: p.shipIds };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  };
}

/** Blocks COMPLIANCE_VIEWER from mutating routes (read-only fleet role). */
export function forbidReadOnlyViewer(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role === "COMPLIANCE_VIEWER") {
    res.status(403).json({ error: "Read-only role cannot modify data" });
    return;
  }
  next();
}

export function canAccessShip(user: AuthedUser, shipId: string): boolean {
  if (user.role === "ADMIN" || user.role === "COMPLIANCE_VIEWER") return true;
  return user.shipIds.includes(shipId);
}
