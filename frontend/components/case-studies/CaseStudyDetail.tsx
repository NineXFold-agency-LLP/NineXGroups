"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Download } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CaseStudy } from "@/types/case-study";
import BlogBlockRenderer from "@/components/blogs/BlogBlockRenderer";

export default function CaseStudyDetail({ slug }: { slug: string }) {
  const [study, setStudy] = useState<CaseStudy | null>(null); const [failed, setFailed] = useState(false);
  useEffect(() => { apiFetch<CaseStudy>(`/api/case-studies/${slug}`).then(setStudy).catch(() => setFailed(true)); }, [slug]);
  if (failed) return <main className="grid min-h-[60vh] place-items-center bg-[#f6f4ee]"><p>Case study not found.</p></main>;
  if (!study) return <main className="grid min-h-[60vh] place-items-center bg-[#f6f4ee]"><p>Loading case study…</p></main>;
  return <main className="overflow-hidden bg-[#f6f4ee] text-[#090909]">
    <section className="case-detail-hero relative overflow-hidden border-b border-black/10 px-5 pb-24 pt-16 sm:px-8 sm:pb-32 lg:px-16">
      <div className="case-detail-pattern" /><div className="relative mx-auto max-w-[1780px]">
        <Link href="/insights/case-studies" className="case-reveal inline-flex items-center gap-3 text-sm font-semibold"><ArrowLeft size={18} /> All case studies</Link>
        <p className="case-reveal case-reveal-delay-1 mt-20 text-[12px] font-bold uppercase tracking-[.28em] text-[#1959FA]">{study.industry}</p>
        <h1 className="case-reveal case-reveal-delay-2 mt-8 max-w-[20ch] text-[42px] font-medium leading-[1.02] tracking-[-.045em] sm:text-[56px] lg:text-[72px]">{study.title}</h1>
        {study.excerpt && <p className="case-reveal case-reveal-delay-3 mt-10 max-w-5xl text-[19px] leading-[1.55] text-black/75 sm:text-[25px]">{study.excerpt}</p>}
      </div>
    </section>
    <section className="mx-auto grid max-w-[1780px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[.88fr_1fr] lg:gap-28 lg:px-16 lg:py-28"><h2 className="case-reveal text-[42px] font-medium leading-[1] tracking-[-.04em] sm:text-[56px]">Overview</h2><div className="case-reveal case-reveal-delay-1 text-[17px] leading-[1.65] text-black/75 sm:text-[20px]"><p>{study.overview}</p>{study.primaryResult && <div className="mt-10 border-l-2 border-[#1959FA] pl-7"><strong className="text-5xl font-medium tracking-[-.05em] text-[#1959FA]">{study.primaryResult.value}</strong><p className="mt-2 text-base font-medium">{study.primaryResult.label}</p></div>}</div></section>
    {study.coverImage?.url && <section className="mx-auto max-w-[1780px] px-5 pb-20 sm:px-8 lg:px-16 lg:pb-28"><div className="case-reveal relative aspect-[16/8] overflow-hidden border border-[#0a1633]/10 bg-white"><Image src={study.coverImage.url} alt={study.coverImage.alt || study.title} fill unoptimized sizes="(max-width: 768px) 100vw, 90vw" className="object-contain" /></div></section>}
    {study.sections.map((section, index) => <section key={`${section.heading}-${index}`} className={section.theme === "dark" ? "bg-[#27241e] text-white" : "bg-[#f6f4ee] text-[#090909]"}><div className={`mx-auto grid max-w-[1780px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[.88fr_1fr] lg:gap-28 lg:px-16 lg:py-36 ${section.reverse ? "lg:[&>*:first-child]:order-2" : ""}`}><h2 className="case-reveal text-[50px] font-semibold leading-[.95] tracking-[-.06em] sm:text-7xl">{section.heading}</h2><div className="case-reveal case-reveal-delay-1 text-[18px] leading-[1.65] opacity-90 sm:text-[22px]"><p>{section.body}</p>{section.bullets?.length ? <ul className="mt-9 space-y-5">{section.bullets.map((bullet) => <li key={bullet} className="flex gap-4"><span className="mt-3 h-2 w-2 shrink-0 bg-[#1959FA]" />{bullet}</li>)}</ul> : null}</div>{section.image?.url && <div className="case-reveal relative aspect-[4/3] overflow-hidden lg:col-start-2"><Image src={section.image.url} alt={section.image.alt || section.heading} fill unoptimized className="object-cover" /></div>}</div></section>)}
    {study.results.length ? <section className="bg-[#27241e] text-white"><div className="mx-auto grid max-w-[1780px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[.88fr_1fr] lg:gap-28 lg:px-16 lg:py-36"><h2 className="case-reveal text-[50px] font-semibold leading-[.95] tracking-[-.06em] sm:text-7xl">Business and<br />Community Impact</h2><ul className="case-reveal case-reveal-delay-1 space-y-7 text-[19px] leading-[1.45] sm:text-[23px]">{study.results.map((result) => <li key={`${result.value}-${result.label}`} className="flex gap-4"><span className="mt-3 h-2 w-2 shrink-0 bg-[#1959FA]" /><span><strong className="font-semibold text-[#a9ccff]">{result.value}</strong> {result.label}</span></li>)}</ul></div></section> : null}
    {study.pdf?.url ? (
      <section className="bg-[#07142f] px-5 py-16 text-white sm:px-8 lg:px-16 lg:py-24"><div className="mx-auto grid max-w-[1780px] gap-12 lg:grid-cols-[1fr_.8fr] lg:items-center"><div><p className="text-xs font-semibold uppercase tracking-[.24em] text-white/70">Case study</p><h2 className="mt-5 max-w-[16ch] text-[42px] font-medium leading-[1] tracking-[-.04em] sm:text-[58px]">Explore the full story.</h2></div><div className="bg-white p-8 text-[#0a1633] sm:p-12"><p className="text-sm font-medium text-[#1959FA]">Case Study PDF</p><p className="mt-4 text-2xl font-medium leading-tight">{study.title}</p><a href={study.pdf.url} download className="mt-9 inline-flex items-center gap-3 bg-[#1959FA] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#0a1633]"><Download size={18} />{study.pdf.label || "Download PDF"}</a></div></div></section>
    ) : null}
    {study.contentBlocks.length ? <section className="mx-auto max-w-4xl px-5 py-24 sm:px-8"><BlogBlockRenderer blocks={study.contentBlocks} /></section> : null}
  </main>;
}
