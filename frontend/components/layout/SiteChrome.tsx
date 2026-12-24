"use client";

import { usePathname } from "next/navigation";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";

/** Public site chrome only. The admin is an application shell, not a marketing page. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return <>{children}</>;
  const isCaseStudyDetail = /^\/insights\/case-studies\/[^/]+\/?$/.test(pathname);
  return <><Navigation /><main>{children}</main>{!isCaseStudyDetail && <Footer />}</>;
}
