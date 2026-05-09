import mongoose from "mongoose";

const kinds = ["MAINTENANCE_OVERDUE", "DRILL_UPCOMING"] as const;
const severities = ["warning", "info"] as const;

const inAppNotificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    kind: { type: String, enum: kinds, required: true },
    /** Maintenance task or scheduled drill document id this alert refers to. */
    sourceId: { type: mongoose.Schema.Types.ObjectId, required: true },
    severity: { type: String, enum: severities, required: true },
    title: { type: String, required: true },
    detail: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

inAppNotificationSchema.index({ userId: 1, kind: 1, sourceId: 1 }, { unique: true });

export const InAppNotificationModel = mongoose.model("InAppNotification", inAppNotificationSchema);
