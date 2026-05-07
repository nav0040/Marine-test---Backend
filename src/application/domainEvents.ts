import { EventEmitter } from "events";
import mongoose from "mongoose";
import { AuditLogModel } from "../infrastructure/persistence/models/AuditLogModel.js";

export const domainEventEmitter = new EventEmitter();
domainEventEmitter.setMaxListeners(50);

export type AuditDiff = {
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
};

export async function recordAuditAndEmit(input: {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  summary?: string;
  diff?: AuditDiff;
  metadata?: Record<string, unknown>;
}): Promise<void> {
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
