import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowDownToLine,
  ArrowUpRight,
  FileText,
  Maximize,
  Minimize,
  Minus,
  Plus,
} from "lucide-react";
import { name, resume } from "@/data/profile";
import ResumeContent from "./ResumeContent";

export default function Resume() {
  const viewer = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<"reader" | "pdf">("reader");
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const onChange = () =>
      setExpanded(document.fullscreenElement === viewer.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  return (
    <section
      ref={viewer}
      className={`resume-view ${expanded ? "resume-expanded" : ""}`}
      aria-labelledby="resume-title"
    >
      <div className="resume-toolbar">
        <span className="document-icon" aria-hidden="true">
          <FileText size={22} />
        </span>
        <div className="resume-title">
          <h2 id="resume-title">{name}</h2>
          <p>Résumé</p>
        </div>
        <div className="resume-actions">
          <button
            aria-pressed={mode === "reader"}
            onClick={() => setMode("reader")}
          >
            Reader
          </button>
          <button aria-pressed={mode === "pdf"} onClick={() => setMode("pdf")}>
            PDF preview
          </button>
          <a
            href={resume.url}
            target="_blank"
            rel="noopener"
            aria-label="Open résumé PDF in a new tab"
          >
            <ArrowUpRight size={16} /> Open PDF
          </a>
          <a
            href={resume.url}
            download={resume.download}
            className="resume-download"
          >
            <ArrowDownToLine size={16} /> Download
          </a>
          <button
            aria-label={expanded ? "Exit full screen" : "Full screen"}
            onClick={async () => {
              if (expanded) {
                if (document.fullscreenElement === viewer.current)
                  await document.exitFullscreen().catch(() => {});
                setExpanded(false);
              } else {
                setExpanded(true);
                await viewer.current?.requestFullscreen?.().catch(() => {});
              }
            }}
          >
            {expanded ? <Minimize size={16} /> : <Maximize size={16} />}
          </button>
        </div>
      </div>
      {mode === "pdf" && (
        <div className="pdf-controls">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
            aria-label="Previous page"
          >
            ←
          </button>
          <span aria-live="polite">
            {page + 1} / {resume.pages.length}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page + 1 >= resume.pages.length}
            aria-label="Next page"
          >
            →
          </button>
          <button
            aria-label="Zoom out"
            disabled={zoom <= 50}
            onClick={() => setZoom(zoom - 25)}
          >
            <Minus size={15} />
          </button>
          <button aria-label="Reset zoom" onClick={() => setZoom(100)}>
            {zoom}%
          </button>
          <button
            aria-label="Zoom in"
            disabled={zoom >= 200}
            onClick={() => setZoom(zoom + 25)}
          >
            <Plus size={15} />
          </button>
        </div>
      )}
      <div
        className="resume-paper"
        tabIndex={0}
        role="region"
        aria-label="Résumé details"
      >
        {mode === "reader" ? (
          <ResumeContent />
        ) : (
          <Image
            className="pdf-page"
            width={1600}
            height={2071}
            src={resume.pages[page]}
            sizes="(max-width: 740px) 94vw, 740px"
            style={{ width: `${zoom * 0.88}%` }}
            alt={`Résumé page ${page + 1} of ${resume.pages.length}`}
          />
        )}
      </div>
    </section>
  );
}
