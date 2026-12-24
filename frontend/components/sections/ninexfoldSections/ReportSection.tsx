"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import type { CaseStudy, CaseStudyListResponse } from "@/types/case-study";

function CaseStudyCard({ study }: { study: CaseStudy }) {
  const image = study.thumbnailType === "text" ? undefined : study.cardImage || study.coverImage;
  return <motion.div className="w-full max-w-[300px] mx-auto" whileHover={{ scale: 1.03 }} transition={{ duration: 0.3 }}>
    <Link href={`/insights/case-studies/${encodeURIComponent(study.slug)}`} aria-label={`View ${study.title}`} className={`relative group block w-full overflow-hidden bg-[#050816] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1959FA] focus-visible:ring-offset-2 ${image?.url ? "" : "h-[420px]"}`}>
      {image?.url && <img src={image.url} alt="" loading="lazy" className="block h-auto w-full transition-transform duration-700 group-hover:scale-105" />}
      {!image?.url && <div className="absolute inset-0 p-5 flex flex-col justify-end transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0"><p className="text-[11px] text-white/60 font-medium tracking-[0.08em] mb-2">{study.industry || "CASE STUDY"}</p><h3 className="text-[18px] font-semibold leading-[1.3] tracking-[-0.01em] text-white">{study.thumbnailText || study.title}</h3></div>}
      <div className="absolute inset-0 bg-[#050816] p-5 flex flex-col justify-between opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"><div><p className="text-[11px] text-white/60 font-medium tracking-[0.08em] mb-3">{study.industry || "CASE STUDY"}</p><h3 className="text-[18px] font-semibold leading-[1.3] tracking-[-0.01em] text-white mb-3">{study.title}</h3>{study.excerpt && <p className="text-[14px] text-white/70 leading-[1.65]">{study.excerpt}</p>}</div><span className="self-end text-white/70 font-medium text-[13px]">View case study →</span></div>
    </Link>
  </motion.div>;
}

export default function ReportSection() {
  const [studies, setStudies] = useState<CaseStudy[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    let cancelled = false;
    apiFetch<CaseStudyListResponse>("/api/case-studies").then((data) => {
      if (!cancelled) { setStudies(data.studies.slice(0, 4)); setStatus("ready"); }
    }).catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; };
  }, []);
  return <section aria-label="Case studies" className="w-full bg-white py-8 md:py-12">
    <div className="section-container">
      <div className="mb-5 flex justify-end"><Link href="/insights/case-studies" className="text-sm font-semibold text-[#1959FA] transition-colors hover:text-[#1045c9] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1959FA]">View more case studies →</Link></div>
      {status === "loading" ? <p className="py-8 text-center text-slate-500">Loading case studies...</p> : status === "error" ? <p className="py-8 text-center text-slate-500">Case studies are currently unavailable.</p> : studies.length ? <div className="grid grid-cols-1 items-start sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">{studies.map((study) => <CaseStudyCard key={study.slug} study={study} />)}</div> : <p className="py-8 text-center text-slate-500">No case studies available yet.</p>}
    </div>
  </section>;
}
