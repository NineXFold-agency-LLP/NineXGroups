"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CaseStudy } from "@/types/case-study";
import PdfPages from "./PdfPages";

export default function CaseStudyDetail({ slug }: { slug: string }) {
  const [study, setStudy] = useState<CaseStudy | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { apiFetch<CaseStudy>(`/api/case-studies/${slug}`).then(setStudy).catch(() => setFailed(true)); }, [slug]);
  if (failed) return <main className="grid min-h-[60vh] place-items-center"><p>Case study not found.</p></main>;
  if (!study) return <main className="grid min-h-[60vh] place-items-center"><p>Loading case study...</p></main>;
  return <main className="bg-[#f6f4ee] text-[#0a1633]">
    <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8"><Link href="/insights/case-studies" className="inline-flex items-center gap-2 text-sm font-semibold"><ArrowLeft size={18} /> All case studies</Link>
      {study.pdf?.url && <a href={study.pdf.url} target="_blank" rel="noreferrer" download={study.pdf.fileName || true} className="inline-flex items-center gap-2 rounded-md bg-[#1959FA] px-5 py-3 text-sm font-semibold text-white"><Download size={18} /> Download PDF</a>}</div>
    <h1 className="sr-only">{study.title}</h1>
    {study.pdf?.url ? <PdfPages url={study.pdf.url} /> : <p>PDF is not available.</p>}
  </main>;
}
