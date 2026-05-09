import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    attended: { type: Boolean, default: false },
  },
  { _id: false }
);

const scheduledDrillSchema = new mongoose.Schema(
  {
    shipId: { type: mongoose.Schema.Types.ObjectId, ref: "Ship", required: true },
    drillType: { type: String, required: true, trim: true },
    scheduledAt: { type: Date, required: true },
    complianceWindowEndsAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ["SCHEDULED", "COMPLETED", "MISSED", "CANCELLED"] as const,
      default: "SCHEDULED",
    },
    attendance: [attendanceSchema],
    expectedParticipants: { type: Number, required: true, min: 1 },
    completedAt: { type: Date },
    createdById: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

scheduledDrillSchema.index({ shipId: 1, scheduledAt: 1 });
scheduledDrillSchema.index({ status: 1, complianceWindowEndsAt: 1 });
scheduledDrillSchema.index({ shipId: 1, status: 1 });

export const ScheduledDrillModel = mongoose.model("ScheduledDrill", scheduledDrillSchema);
