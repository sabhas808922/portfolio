"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Trophy, Code2, GitBranch, Zap, Users, TrendingUp } from "lucide-react";
import { portfolioConfig } from "@/config/portfolio";

// ── Types ────────────────────────────────────────────────────────────────────
interface LeetCodeData { solved?: number; easy?: number; medium?: number; hard?: number; ranking?: number; contestRating?: number; contestsAttended?: number; }
interface CodeforcesData { rating?: number; maxRating?: number; rank?: string; maxRank?: string; contests?: number; avatar?: string; }
interface GitHubData { publicRepos?: number; followers?: number; following?: number; totalStars?: number; topLanguages?: string[]; avatar?: string; name?: string; }

type Stats<T> = { status: "loading" | "error" } | { status: "ok"; data: T };

/** Loads one platform's live stats. Failures are reported, never replaced with made-up numbers. */
function useStats<T>(url: string): Stats<T> {
  const [stats, setStats] = useState<Stats<T>>({ status: "loading" });
  useEffect(() => {
    let active = true;
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: T) => active && setStats({ status: "ok", data }))
      .catch(() => active && setStats({ status: "error" }));
    return () => { active = false; };
  }, [url]);
  return stats;
}

type Tab = "all" | "competitive" | "dev";

// ── Platform Brand Config ────────────────────────────────────────────────────
const PLATFORMS = {
  leetcode:   { name: "LeetCode",       color: "#FFA116", bg: "rgba(255,161,22,0.08)",  border: "rgba(255,161,22,0.25)",  icon: "🟡" },
  codeforces: { name: "Codeforces",     color: "#1F8ACB", bg: "rgba(31,138,203,0.08)",  border: "rgba(31,138,203,0.25)",  icon: "🔵" },
  codechef:   { name: "CodeChef",       color: "#A0522D", bg: "rgba(160,82,45,0.08)",   border: "rgba(160,82,45,0.25)",   icon: "🍳" },
  gfg:        { name: "GeeksForGeeks",  color: "#2F8D46", bg: "rgba(47,141,70,0.08)",   border: "rgba(47,141,70,0.25)",   icon: "🟢" },
  hackerrank: { name: "HackerRank",     color: "#00EA64", bg: "rgba(0,234,100,0.08)",   border: "rgba(0,234,100,0.25)",   icon: "💚" },
  github:     { name: "GitHub",         color: "#E8E8E8", bg: "rgba(232,232,232,0.06)", border: "rgba(232,232,232,0.2)",  icon: "🐙" },
  atcoder:    { name: "AtCoder",         color: "#00A0E9", bg: "rgba(0,160,233,0.08)",  border: "rgba(0,160,233,0.25)",   icon: "🔷" },
};

// ── Codeforces rank → color ──────────────────────────────────────────────────
function cfRankColor(rank: string): string {
  const r = rank.toLowerCase();
  if (r.includes("legendary")) return "#FF0000";
  if (r.includes("international grand")) return "#FF0000";
  if (r.includes("grandmaster")) return "#FF0000";
  if (r.includes("international master")) return "#FF8C00";
  if (r.includes("candidate")) return "#D25BD2"; // before "master", which it contains
  if (r.includes("master")) return "#FF8C00";
  if (r.includes("expert")) return "#7C8CFF";
  if (r.includes("specialist")) return "#03A89E";
  if (r.includes("pupil")) return "#3FAE3F";
  return "#808080";
}

// ── AtCoder colour bands, derived from the rating ────────────────────────────
function atcoderRank(rating: number): { name: string; color: string } {
  const bands: [number, string, string][] = [
    [2800, "Red", "#FF4B4B"], [2400, "Orange", "#FF8000"], [2000, "Yellow", "#C0C000"], [1600, "Blue", "#7C8CFF"],
    [1200, "Cyan", "#00C0C0"], [800, "Green", "#3FAE3F"], [400, "Brown", "#B5763A"],
  ];
  const band = bands.find(([min]) => rating >= min);
  return band ? { name: band[1], color: band[2] } : { name: "Gray", color: "#808080" };
}

// ── Animated counter ─────────────────────────────────────────────────────────
function Counter({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = value / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <>{display.toLocaleString()}</>;
}

// ── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-white/8 ${className}`} />;
}

function Unavailable() {
  return <p className="text-sm text-white/50">Stats couldn&apos;t be loaded right now. View the profile for current numbers.</p>;
}

// ── Stat pill ─────────────────────────────────────────────────────────────────
function Pill({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="flex flex-col items-center px-3 py-2 rounded-xl" style={{ background: "rgba(255,255,255,0.05)" }}>
      <span className="text-[11px] font-semibold" style={{ color }}>{typeof value === "number" ? value.toLocaleString() : value}</span>
      <span className="text-[9px] uppercase tracking-wider mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{label}</span>
    </div>
  );
}

// ── Platform Card wrapper ────────────────────────────────────────────────────
function Card({ platform, url, children }: { platform: keyof typeof PLATFORMS; url: string; children: React.ReactNode }) {
  const p = PLATFORMS[platform];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: `0 12px 40px -8px ${p.color}40` }}
      transition={{ duration: 0.25 }}
      className="relative flex flex-col rounded-2xl overflow-hidden"
      style={{ background: p.bg, border: `1px solid ${p.border}` }}
    >
      {/* Header stripe */}
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${p.color}80, ${p.color}20)` }} />
      <div className="p-5 flex flex-col gap-4 flex-1">
        {/* Platform label */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">{p.icon}</span>
            <span className="text-sm font-bold tracking-wide" style={{ color: p.color }}>{p.name}</span>
          </div>
          <a href={url} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg font-medium transition-all hover:opacity-80"
            style={{ background: `${p.color}20`, color: p.color }}>
            View <ExternalLink size={10} />
          </a>
        </div>
        {children}
      </div>
    </motion.div>
  );
}

// ── LeetCode Card ────────────────────────────────────────────────────────────
function LeetCodeCard({ stats }: { stats: Stats<LeetCodeData> }) {
  const cfg = portfolioConfig.codingProfiles.leetcode;
  const data = stats.status === "ok" ? stats.data : null;

  const solved = data?.solved ?? 0;
  const easy   = data?.easy   ?? 0;
  const medium = data?.medium ?? 0;
  const hard   = data?.hard   ?? 0;

  return (
    <Card platform="leetcode" url={cfg.profileUrl}>
      {stats.status === "error" ? <Unavailable /> : stats.status === "loading" ? <><Skeleton className="h-8 w-24" /><Skeleton className="h-4 w-full" /></> : (
        <>
          <div>
            <div className="text-3xl font-black text-white"><Counter value={solved} /></div>
            <div className="text-xs text-white/40 mt-0.5">problems solved</div>
          </div>
          {/* Difficulty bars */}
          <div className="space-y-1.5">
            {[{ label: "Easy", val: easy, max: solved, color: "#00b8a3" },
              { label: "Med",  val: medium, max: solved, color: "#ffc01e" },
              { label: "Hard", val: hard,   max: solved, color: "#ff375f" }].map(({ label, val, max, color }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-[10px] w-7 font-medium" style={{ color }}>{label}</span>
                <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                  <motion.div className="h-full rounded-full" style={{ background: color }}
                    initial={{ width: 0 }} animate={{ width: `${max ? (val / max) * 100 : 0}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }} />
                </div>
                <span className="text-[10px] text-white/50 w-6 text-right">{val}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 flex-wrap">
            {data?.contestRating ? <Pill label="Contest" value={Math.round(data.contestRating)} color="#FFA116" /> : null}
            {data?.ranking ? <Pill label="Global Rank" value={`#${(data.ranking).toLocaleString()}`} color="#FFA116" /> : null}
            {data?.contestsAttended ? <Pill label="Contests" value={data.contestsAttended} color="#FFA116" /> : null}
          </div>
        </>
      )}
    </Card>
  );
}

// ── Codeforces Card ──────────────────────────────────────────────────────────
function CodeforcesCard({ stats }: { stats: Stats<CodeforcesData> }) {
  const cfg = portfolioConfig.codingProfiles.codeforces;
  const data = stats.status === "ok" ? stats.data : null;

  const rating    = data?.rating    ?? 0;
  const maxRating = data?.maxRating ?? 0;
  const rank      = data?.rank      ?? "Unrated";
  const contests  = data?.contests  ?? 0;
  const rankColor = cfRankColor(rank);

  return (
    <Card platform="codeforces" url={cfg.profileUrl}>
      {stats.status === "error" ? <Unavailable /> : stats.status === "loading" ? <><Skeleton className="h-8 w-24" /><Skeleton className="h-4 w-32" /></> : (
        <>
          <div className="flex items-end gap-3">
            <div>
              <div className="text-3xl font-black text-white"><Counter value={rating} /></div>
              <div className="text-[10px] text-white/40 mt-0.5">current rating</div>
            </div>
            <div className="mb-1 px-2 py-0.5 rounded-md text-xs font-bold" style={{ background: `${rankColor}20`, color: rankColor }}>
              {rank}
            </div>
          </div>
          {/* Rating bar vs max */}
          <div>
            <div className="flex justify-between text-[10px] text-white/40 mb-1">
              <span>Rating progress</span>
              <span>Max: <span style={{ color: "#1F8ACB" }}>{maxRating}</span></span>
            </div>
            <div className="h-2 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
              <motion.div className="h-full rounded-full" style={{ background: "linear-gradient(90deg, #1F8ACB, #00d4ff)" }}
                initial={{ width: 0 }} animate={{ width: `${Math.min((rating / 3500) * 100, 100)}%` }}
                transition={{ duration: 0.9, delay: 0.2 }} />
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Pill label="Max Rating" value={maxRating} color="#1F8ACB" />
            <Pill label="Contests" value={contests} color="#1F8ACB" />
          </div>
        </>
      )}
    </Card>
  );
}

// ── GitHub Card ──────────────────────────────────────────────────────────────
function GitHubCard({ stats }: { stats: Stats<GitHubData> }) {
  const cfg = portfolioConfig.codingProfiles.github;
  const data = stats.status === "ok" ? stats.data : null;

  const repos     = data?.publicRepos ?? 0;
  const followers = data?.followers   ?? 0;
  const stars     = data?.totalStars  ?? 0;
  const langs     = data?.topLanguages ?? [];

  return (
    <Card platform="github" url={cfg.profileUrl}>
      {stats.status === "error" ? <Unavailable /> : stats.status === "loading" ? <><Skeleton className="h-8 w-24" /><Skeleton className="h-4 w-full" /></> : (
        <>
          <div className="flex gap-4">
            <div><div className="text-2xl font-black text-white"><Counter value={repos} /></div><div className="text-[10px] text-white/40">repos</div></div>
            <div><div className="text-2xl font-black text-white"><Counter value={followers} /></div><div className="text-[10px] text-white/40">followers</div></div>
            <div><div className="text-2xl font-black text-white"><Counter value={stars} /></div><div className="text-[10px] text-white/40">total ⭐</div></div>
          </div>
          {langs.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {langs.map(l => (
                <span key={l} className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={{ background: "rgba(232,232,232,0.1)", color: "#E8E8E8" }}>{l}</span>
              ))}
            </div>
          )}
        </>
      )}
    </Card>
  );
}

// ── Static platform cards ────────────────────────────────────────────────────
function CodeChefCard() {
  const cfg = portfolioConfig.codingProfiles.codechef;
  const stars = "★".repeat(cfg.stars) + "☆".repeat(5 - cfg.stars);
  return (
    <Card platform="codechef" url={cfg.profileUrl}>
      <div className="flex items-end gap-3">
        <div><div className="text-3xl font-black text-white">{cfg.rating}</div><div className="text-[10px] text-white/40">rating</div></div>
        <div className="mb-1 text-lg font-bold" style={{ color: "#A0522D" }}>{stars}</div>
      </div>
      <div className="h-2 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
        <div className="h-full rounded-full" style={{ width: `${Math.min((cfg.rating / 2500) * 100, 100)}%`, background: "linear-gradient(90deg, #A0522D, #D2691E)" }} />
      </div>
      <div className="flex gap-2 flex-wrap">
        <Pill label="Highest" value={cfg.highestRating} color="#A0522D" />
        <Pill label="Solved" value={cfg.solved} color="#A0522D" />
        <Pill label="Global Rank" value={`#${cfg.globalRank.toLocaleString()}`} color="#A0522D" />
      </div>
    </Card>
  );
}

function GFGCard() {
  const cfg = portfolioConfig.codingProfiles.gfg;
  return (
    <Card platform="gfg" url={cfg.profileUrl}>
      <div><div className="text-3xl font-black text-white">{cfg.score.toLocaleString()}</div><div className="text-[10px] text-white/40">GFG score</div></div>
      <div className="flex gap-2 flex-wrap">
        <Pill label="Solved" value={cfg.solved} color="#2F8D46" />
        <Pill label="Streak" value={`${cfg.streak}d 🔥`} color="#2F8D46" />
        <Pill label="Inst. Rank" value={`#${cfg.instituteRank}`} color="#2F8D46" />
      </div>
    </Card>
  );
}

function HackerRankCard() {
  const cfg = portfolioConfig.codingProfiles.hackerrank;
  return (
    <Card platform="hackerrank" url={cfg.profileUrl}>
      <div className="flex items-center gap-3">
        <div className="text-3xl font-black text-white">{cfg.stars}</div>
        <div><div className="text-base font-bold" style={{ color: "#00EA64" }}>{"⭐".repeat(Math.min(cfg.stars, 5))}</div><div className="text-[10px] text-white/40">stars</div></div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <Pill label="Badges" value={cfg.badges} color="#00EA64" />
        {cfg.certifications.map(c => <Pill key={c} label="Cert" value={c} color="#00EA64" />)}
      </div>
    </Card>
  );
}

function AtCoderCard() {
  const cfg = portfolioConfig.codingProfiles.atcoder;
  const rank = atcoderRank(cfg.rating);
  const color = rank.color;
  return (
    <Card platform="atcoder" url={cfg.profileUrl}>
      <div className="flex items-end gap-3">
        <div><div className="text-3xl font-black text-white">{cfg.rating}</div><div className="text-[10px] text-white/40">rating</div></div>
        <div className="mb-1 px-2 py-0.5 rounded-md text-xs font-bold" style={{ background: `${color}20`, color }}>{rank.name}</div>
      </div>
      <div className="flex gap-2">
        <Pill label="Contests" value={cfg.contests} color="#00A0E9" />
      </div>
    </Card>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function SocialApp() {
  const [tab, setTab] = useState<Tab>("all");
  const cfg = portfolioConfig.codingProfiles;

  const leetcode = useStats<LeetCodeData>("/api/leetcode");
  const codeforces = useStats<CodeforcesData>("/api/codeforces");
  const github = useStats<GitHubData>("/api/github");

  const totalSolved = leetcode.status === "ok"
    ? (leetcode.data.solved ?? 0) + cfg.codechef.solved + cfg.gfg.solved
    : null;
  const cfRating = codeforces.status === "ok" ? codeforces.data.rating : undefined;
  const repoCount = github.status === "ok" ? github.data.publicRepos : undefined;

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "all",         label: "All Profiles",   icon: <Zap size={13} /> },
    { id: "competitive", label: "Competitive",     icon: <Trophy size={13} /> },
    { id: "dev",         label: "Developer",       icon: <Code2 size={13} /> },
  ];

  return (
    <div className="h-full overflow-y-auto custom-scrollbar" style={{ background: "linear-gradient(160deg, #080810 0%, #0d0d1a 100%)" }}>
      {/* ── Hero ── */}
      <div className="relative px-6 pt-8 pb-6 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full blur-3xl opacity-10" style={{ background: "radial-gradient(circle, #6366f1, transparent)" }} />
          <div className="absolute top-0 right-1/4 w-48 h-48 rounded-full blur-3xl opacity-10" style={{ background: "radial-gradient(circle, #FFA116, transparent)" }} />
        </div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} style={{ color: "#6366f1" }} />
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#6366f1" }}>Competitive Programming</span>
          </div>
          <h1 className="text-3xl font-black text-white mb-1">{portfolioConfig.name} on the Web</h1>
          <p className="text-sm text-white/50 mb-5">Live stats from LeetCode, Codeforces and GitHub, plus other profiles</p>

          {/* Summary pills */}
          <div className="flex flex-wrap gap-3">
            {totalSolved !== null && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl" style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)" }}>
              <Code2 size={14} style={{ color: "#6366f1" }} />
              <span className="text-xl font-black text-white"><Counter value={totalSolved} /></span>
              <span className="text-xs text-white/50">problems solved</span>
            </div>
            )}
            {!!cfRating && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl" style={{ background: "rgba(255,161,22,0.10)", border: "1px solid rgba(255,161,22,0.2)" }}>
              <Trophy size={14} style={{ color: "#FFA116" }} />
              <span className="text-xl font-black text-white"><Counter value={cfRating} /></span>
              <span className="text-xs text-white/50">CF rating</span>
            </div>
            )}
            {repoCount !== undefined && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl" style={{ background: "rgba(232,232,232,0.06)", border: "1px solid rgba(232,232,232,0.12)" }}>
              <GitBranch size={14} style={{ color: "#E8E8E8" }} />
              <span className="text-xl font-black text-white"><Counter value={repoCount} /></span>
              <span className="text-xs text-white/50">GitHub repos</span>
            </div>
            )}
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl" style={{ background: "rgba(0,234,100,0.08)", border: "1px solid rgba(0,234,100,0.15)" }}>
              <Users size={14} style={{ color: "#00EA64" }} />
              <span className="text-xl font-black text-white"><Counter value={Object.keys(PLATFORMS).length} /></span>
              <span className="text-xs text-white/50">platforms</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="px-6 mb-5">
        <div className="flex flex-wrap gap-1 p-1 rounded-xl w-fit" style={{ background: "rgba(255,255,255,0.05)" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200"
              style={tab === t.id
                ? { background: "rgba(99,102,241,0.3)", color: "#a5b4fc" }
                : { color: "rgba(255,255,255,0.4)" }}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Cards Grid ── */}
      <div className="px-6 pb-8">
        <motion.div
          key={tab}
          className="grid grid-cols-1 @lg:grid-cols-2 gap-4"
          initial="hidden" animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.07 } }, hidden: {} }}
        >
          {(tab === "all" || tab === "competitive") && <LeetCodeCard stats={leetcode} />}
          {(tab === "all" || tab === "competitive") && <CodeforcesCard stats={codeforces} />}
          {(tab === "all" || tab === "competitive") && <CodeChefCard />}
          {(tab === "all" || tab === "competitive") && <GFGCard />}
          {(tab === "all" || tab === "competitive") && <HackerRankCard />}
          {(tab === "all" || tab === "competitive") && <AtCoderCard />}
          {(tab === "all" || tab === "dev")         && <GitHubCard stats={github} />}
        </motion.div>
      </div>

      {/* ── Footer ── */}
      <div className="px-6 pb-6 text-center">
        <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.2)" }}>
          LeetCode, Codeforces and GitHub refresh hourly · Other stats are updated by hand
        </p>
      </div>
    </div>
  );
}
