import jwt from "jsonwebtoken";
import { env } from "../../../config/env.js";
import type { UserRole } from "../../../domain/types.js";

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  shipIds: string[];
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(
    { sub: payload.sub, role: payload.role, shipIds: payload.shipIds },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"] }
  );
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload & {
    sub: string;
    role: UserRole;
    shipIds: string[];
  };
  return {
    sub: decoded.sub,
    role: decoded.role,
    shipIds: Array.isArray(decoded.shipIds) ? decoded.shipIds : [],
  };
}
