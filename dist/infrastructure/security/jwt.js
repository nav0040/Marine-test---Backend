import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
const JWT_ALG = "HS256";
const USER_ROLES = ["ADMIN", "CREW", "COMPLIANCE_VIEWER"];
function isUserRole(v) {
    return typeof v === "string" && USER_ROLES.includes(v);
}
/** Restrict JWT shipIds to valid ObjectId hex strings. */
function sanitizeShipIds(raw) {
    if (!Array.isArray(raw))
        return [];
    return raw.filter((id) => typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id));
}
export function signAccessToken(payload) {
    return jwt.sign({ sub: payload.sub, role: payload.role, shipIds: payload.shipIds }, env.jwtSecret, {
        expiresIn: env.jwtExpiresIn,
        algorithm: JWT_ALG,
    });
}
export function verifyAccessToken(token) {
    const decoded = jwt.verify(token, env.jwtSecret, {
        algorithms: [JWT_ALG],
        clockTolerance: 5,
    });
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
