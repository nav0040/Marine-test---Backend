import mongoose from "mongoose";

const shipSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  },
  { timestamps: true }
);

export const ShipModel = mongoose.model("Ship", shipSchema);
