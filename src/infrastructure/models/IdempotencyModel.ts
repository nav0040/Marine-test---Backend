import mongoose from "mongoose";

const idempotencySchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    route: { type: String, required: true },
    statusCode: { type: Number, required: true },
    responseBody: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, expires: 86400 },
  },
  { timestamps: false }
);

idempotencySchema.index({ key: 1, userId: 1, route: 1 }, { unique: true });

export const IdempotencyModel = mongoose.model("Idempotency", idempotencySchema);
