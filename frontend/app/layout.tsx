import "./globals.css";
import "leaflet/dist/leaflet.css";
import "lenis/dist/lenis.css";

import LenisProvider from "@/components/LenisProvider";
import SiteChrome from "@/components/layout/SiteChrome";

export const metadata = {
  title: "NineXgroup - Business Growth Simplified",
  description:
    "We power branding, technology, operations & global scaling so you can focus on growth.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="pt-16 md:pt-[72px] overflow-x-hidden">
        <LenisProvider>

          <SiteChrome>{children}</SiteChrome>

        </LenisProvider>
      </body>
    </html>
  );
}
