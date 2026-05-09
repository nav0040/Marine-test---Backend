import { ACCESS_TOKEN_COOKIE } from "../http/cookies.js";
import { verifyAccessToken } from "../security/jwt.js";
import { canAccessShip as domainCanAccessShip } from "../../domain/shipAccess.js";
import { UserModel } from "../models/UserModel.js";
function extractBearerToken(req) {
    const h = req.headers.authorization;
    if (h?.startsWith("Bearer "))
        return h.slice(7);
    const c = req.cookies?.[ACCESS_TOKEN_COOKIE];
    if (typeof c === "string" && c.length > 0)
        return c;
    return undefined;
}
export async function authMiddleware(req, res, next) {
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
    }
    catch {
        res.status(401).json({ error: "Invalid or expired token" });
    }
}
export function requireRole(...roles) {
    return (req, res, next) => {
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
export function forbidReadOnlyViewer(req, res, next) {
    if (req.user?.role === "COMPLIANCE_VIEWER") {
        res.status(403).json({ error: "Read-only role cannot modify data" });
        return;
    }
    next();
}
export function canAccessShip(user, shipId) {
    return domainCanAccessShip(user, shipId);
}
