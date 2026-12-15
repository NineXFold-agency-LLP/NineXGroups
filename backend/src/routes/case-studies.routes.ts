import { Router } from "express";
import multer from "multer";
import { adminGet, adminList, adminSettingsGet, adminSettingsPut, create, publicDetail, publicList, publicSettings, remove, update } from "../controllers/case-studies.controller.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadAsset } from "../services/s3.js";

const acceptedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf"]);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 }, fileFilter: (_req, file, cb) => cb(null, acceptedTypes.has(file.mimetype)) });
export const publicCaseStudiesRouter = Router();
publicCaseStudiesRouter.get("/settings", publicSettings); publicCaseStudiesRouter.get("/:slug", publicDetail); publicCaseStudiesRouter.get("/", publicList);

export const adminCaseStudiesRouter = Router();
adminCaseStudiesRouter.use(requireAdmin);
adminCaseStudiesRouter.get("/page-settings", adminSettingsGet); adminCaseStudiesRouter.put("/page-settings", adminSettingsPut);
adminCaseStudiesRouter.post("/uploads", upload.single("file"), async (req, res, next) => { try { if (!req.file) return res.status(400).json({ error: "File is required" }); const result = await uploadAsset(req.file, "case-studies/assets"); res.status(201).json(result); } catch (error) { next(error); } });
adminCaseStudiesRouter.get("/:slug", adminGet); adminCaseStudiesRouter.put("/:slug", update); adminCaseStudiesRouter.delete("/:slug", remove); adminCaseStudiesRouter.get("/", adminList); adminCaseStudiesRouter.post("/", create);
