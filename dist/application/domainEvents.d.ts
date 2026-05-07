import { EventEmitter } from "events";
export declare const domainEventEmitter: EventEmitter<[never]>;
export type AuditDiff = {
    before?: Record<string, unknown>;
    after?: Record<string, unknown>;
};
export declare function recordAuditAndEmit(input: {
    actorId: string;
    action: string;
    entityType: string;
    entityId: string;
    summary?: string;
    diff?: AuditDiff;
    metadata?: Record<string, unknown>;
}): Promise<void>;
