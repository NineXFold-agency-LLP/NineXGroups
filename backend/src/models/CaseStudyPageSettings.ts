import { Schema, model } from "mongoose";

const schema = new Schema({
  key: { type: String, unique: true, default: "case-studies" },
  eyebrow: { type: String, default: "Insights · Case Studies" },
  headline: { type: String, default: "Case Studies" },
  description: { type: String, default: "Find our latest work and collaborations." },
  seo: { title: String, description: String, ogImage: String },
}, { timestamps: true });

export const CaseStudyPageSettings = model("CaseStudyPageSettings", schema);
