import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);
  if (err instanceof ZodError) return res.status(400).json({ error: "Invalid request", details: err.flatten() });
  if (typeof err === "object" && err && "code" in err && (err as { code?: number }).code === 11000) return res.status(409).json({ error: "A record with that slug already exists" });
  return res.status(500).json({ error: "Internal server error" });
}
