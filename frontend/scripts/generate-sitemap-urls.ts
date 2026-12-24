/**
 * Build-time script: fetches dynamic routes (blogs, industries, jobs) and writes
 * URLs for next-sitemap. Run before next-sitemap in postbuild.
 */
import { writeFileSync } from "fs";
import { join } from "path";
import { getBlogsFromS3 } from "../lib/s3-blogs";
import { loadEnvConfig } from "@next/env";
import { industriesData } from "../data/industries";

interface SitemapEntry {
  loc: string; // path e.g. /blogs/my-post (next-sitemap prepends siteUrl)
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
}

async function main() {
  loadEnvConfig(process.cwd());
  const entries: SitemapEntry[] = [];

  // Industries (static data)
  for (const industry of industriesData) {
    entries.push({
      loc: `/industries/${industry.slug}`,
      changefreq: "monthly",
      priority: 0.8,
    });
  }

  // Blogs (from S3; may be empty if env not set at build time)
  try {
    const blogs = await getBlogsFromS3();
    const published = blogs.filter((b) => b.published);
    for (const post of published) {
      entries.push({
        loc: `/blogs/${post.slug}`,
        lastmod: post.updatedAt,
        changefreq: "weekly",
        priority: 0.7,
      });
    }
  } catch {
    // S3 may not be available at build time
  }

  // There is currently no public job-detail page in this application.
  // Only the public API is available, so job URLs must not be invented here.

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/api/case-studies`, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      const data = await response.json() as { studies?: Array<{ slug?: string; updatedAt?: string }> };
      if (!Array.isArray(data.studies)) throw new Error("Invalid case study response");
      for (const study of data.studies) {
        if (study.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(study.slug)) entries.push({
          loc: `/insights/case-studies/${study.slug}`,
          lastmod: study.updatedAt,
          changefreq: "monthly",
          priority: 0.7,
        });
      }
    } catch (error) {
      console.warn("Could not load published case studies for sitemap:", error instanceof Error ? error.message : error);
    }
  } else {
    console.warn("NEXT_PUBLIC_API_URL is not set; case study detail URLs are omitted from the sitemap.");
  }

  entries.sort((a, b) => a.loc < b.loc ? -1 : a.loc > b.loc ? 1 : 0);

  const outPath = join(process.cwd(), ".sitemap-urls.json");
  writeFileSync(outPath, JSON.stringify(entries, null, 0), "utf-8");
  console.log("Wrote", entries.length, "dynamic URLs to", outPath);
}

main().catch((err) => {
  console.error("generate-sitemap-urls failed:", err);
  process.exit(1);
});
