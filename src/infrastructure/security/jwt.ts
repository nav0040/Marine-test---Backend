import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import type { UserRole } from "../../domain/types.js";

const JWT_ALG = "HS256" as const;

const USER_ROLES: UserRole[] = ["ADMIN", "CREW", "COMPLIANCE_VIEWER"];

function isUserRole(v: unknown): v is UserRole {
  return typeof v === "string" && (USER_ROLES as readonly string[]).includes(v);
}

/** Restrict JWT shipIds to valid ObjectId hex strings. */
function sanitizeShipIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((id): id is string => typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id));
}

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  shipIds: string[];
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(
    { sub: payload.sub, role: payload.role, shipIds: payload.shipIds },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
      algorithm: JWT_ALG,
    }
  );
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret, {
    algorithms: [JWT_ALG],
    clockTolerance: 5,
  }) as jwt.JwtPayload & {
    sub?: unknown;
    role?: unknown;
    shipIds?: unknown;
  };

  if (typeof decoded.sub !== "string" || decoded.sub.length === 0) {
    throw new Error("Invalid token subject");
  }
  if (!isUserRole(decoded.role)) {
    throw new Error("Invalid token role");
  }

  return {
    sub: decoded.sub,
    role: decoded.role,
    shipIds: sanitizeShipIds(decoded.shipIds),
  };
}
