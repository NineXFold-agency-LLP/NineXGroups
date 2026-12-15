import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { AdminUser } from "../models/AdminUser.js";
import { env, requireEnv } from "../config/env.js";
import type { AuthRequest } from "../middleware/auth.js";

const credentials = z.object({ email: z.string().email(), password: z.string().min(8) });
const cookieOptions = { httpOnly: true, secure: env.nodeEnv === "production", sameSite: "lax" as const, maxAge: 1000 * 60 * 60 * 8, path: "/" };

export async function login(req: Request, res: Response) {
  const { email, password } = credentials.parse(req.body);
  const admin = await AdminUser.findOne({ email: email.toLowerCase() });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) return res.status(401).json({ error: "Invalid email or password" });
  const token = jwt.sign({ id: admin.id, email: admin.email }, requireEnv("jwtSecret"), { expiresIn: "8h" });
  res.cookie("ninex_admin_token", token, cookieOptions).json({ admin: { id: admin.id, email: admin.email, name: admin.name } });
}

export function logout(_req: Request, res: Response) { res.clearCookie("ninex_admin_token", { path: "/" }).status(204).end(); }
export async function me(req: AuthRequest, res: Response) { const admin = await AdminUser.findById(req.admin?.id).select("email name"); if (!admin) return res.status(401).json({ error: "Authentication required" }); res.json({ admin }); }
