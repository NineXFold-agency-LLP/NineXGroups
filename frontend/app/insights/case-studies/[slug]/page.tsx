import type { Metadata } from "next";
import CaseStudyDetail from "@/components/case-studies/CaseStudyDetail";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const fallback = { title: "Case Study | NineX Group", description: "Explore a NineX Group case study." };
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const response = await fetch(`${baseUrl}/api/case-studies/${slug}`, { cache: "no-store" });
    if (!response.ok) return { ...fallback, alternates: { canonical: `/insights/case-studies/${slug}` } };
    const study = await response.json() as { title: string; excerpt?: string; seo?: { title?: string; description?: string; ogImage?: string }; coverImage?: { url?: string } };
    const title = study.seo?.title || study.title;
    const description = study.seo?.description || study.excerpt || fallback.description;
    const ogImage = study.seo?.ogImage || study.coverImage?.url;
    return { title, description, openGraph: { title, description, images: ogImage ? [ogImage] : undefined }, alternates: { canonical: `/insights/case-studies/${slug}` } };
  } catch { return { ...fallback, alternates: { canonical: `/insights/case-studies/${slug}` } }; }
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CaseStudyDetail slug={slug} />;
}
