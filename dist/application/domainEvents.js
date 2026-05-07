import { EventEmitter } from "events";
import mongoose from "mongoose";
import { AuditLogModel } from "../infrastructure/persistence/models/AuditLogModel.js";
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
