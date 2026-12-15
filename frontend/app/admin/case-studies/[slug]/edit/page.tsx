"use client";
import { useEffect, useState } from "react";
import AdminHeader from "@/components/admin/layout/AdminHeader";
import CaseStudyForm from "@/components/admin/case-studies/CaseStudyForm";
import { apiFetch } from "@/lib/api";
import type { CaseStudy } from "@/types/case-study";
export default function Page({ params }: { params: Promise<{ slug: string }> }) { const [study, setStudy] = useState<CaseStudy | null>(null); useEffect(() => { params.then(({ slug }) => apiFetch<CaseStudy>(`/api/admin/case-studies/${slug}`).then(setStudy)); }, [params]); return <><AdminHeader title="Edit Case Study" />{study ? <CaseStudyForm initial={study} /> : <p className="p-8">Loading…</p>}</> }
