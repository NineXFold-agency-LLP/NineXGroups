"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CaseStudy, CaseStudyListResponse, CaseStudyPageSettings } from "@/types/case-study";

const defaults: CaseStudyPageSettings = { eyebrow: "Insights · Case Studies", headline: "Case Studies", description: "Find our latest work and collaborations." };

export default function CaseStudyListing() {
  const [data, setData] = useState<CaseStudyListResponse>({ studies: [], filters: { industries: [], topics: [] } });
  const [settings, setSettings] = useState(defaults);
  const [industry, setIndustry] = useState(""); const [topic, setTopic] = useState(""); const [visible, setVisible] = useState(9); const [loading, setLoading] = useState(true);
  useEffect(() => { Promise.all([apiFetch<CaseStudyListResponse>("/api/case-studies"), apiFetch<CaseStudyPageSettings>("/api/case-studies/settings")]).then(([studies, page]) => { setData(studies); setSettings({ eyebrow: page.eyebrow || defaults.eyebrow, headline: page.headline || defaults.headline, description: page.description || defaults.description, seo: page.seo }); }).catch(() => undefined).finally(() => setLoading(false)); }, []);
  const studies = useMemo(() => data.studies.filter((study) => (!industry || study.industry === industry) && (!topic || study.topics.includes(topic))), [data.studies, industry, topic]);
  return <main className="case-study-page overflow-x-hidden bg-[#f6f4ee] text-[#0a1633]">
    <section className="mx-auto max-w-[1780px] px-5 pb-12 pt-20 sm:px-8 sm:pt-28 lg:px-16">
      <div className="case-reveal flex items-center gap-3"><span className="h-2 w-2 bg-[#1959FA]" /><span className="text-[11px] font-semibold uppercase tracking-[.28em] text-[#0a1633]/70">{settings.eyebrow}</span></div>
      <h1 className="case-reveal case-reveal-delay-1 mt-10 max-w-[16ch] text-[44px] font-medium leading-[.98] tracking-[-.045em] sm:text-[62px] lg:text-[78px]">{settings.headline}</h1>
      <p className="case-reveal case-reveal-delay-2 mt-10 max-w-[640px] text-[18px] leading-[1.55] text-[#0a1633]/75 sm:text-[23px]">{settings.description}</p>
      <div className="case-reveal case-reveal-delay-3 mt-16 flex flex-col gap-4 sm:flex-row sm:justify-end"><Filter label="Industry" value={industry} options={data.filters.industries} onChange={(value) => { setIndustry(value); setVisible(9); }} /><Filter label="Topic" value={topic} options={data.filters.topics} onChange={(value) => { setTopic(value); setVisible(9); }} /></div>
    </section>
    <section className="mx-auto max-w-[1780px] px-5 pb-24 sm:px-8 lg:px-16">
      {loading ? <p className="py-24 text-center text-[#0a1633]/60">Loading case studies…</p> : studies.length ? <div className="case-study-grid">{studies.slice(0, visible).map((study, index) => <CaseStudyCard key={study.slug} study={study} index={index} />)}</div> : <div className="py-24 text-center text-[#0a1633]/60">No published case studies match these filters.</div>}
      {studies.length > visible && <div className="mt-12 text-center"><button type="button" onClick={() => setVisible((current) => current + 9)} className="border border-[#0a1633] px-10 py-4 text-sm font-semibold uppercase tracking-[.12em] transition-colors hover:bg-[#0a1633] hover:text-white">Load more</button></div>}
    </section>
  </main>;
}

function CaseStudyCard({ study, index }: { study: CaseStudy; index: number }) {
  const image = study.cardImage || study.coverImage;
  const imageLed = Boolean(image);
  const ratio = image?.aspectRatio || 1;
  const shape = ratio >= 1.35 ? "landscape" : ratio <= .8 ? "portrait" : "square";
  const featured = imageLed && (study.featured || index % 5 === 4);
  return <Link href={`/insights/case-studies/${study.slug}`} className={`case-study-card case-study-card-${shape} case-reveal group ${featured ? "case-study-card-featured" : ""}`} style={{ animationDelay: `${Math.min(index * 70, 420)}ms` }}>
    {imageLed && image && <Image src={image.url} alt={image.alt || study.title} fill unoptimized className="case-study-card-image" sizes="(max-width: 768px) 100vw, 66vw" />}
    <div className={`case-study-card-overlay ${imageLed ? "case-study-card-overlay-image" : ""}`} />
    <div className="relative z-10 flex items-start justify-between gap-6"><p className={`text-[11px] font-semibold uppercase tracking-[.22em] ${imageLed ? "text-[#0a1633]/70" : "text-[#0a1633]/65"}`}>{study.industry}</p><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-[#0a1633]/35 text-[#0a1633] transition-all duration-500 group-hover:rotate-45 group-hover:bg-[#0a1633] group-hover:text-white"><ArrowUpRight size={19} /></span></div>
    {!imageLed && <div className="relative z-10 mt-auto">{study.primaryResult && <div className="mb-6 flex items-end gap-3 text-[#1959FA]"><strong className="text-5xl font-semibold leading-none tracking-[-.06em] sm:text-6xl">{study.primaryResult.value}</strong><span className="mb-1 max-w-[140px] text-xs leading-tight text-[#0a1633]/65">{study.primaryResult.label}</span></div>}<p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-[#0a1633]/55">{study.clientDescriptor || study.clientName}</p><h2 className="max-w-[18ch] text-[27px] font-semibold leading-[1.05] tracking-[-.04em] text-[#0a1633] sm:text-[34px]">{study.title}</h2></div>}
  </Link>;
}

function Filter({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) { const all = label === "Industry" ? "All Industries" : "All Topics"; return <label className="relative block w-full sm:w-[250px]"><span className="sr-only">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none border border-[#0a1633]/35 bg-transparent px-6 py-5 text-xs font-semibold uppercase tracking-[.17em] outline-none transition-colors hover:border-[#0a1633]"><option value="">{all}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select><ChevronDown className="pointer-events-none absolute right-5 top-5 h-4 w-4" /></label>; }
