import type { Metadata } from "next";
import CaseStudyListing from "@/components/case-studies/CaseStudyListing";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const fallback = { title: "Case Studies | NineX Group", description: "Explore NineX Group client outcomes, challenges, and solutions." };
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const response = await fetch(`${baseUrl}/api/case-studies/settings`, { cache: "no-store" });
    if (!response.ok) return { ...fallback, alternates: { canonical: "/insights/case-studies" } };
    const settings = await response.json() as { headline?: string; seo?: { title?: string; description?: string; ogImage?: string } };
    return { title: settings.seo?.title || settings.headline || fallback.title, description: settings.seo?.description || fallback.description, openGraph: settings.seo?.ogImage ? { images: [settings.seo.ogImage] } : undefined, alternates: { canonical: "/insights/case-studies" } };
  } catch { return { ...fallback, alternates: { canonical: "/insights/case-studies" } }; }
}

export default function Page() { return <CaseStudyListing />; }
