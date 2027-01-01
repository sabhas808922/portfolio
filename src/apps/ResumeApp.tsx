"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download, Printer, Maximize2, Minimize2,
  FileText, Layers, Clock, ExternalLink,
  Briefcase, GraduationCap, Code2, Mail,
  GitBranch, Globe, CheckCircle2,
  ChevronRight, MapPin, Calendar,
} from "lucide-react";
import { portfolioConfig } from "@/config/portfolio";

// ── Types ─────────────────────────────────────────────────────────────────────
type Tab = "pdf" | "summary" | "timeline";

// ── PDF status check ──────────────────────────────────────────────────────────
function usePdfExists(url: string) {
  const [status, setStatus] = useState<"loading" | "ok" | "missing">("loading");
  useEffect(() => {
    fetch(url, { method: "HEAD" })
      .then((r) => setStatus(r.ok ? "ok" : "missing"))
      .catch(() => setStatus("missing"));
  }, [url]);
  return status;
}

// ── Action buttons ────────────────────────────────────────────────────────────
function ActionBar({
  isFullscreen,
  onDownload,
  onPrint,
  onFullscreen,
  pdfOk,
}: {
  isFullscreen: boolean;
  onDownload: () => void;
  onPrint: () => void;
  onFullscreen: () => void;
  pdfOk: boolean;
}) {
  const btnCls =
    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 " +
    "bg-white/8 border border-white/10 text-white/70 hover:bg-white/15 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed";

  return (
    <div className="flex items-center gap-2">
      <button className={btnCls} onClick={onDownload} disabled={!pdfOk} title="Download PDF">
        <Download size={13} /> Download
      </button>
      <button className={btnCls} onClick={onPrint} disabled={!pdfOk} title="Print">
        <Printer size={13} /> Print
      </button>
      <button className={btnCls} onClick={onFullscreen} title="Fullscreen">
        {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
        {isFullscreen ? "Exit" : "Fullscreen"}
      </button>
    </div>
  );
}

// ── PDF View ──────────────────────────────────────────────────────────────────
function PdfView({ url, pdfStatus }: { url: string; pdfStatus: "loading" | "ok" | "missing" }) {
  if (pdfStatus === "loading") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-white/20 border-t-indigo-400 animate-spin" />
        <p className="text-white/40 text-sm">Checking for resume…</p>
      </div>
    );
  }

  if (pdfStatus === "missing") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.2)" }}>
          <CheckCircle2 size={32} style={{ color: "#fbbf24" }} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white mb-2">No resume file found</h3>
          <p className="text-white/50 text-sm leading-relaxed max-w-sm">
            Drop your <code className="px-1 py-0.5 rounded text-xs font-mono bg-white/10 text-white/80">resume.pdf</code> into the{" "}
            <code className="px-1 py-0.5 rounded text-xs font-mono bg-white/10 text-white/80">public/</code> folder, then refresh.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs text-white/40 font-mono" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
          portfolio/<span className="text-indigo-400">public</span>/resume.pdf
        </div>
        <p className="text-white/30 text-xs">
          Use the <span className="text-white/60">Quick Summary</span> and <span className="text-white/60">Timeline</span> tabs in the meantime.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 relative overflow-hidden rounded-xl" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
      {/* Primary: native browser PDF renderer */}
      <object
        data={url}
        type="application/pdf"
        className="w-full h-full"
        aria-label="Resume PDF"
      >
        {/* Fallback for browsers that can't render PDFs inline */}
        <iframe
          src={`${url}#toolbar=1&navpanes=0`}
          className="w-full h-full border-0"
          title="Resume PDF"
        />
      </object>
    </div>
  );
}

// ── Skill pill ────────────────────────────────────────────────────────────────
function SkillPill({ label }: { label: string }) {
  return (
    <span
      className="text-[11px] px-2.5 py-1 rounded-full font-medium"
      style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.2)" }}
    >
      {label}
    </span>
  );
}

// ── Section card ──────────────────────────────────────────────────────────────
function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
      <div className="flex items-center gap-2 mb-4">
        <span style={{ color: "#6366f1" }}>{icon}</span>
        <h3 className="text-sm font-bold text-white uppercase tracking-widest">{title}</h3>
      </div>
      {children}
    </div>
  );
}

// ── Quick Summary view ────────────────────────────────────────────────────────
function QuickSummary() {
  const cfg = portfolioConfig;

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-5">
      {/* Hero */}
      <div className="rounded-2xl p-6 flex flex-col gap-1" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))", border: "1px solid rgba(99,102,241,0.2)" }}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-black text-white">{cfg.name}</h2>
            <p className="text-indigo-300 font-semibold mt-0.5">{cfg.role}</p>
            <p className="text-white/50 text-xs mt-1">{cfg.bio}</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: "rgba(34,197,94,0.15)", color: "#4ade80", border: "1px solid rgba(34,197,94,0.25)" }}>
            <CheckCircle2 size={11} /> Available
          </div>
        </div>
        <div className="flex flex-wrap gap-3 mt-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <a href={`mailto:${cfg.email}`} className="flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition-colors">
            <Mail size={12} />{cfg.email}
          </a>
          <a href={cfg.socials.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition-colors">
            <GitBranch size={12} />GitHub
          </a>
          <a href={cfg.socials.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition-colors">
            <Globe size={12} />LinkedIn
          </a>
        </div>
      </div>

      {/* Skills */}
      <SectionCard title="Technical Skills" icon={<Code2 size={16} />}>
        <div className="space-y-3">
          {cfg.skillCategories.map((cat) => (
            <div key={cat.label}>
              <p className="text-[10px] uppercase tracking-widest text-white/30 mb-1.5">{cat.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {cat.skills.map((s) => <SkillPill key={s} label={s} />)}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Education */}
      <SectionCard title="Education" icon={<GraduationCap size={16} />}>
        {cfg.education.map((edu, i) => (
          <div key={i} className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-white">{edu.degree}</p>
              <p className="text-xs text-white/50 mt-0.5">{edu.institution}</p>
              {edu.gpa && <p className="text-xs text-indigo-400 mt-0.5">GPA: {edu.gpa}</p>}
            </div>
            <span className="text-xs text-white/40 shrink-0 ml-3">{edu.year}</span>
          </div>
        ))}
      </SectionCard>

      {/* Experience */}
      {cfg.experience.length > 0 && (
        <SectionCard title="Experience" icon={<Briefcase size={16} />}>
          <div className="space-y-4">
            {cfg.experience.map((exp) => (
              <div key={exp.id} className="relative pl-3" style={{ borderLeft: "2px solid rgba(99,102,241,0.3)" }}>
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <p className="text-sm font-bold text-white">{exp.role}</p>
                    <p className="text-xs text-indigo-400">{exp.company}</p>
                  </div>
                  <div className="text-right ml-3 shrink-0">
                    <p className="text-[10px] text-white/40">{exp.period}</p>
                    <p className="text-[10px] text-white/30 mt-0.5">{exp.location}</p>
                  </div>
                </div>
                <p className="text-xs text-white/50 leading-relaxed mb-2">{exp.description}</p>
                <div className="flex flex-wrap gap-1">
                  {exp.tech.map((t) => (
                    <span key={t} className="text-[10px] px-1.5 py-0.5 rounded font-mono" style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.45)" }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Projects highlight */}
      <SectionCard title="Key Projects" icon={<Layers size={16} />}>
        <div className="space-y-3">
          {cfg.projects.slice(0, 3).map((proj) => (
            <div key={proj.id} className="flex items-start justify-between group">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{proj.title}</p>
                <p className="text-xs text-white/40 leading-relaxed mt-0.5 line-clamp-2">{proj.description}</p>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {proj.tech.slice(0, 4).map((t) => (
                    <span key={t} className="text-[10px] px-1.5 py-0.5 rounded font-mono" style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.45)" }}>{t}</span>
                  ))}
                </div>
              </div>
              <a href={proj.link} target="_blank" rel="noopener noreferrer" className="ml-3 mt-0.5 text-white/30 hover:text-indigo-400 transition-colors">
                <ExternalLink size={13} />
              </a>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

// ── Timeline view ─────────────────────────────────────────────────────────────
type TimelineEntry = {
  id: string;
  type: "education" | "experience" | "project";
  title: string;
  subtitle: string;
  period: string;
  location?: string;
  description: string;
  tech?: string[];
  color: string;
  icon: React.ReactNode;
};

function TimelineView() {
  const cfg = portfolioConfig;

  const entries: TimelineEntry[] = [
    ...cfg.education.map((e, i) => ({
      id: `edu-${i}`,
      type: "education" as const,
      title: e.degree,
      subtitle: e.institution,
      period: e.year,
      description: e.gpa ? `GPA: ${e.gpa}` : "Bachelor of Technology in Computer Science",
      color: "#10b981",
      icon: <GraduationCap size={14} />,
    })),
    ...cfg.experience.map((e) => ({
      id: e.id,
      type: "experience" as const,
      title: e.role,
      subtitle: e.company,
      period: e.period,
      location: e.location,
      description: e.description,
      tech: e.tech,
      color: "#6366f1",
      icon: <Briefcase size={14} />,
    })),
    ...cfg.projects.map((p) => ({
      id: p.id,
      type: "project" as const,
      title: p.title,
      subtitle: "Personal Project",
      period: "2024",
      description: p.description,
      tech: p.tech,
      color: "#f59e0b",
      icon: <Code2 size={14} />,
    })),
  ];

  const typeLabel: Record<string, string> = {
    education: "Education",
    experience: "Experience",
    project: "Project",
  };

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-6">
      <div className="max-w-2xl mx-auto relative">
        {/* Vertical line */}
        <div className="absolute left-[19px] top-0 bottom-0 w-px" style={{ background: "rgba(255,255,255,0.08)" }} />

        <div className="space-y-6">
          {entries.map((entry, idx) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.3 }}
              className="flex gap-5"
            >
              {/* Dot */}
              <div className="relative shrink-0 w-10 flex justify-center">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center z-10 border-2"
                  style={{
                    background: `${entry.color}18`,
                    borderColor: `${entry.color}40`,
                    color: entry.color,
                  }}
                >
                  {entry.icon}
                </div>
              </div>

              {/* Card */}
              <div
                className="flex-1 rounded-xl p-4 mb-1"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-full uppercase tracking-widest font-bold mb-1 inline-block"
                      style={{ background: `${entry.color}18`, color: entry.color }}
                    >
                      {typeLabel[entry.type]}
                    </span>
                    <h4 className="text-sm font-bold text-white leading-snug">{entry.title}</h4>
                    <p className="text-xs font-medium mt-0.5" style={{ color: entry.color }}>{entry.subtitle}</p>
                  </div>
                  <div className="ml-3 text-right shrink-0">
                    <div className="flex items-center gap-1 text-[10px] text-white/40 justify-end">
                      <Calendar size={9} />{entry.period}
                    </div>
                    {entry.location && (
                      <div className="flex items-center gap-1 text-[10px] text-white/30 mt-0.5 justify-end">
                        <MapPin size={9} />{entry.location}
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-xs text-white/50 leading-relaxed">{entry.description}</p>
                {entry.tech && entry.tech.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {entry.tech.map((t) => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 rounded font-mono" style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.45)" }}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 text-xs text-white/30 px-4 py-2 rounded-full" style={{ background: "rgba(255,255,255,0.04)" }}>
            <ChevronRight size={12} className="rotate-90" />
            More to come
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main ResumeApp ─────────────────────────────────────────────────────────────
export default function ResumeApp() {
  const [tab, setTab] = useState<Tab>("pdf");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const resumeUrl = portfolioConfig.resumeUrl;
  const pdfStatus = usePdfExists(resumeUrl);

  // Listen for native fullscreen changes (e.g. user presses Esc)
  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  const handleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen().catch(() => {});
    }
  }, []);

  const handleDownload = useCallback(() => {
    const a = document.createElement("a");
    a.href = resumeUrl;
    a.download = `${portfolioConfig.name.replace(/\s+/g, "_")}_Resume.pdf`;
    a.click();
  }, [resumeUrl]);

  const handlePrint = useCallback(() => {
    const w = window.open(resumeUrl, "_blank");
    w?.addEventListener("load", () => w.print());
  }, [resumeUrl]);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "pdf",     label: "PDF View",      icon: <FileText size={13} /> },
    { id: "summary", label: "Quick Summary", icon: <Layers size={13} /> },
    { id: "timeline",label: "Timeline",      icon: <Clock size={13} /> },
  ];

  return (
    <div
      ref={containerRef}
      className="flex flex-col h-full"
      style={{ background: "linear-gradient(160deg, #08080f 0%, #0d0d1a 100%)" }}
    >
      {/* ── Header ── */}
      <div
        className="shrink-0 flex items-center justify-between px-5 py-3 gap-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}
      >
        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: "rgba(255,255,255,0.05)" }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
              style={
                tab === t.id
                  ? { background: "rgba(99,102,241,0.3)", color: "#a5b4fc" }
                  : { color: "rgba(255,255,255,0.35)" }
              }
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Action buttons */}
        <ActionBar
          isFullscreen={isFullscreen}
          onDownload={handleDownload}
          onPrint={handlePrint}
          onFullscreen={handleFullscreen}
          pdfOk={pdfStatus === "ok"}
        />
      </div>

      {/* ── Content ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          className="flex flex-col flex-1 overflow-hidden"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {tab === "pdf" && (
            <div className="flex flex-col flex-1 overflow-hidden p-4 gap-3">
              {/* PDF status badge */}
              {pdfStatus === "ok" && (
                <div className="flex items-center gap-2 text-xs shrink-0">
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 size={12} /> PDF loaded
                  </div>
                  <span className="text-white/20">·</span>
                  <span className="text-white/40">
                    Use Download or Print buttons above, or interact with the PDF directly
                  </span>
                </div>
              )}
              <PdfView url={resumeUrl} pdfStatus={pdfStatus} />
            </div>
          )}
          {tab === "summary" && <QuickSummary />}
          {tab === "timeline" && <TimelineView />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
