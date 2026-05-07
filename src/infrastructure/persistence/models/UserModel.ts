import mongoose from "mongoose";

export type UserRole = "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["ADMIN", "CREW", "COMPLIANCE_VIEWER"] as const, required: true },
    name: { type: String, required: true, trim: true },
    shipIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Ship" }],
  },
  { timestamps: true }
);

export const UserModel = mongoose.model("User", userSchema);
