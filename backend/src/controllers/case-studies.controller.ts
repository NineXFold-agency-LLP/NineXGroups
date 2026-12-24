import type { Request, Response } from "express";
import { z } from "zod";
import { CaseStudy } from "../models/CaseStudy.js";
import { CaseStudyPageSettings } from "../models/CaseStudyPageSettings.js";

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const imagePayload = z.object({ url: z.string(), alt: z.string().optional(), width: z.number().positive().optional(), height: z.number().positive().optional(), aspectRatio: z.number().positive().optional() });
const payload = z.object({ title: z.string().min(3), slug: z.string().optional(), thumbnailType: z.enum(["image", "text"]).optional(), thumbnailText: z.string().optional(), excerpt: z.string().optional(), clientName: z.string().optional(), clientDescriptor: z.string().optional(), industry: z.string().min(1), topics: z.array(z.string()).optional(), serviceTags: z.array(z.string()).optional(), coverImage: imagePayload.optional(), cardImage: imagePayload.optional(), heroPattern: z.string().optional(), primaryResult: z.object({ value: z.string(), label: z.string() }).optional(), results: z.array(z.object({ value: z.string(), label: z.string() })).optional(), overview: z.string().optional(), sections: z.array(z.object({ heading: z.string(), body: z.string().optional(), bullets: z.array(z.string()).optional(), image: imagePayload.optional(), theme: z.enum(["light", "dark"]).optional(), reverse: z.boolean().optional() })).optional(), contentBlocks: z.array(z.unknown()).optional(), pdf: z.object({ url: z.string(), fileName: z.string().optional(), label: z.string().optional() }).optional(), featured: z.boolean().optional(), displayOrder: z.number().int().optional(), published: z.boolean().optional(), seo: z.object({ title: z.string().optional(), description: z.string().optional(), ogImage: z.string().optional() }).optional() });

export async function publicList(req: Request, res: Response) {
  const query: Record<string, unknown> = { published: true };
  if (typeof req.query.industry === "string" && req.query.industry) query.industry = req.query.industry;
  if (typeof req.query.topic === "string" && req.query.topic) query.topics = req.query.topic;
  const studies = await CaseStudy.find(query).sort({ featured: -1, displayOrder: 1, createdAt: -1 }).lean();
  const all = await CaseStudy.find({ published: true }).select("industry topics").lean();
  res.json({ studies, filters: { industries: [...new Set(all.map((x) => x.industry).filter(Boolean))].sort(), topics: [...new Set(all.flatMap((x) => x.topics || []))].sort() } });
}
export async function publicDetail(req: Request, res: Response) { const study = await CaseStudy.findOne({ slug: req.params.slug, published: true }).lean(); if (!study) return res.status(404).json({ error: "Case study not found" }); res.json(study); }
export async function publicSettings(_req: Request, res: Response) { const settings = await CaseStudyPageSettings.findOneAndUpdate({ key: "case-studies" }, { $setOnInsert: { key: "case-studies" } }, { new: true, upsert: true }).lean(); res.json(settings); }
export async function adminList(_req: Request, res: Response) { res.json(await CaseStudy.find().sort({ updatedAt: -1 }).lean()); }
export async function adminGet(req: Request, res: Response) { const study = await CaseStudy.findOne({ slug: req.params.slug }).lean(); if (!study) return res.status(404).json({ error: "Case study not found" }); res.json(study); }
export async function create(req: Request, res: Response) { const input = payload.parse(req.body); const slug = slugify(input.slug || input.title); const study = await CaseStudy.create({ ...input, slug }); res.status(201).json(study); }
export async function update(req: Request, res: Response) { const input = payload.partial().parse(req.body); const update = { ...input, ...(input.slug ? { slug: slugify(input.slug) } : {}) }; const study = await CaseStudy.findOneAndUpdate({ slug: req.params.slug }, update, { new: true, runValidators: true }); if (!study) return res.status(404).json({ error: "Case study not found" }); res.json(study); }
export async function remove(req: Request, res: Response) { const study = await CaseStudy.findOneAndDelete({ slug: req.params.slug }); if (!study) return res.status(404).json({ error: "Case study not found" }); res.status(204).end(); }
export async function adminSettingsGet(_req: Request, res: Response) { return publicSettings(_req, res); }
export async function adminSettingsPut(req: Request, res: Response) { const input = z.object({ eyebrow: z.string().optional(), headline: z.string().min(1).optional(), description: z.string().optional(), seo: z.object({ title: z.string().optional(), description: z.string().optional(), ogImage: z.string().optional() }).optional() }).parse(req.body); const settings = await CaseStudyPageSettings.findOneAndUpdate({ key: "case-studies" }, input, { new: true, upsert: true, runValidators: true }); res.json(settings); }
