import type { BlogContentBlock } from "./blog";

export interface CaseStudyImage { url: string; alt?: string; width?: number; height?: number; aspectRatio?: number }
export interface CaseStudyResult { value: string; label: string }
export interface CaseStudySection { heading: string; body?: string; bullets?: string[]; image?: CaseStudyImage; theme?: "light" | "dark"; reverse?: boolean }
export interface CaseStudySeo { title?: string; description?: string; ogImage?: string }
export interface CaseStudy {
  _id?: string; title: string; slug: string; excerpt: string; clientName: string; clientDescriptor: string; industry: string;
  topics: string[]; serviceTags: string[]; coverImage?: CaseStudyImage; cardImage?: CaseStudyImage; heroPattern?: string;
  primaryResult?: CaseStudyResult; results: CaseStudyResult[]; overview: string; sections: CaseStudySection[]; contentBlocks: BlogContentBlock[];
  thumbnailType?: "image" | "text"; thumbnailText?: string;
  pdf?: { url: string; fileName?: string; label?: string }; featured: boolean; displayOrder: number; published: boolean; seo?: CaseStudySeo;
  createdAt?: string; updatedAt?: string;
}
export interface CaseStudyPageSettings { eyebrow: string; headline: string; description: string; seo?: CaseStudySeo }
export interface CaseStudyListResponse { studies: CaseStudy[]; filters: { industries: string[]; topics: string[] } }
