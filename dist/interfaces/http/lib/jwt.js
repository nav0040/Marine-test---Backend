import jwt from "jsonwebtoken";
import { env } from "../../../config/env.js";
export function signAccessToken(payload) {
    return jwt.sign({ sub: payload.sub, role: payload.role, shipIds: payload.shipIds }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}
export function verifyAccessToken(token) {
    const decoded = jwt.verify(token, env.jwtSecret);
    return {
        sub: decoded.sub,
        role: decoded.role,
        shipIds: Array.isArray(decoded.shipIds) ? decoded.shipIds : [],
    };
}
