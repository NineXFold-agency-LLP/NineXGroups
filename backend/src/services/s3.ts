import { v2 as cloudinary } from "cloudinary";
import type { UploadApiOptions } from "cloudinary";
import sharp from "sharp";
import { env } from "../config/env.js";

function configureCloudinary() {
  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) return false;
  cloudinary.config({ cloud_name: env.cloudinaryCloudName, api_key: env.cloudinaryApiKey, api_secret: env.cloudinaryApiSecret, secure: true });
  return true;
}

function uploadBuffer(buffer: Buffer, options: UploadApiOptions) {
  return new Promise<{ secure_url: string; original_filename?: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) reject(error || new Error("Cloudinary upload failed"));
      else resolve(result);
    });
    stream.end(buffer);
  });
}

/** Images are stored only as optimized WebP; PDFs are preserved to prevent document-quality loss. */
export async function uploadAsset(file: Express.Multer.File, prefix: string) {
  if (!configureCloudinary()) throw new Error("Cloudinary is not configured");
  const isPdf = file.mimetype === "application/pdf";
  const safeBaseName = file.originalname.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_") || "asset";
  const body = isPdf ? file.buffer : await sharp(file.buffer).rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 82, smartSubsample: true }).toBuffer();
  const metadata = isPdf ? undefined : await sharp(body).metadata();
  const fileName = `${safeBaseName}.${isPdf ? "pdf" : "webp"}`;
  const publicId = `${prefix}/${Date.now()}-${safeBaseName}`;
  const result = await uploadBuffer(body, isPdf
    ? { resource_type: "raw", public_id: `${publicId}.pdf`, use_filename: false }
    : { resource_type: "image", public_id: publicId, format: "webp", overwrite: false });
  return { url: result.secure_url, fileName, width: metadata?.width, height: metadata?.height, aspectRatio: metadata?.width && metadata?.height ? metadata.width / metadata.height : undefined };
}
