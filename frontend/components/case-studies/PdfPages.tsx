"use client";

import { useEffect, useRef, useState } from "react";

export default function PdfPages({ url }: { url: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    setError(false);
    setLoading(true);
    async function render() {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        const task = pdfjs.getDocument({ url });
        cleanup = () => { void task.destroy(); };
        const pdf = await task.promise;
        if (cancelled || !container.current) return;
        const host = container.current;
        const pages = document.createDocumentFragment();
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          if (cancelled) return;
          const viewport = page.getViewport({ scale: 1 });
          const scale = Math.min(2, 1600 / viewport.width);
          const scaled = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(scaled.width);
          canvas.height = Math.ceil(scaled.height);
          canvas.style.width = "100%";
          canvas.style.height = "auto";
          canvas.style.display = "block";
          canvas.setAttribute("aria-label", `PDF page ${i} of ${pdf.numPages}`);
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas unavailable");
          await page.render({ canvas, canvasContext: context, viewport: scaled }).promise;
          pages.appendChild(canvas);
        }
        if (!cancelled) { host.replaceChildren(pages); setLoading(false); }
      } catch {
        if (!cancelled) { setError(true); setLoading(false); }
      }
    }
    void render();
    return () => { cancelled = true; cleanup?.(); };
  }, [url]);

  return <div>{loading && <p className="py-12 text-center text-slate-600">Loading document...</p>}{error && <p className="py-12 text-center text-slate-600">Unable to display this PDF. <a className="text-[#1959FA] underline" href={url} target="_blank" rel="noreferrer">Open the PDF</a>.</p>}<div ref={container} className="w-full" /></div>;
}
