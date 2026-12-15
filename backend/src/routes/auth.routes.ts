import { Router } from "express";
import { login, logout, me } from "../controllers/auth.controller.js";
import { requireAdmin } from "../middleware/auth.js";
export const authRouter = Router();
authRouter.post("/login", login); authRouter.post("/logout", logout); authRouter.get("/me", requireAdmin, me);
