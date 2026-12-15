import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error.js";
import { authRouter } from "./routes/auth.routes.js";
import { adminCaseStudiesRouter, publicCaseStudiesRouter } from "./routes/case-studies.routes.js";

export const app = express();
app.use(cors({ origin: env.frontendUrl, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/case-studies", publicCaseStudiesRouter);
app.use("/api/admin/case-studies", adminCaseStudiesRouter);
app.use(errorHandler);
