import { Server } from "socket.io";
import { env } from "../../config/env.js";
import { verifyAccessToken } from "../security/jwt.js";
import { ACCESS_TOKEN_COOKIE } from "../http/cookies.js";
import { attachRealtimeBridge } from "../../application/domainEvents.js";
import { UserModel } from "../models/UserModel.js";
function extractBearerFromCookie(cookieHeader) {
    if (!cookieHeader)
        return undefined;
    const parts = cookieHeader.split(";");
    for (const part of parts) {
        const [name, ...rest] = part.trim().split("=");
        if (name === ACCESS_TOKEN_COOKIE && rest.length > 0) {
            return decodeURIComponent(rest.join("=").trim());
        }
    }
    return undefined;
}
function extractToken(socket) {
    const raw = socket.handshake.auth;
    if (typeof raw?.token === "string" && raw.token.length > 0) {
        return raw.token;
    }
    const h = socket.handshake.headers.authorization;
    if (h?.startsWith("Bearer "))
        return h.slice(7).trim();
    return extractBearerFromCookie(socket.handshake.headers.cookie);
}
export function attachSocketIo(httpServer) {
    const io = new Server(httpServer, {
        path: "/socket.io/",
        cors: {
            origin: env.corsOrigin,
            credentials: true,
        },
        transports: ["websocket", "polling"],
    });
    io.use(async (socket, next) => {
        try {
            const token = extractToken(socket);
            if (!token) {
                next(new Error("Unauthorized"));
                return;
            }
            const p = verifyAccessToken(token);
            const row = await UserModel.findById(p.sub).select("isActive").lean();
            if (!row || row.isActive === false) {
                next(new Error("Unauthorized"));
                return;
            }
            socket.data.userId = p.sub;
            socket.data.role = p.role;
            socket.data.shipIds = p.shipIds;
            next();
        }
        catch {
            next(new Error("Unauthorized"));
        }
    });
    io.on("connection", (socket) => {
        const userId = socket.data.userId;
        const role = socket.data.role;
        const shipIds = socket.data.shipIds;
        socket.join(`user:${userId}`);
        if (role === "ADMIN" || role === "COMPLIANCE_VIEWER") {
            socket.join("fleet");
            socket.join("audit");
        }
        for (const sid of shipIds) {
            socket.join(`ship:${sid}`);
        }
    });
    attachRealtimeBridge(io);
    return io;
}
