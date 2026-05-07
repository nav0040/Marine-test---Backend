import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const maintenanceTaskSchema = new mongoose.Schema(
  {
    shipId: { type: mongoose.Schema.Types.ObjectId, ref: "Ship", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["PENDING", "IN_PROGRESS", "COMPLETED"] as const,
      default: "PENDING",
    },
    assignedUserIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    notes: [noteSchema],
    completedAt: { type: Date },
    createdById: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

maintenanceTaskSchema.index({ shipId: 1, dueDate: 1 });
maintenanceTaskSchema.index({ status: 1, dueDate: 1 });
maintenanceTaskSchema.index({ assignedUserIds: 1 });

export const MaintenanceTaskModel = mongoose.model("MaintenanceTask", maintenanceTaskSchema);
