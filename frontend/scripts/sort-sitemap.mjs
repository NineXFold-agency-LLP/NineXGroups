import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// next-sitemap emits one <url> element per line; sort without changing its XML.
const path = join(process.cwd(), "public", "sitemap.xml");
const xml = readFileSync(path, "utf8");
const entries = xml.match(/<url>[^\n]*<\/url>/g) || [];
if (!entries.length) throw new Error("No sitemap URLs found; refusing to rewrite the sitemap.");
const sorted = [...entries].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
let index = 0;
const result = xml.replace(/<url>[^\n]*<\/url>/g, () => sorted[index++]);
if (result !== xml) writeFileSync(path, result, "utf8");
