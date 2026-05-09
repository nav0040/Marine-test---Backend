import { EventEmitter } from "events";
import mongoose from "mongoose";
import { AuditLogModel } from "../infrastructure/models/AuditLogModel.js";
export const domainEventEmitter = new EventEmitter();
domainEventEmitter.setMaxListeners(50);
export async function recordAuditAndEmit(input) {
    await AuditLogModel.create({
        at: new Date(),
        actorId: new mongoose.Types.ObjectId(input.actorId),
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        summary: input.summary,
        diff: input.diff,
        metadata: input.metadata,
    });
    domainEventEmitter.emit(input.action, input);
    domainEventEmitter.emit("*", input);
}
let dashboardTimer = null;
const DASHBOARD_DEBOUNCE_MS = 2000;
function queueDashboardStale(io, shipId) {
    if (dashboardTimer)
        clearTimeout(dashboardTimer);
    dashboardTimer = setTimeout(() => {
        dashboardTimer = null;
        const at = new Date().toISOString();
        const payload = {
            domain: "dashboard",
            action: "metrics_stale",
            shipId,
            at,
        };
        io.to("fleet").emit("realtime", payload);
        if (shipId) {
            io.to(`ship:${shipId}`).emit("realtime", payload);
        }
    }, DASHBOARD_DEBOUNCE_MS);
}
/**
 * Subscribes once to domain audit events and pushes lightweight payloads over Socket.IO.
 * Rooms: `fleet` (admins/viewers), `ship:{id}` (crew + scoped users), `audit` (audit stream).
 */
export function attachRealtimeBridge(io) {
    domainEventEmitter.on("*", (p) => {
        const meta = p.metadata;
        const shipId = typeof meta?.shipId === "string" ? meta.shipId : undefined;
        const at = new Date().toISOString();
        io.to("audit").emit("realtime", {
            domain: "audit",
            action: p.action,
            entityType: p.entityType,
            entityId: p.entityId,
            summary: p.summary?.slice(0, 200),
            actorId: p.actorId,
            shipId,
            at,
        });
        if (p.action.startsWith("MAINTENANCE_")) {
            const payload = {
                domain: "maintenance",
                action: p.action,
                entityId: p.entityId,
                actorId: p.actorId,
                shipId,
                at,
            };
            io.to("fleet").emit("realtime", payload);
            if (shipId)
                io.to(`ship:${shipId}`).emit("realtime", payload);
            queueDashboardStale(io, shipId);
            return;
        }
        if (p.action.startsWith("DRILL_")) {
            const payload = {
                domain: "drill",
                action: p.action,
                entityId: p.entityId,
                actorId: p.actorId,
                shipId,
                at,
            };
            io.to("fleet").emit("realtime", payload);
            if (shipId)
                io.to(`ship:${shipId}`).emit("realtime", payload);
            queueDashboardStale(io, shipId);
            return;
        }
        if (p.action.startsWith("USER_CREW_")) {
            queueDashboardStale(io);
        }
    });
}
