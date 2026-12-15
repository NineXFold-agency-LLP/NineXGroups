import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { requireEnv } from "../config/env.js";

export type AuthRequest = Request & { admin?: { id: string; email: string } };

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.ninex_admin_token;
  if (!token) return res.status(401).json({ error: "Authentication required" });
  try {
    req.admin = jwt.verify(token, requireEnv("jwtSecret")) as { id: string; email: string };
    next();
  } catch {
    return res.status(401).json({ error: "Session expired or invalid" });
  }
}
