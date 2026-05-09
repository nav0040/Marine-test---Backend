import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    at: { type: Date, required: true, default: Date.now, index: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    action: { type: String, required: true, index: true },
    entityType: { type: String, required: true, index: true },
    entityId: { type: String, required: true, index: true },
    summary: { type: String },
    diff: {
      type: mongoose.Schema.Types.Mixed,
    },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: false }
);

auditLogSchema.index({ entityType: 1, entityId: 1, at: -1 });
auditLogSchema.index({ actorId: 1, at: -1 });

export const AuditLogModel = mongoose.model("AuditLog", auditLogSchema);
