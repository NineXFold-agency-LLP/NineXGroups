import { Schema, model } from "mongoose";

const imageSchema = new Schema({ url: String, alt: { type: String, default: "" }, width: Number, height: Number, aspectRatio: Number }, { _id: false });
const resultSchema = new Schema({ value: { type: String, required: true }, label: { type: String, required: true } }, { _id: false });
const sectionSchema = new Schema({ heading: { type: String, required: true }, body: { type: String, default: "" }, bullets: { type: [String], default: [] }, image: imageSchema, theme: { type: String, enum: ["light", "dark"], default: "light" }, reverse: { type: Boolean, default: false } }, { _id: false });
const seoSchema = new Schema({ title: String, description: String, ogImage: String }, { _id: false });

const caseStudySchema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  excerpt: { type: String, default: "" },
  clientName: { type: String, default: "" },
  clientDescriptor: { type: String, default: "" },
  industry: { type: String, required: true, trim: true },
  topics: { type: [String], default: [] },
  serviceTags: { type: [String], default: [] },
  coverImage: imageSchema,
  cardImage: imageSchema,
  thumbnailType: { type: String, enum: ["image", "text"], default: "image" },
  thumbnailText: { type: String, default: "" },
  heroPattern: { type: String, default: "" },
  primaryResult: resultSchema,
  results: { type: [resultSchema], default: [] },
  overview: { type: String, default: "" },
  sections: { type: [sectionSchema], default: [] },
  contentBlocks: { type: [Schema.Types.Mixed], default: [] },
  pdf: { url: String, fileName: String, label: { type: String, default: "Download PDF" } },
  featured: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
  published: { type: Boolean, default: false },
  seo: seoSchema,
}, { timestamps: true });

caseStudySchema.index({ published: 1, displayOrder: 1, createdAt: -1 });
export const CaseStudy = model("CaseStudy", caseStudySchema);
