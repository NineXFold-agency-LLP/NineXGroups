import type { CaseStudy } from "@/types/case-study";

export default function CaseStudyArticle({ study }: { study: CaseStudy }) {
  return <article className="bg-white text-[#0a1633]">
    <header className="bg-[#071b48] px-5 py-16 text-white sm:px-10 sm:py-24"><div className="mx-auto max-w-5xl"><p className="text-sm font-semibold uppercase tracking-widest text-[#8fd6ff]">{study.industry}</p><h1 className="mt-5 max-w-4xl text-3xl font-semibold leading-tight sm:text-5xl">{study.title}</h1>{study.excerpt && <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/85">{study.excerpt}</p>}</div></header>
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-10 sm:py-20">{study.sections.map((section, index) => <section key={index} className="border-b border-slate-200 py-10 first:pt-0 last:border-0"><h2 className="text-2xl font-semibold sm:text-3xl">{section.heading}</h2>{section.body && <p className="mt-5 whitespace-pre-line text-base leading-8 text-slate-700 sm:text-lg">{section.body}</p>}{section.bullets?.length ? <ul className="mt-5 list-disc space-y-2 pl-6 text-slate-700">{section.bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}</ul> : null}{section.image?.url && <img src={section.image.url} alt={section.image.alt || section.heading} className="mt-8 h-auto max-w-full" />}</section>)}</div>
  </article>;
}
