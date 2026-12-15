import { Schema, model } from "mongoose";

const adminUserSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true, default: "Admin" },
  role: { type: String, enum: ["admin"], default: "admin" },
}, { timestamps: true });

export const AdminUser = model("AdminUser", adminUserSchema);
