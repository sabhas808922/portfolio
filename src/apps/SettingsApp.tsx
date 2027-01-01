"use client";

import { useDesktopStore } from "@/store/useDesktopStore";
import { Monitor, Moon, Sun, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

const wallpapers = [
  { id: "nature", url: "https://images.unsplash.com/photo-1477346611705-65d1883cee1e?auto=format&fit=crop&q=80&w=2070" },
  { id: "dark", url: "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&q=80&w=2070" },
  { id: "minimal", url: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&q=80&w=2071" },
  { id: "space", url: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&q=80&w=2072" },
];

const glassModes = [
  {
    id: "solid" as const,
    label: "Solid",
    description: "Opaque – no transparency",
    lightPreview: "bg-neutral-200",
    darkPreview: "bg-zinc-800",
  },
  {
    id: "blur" as const,
    label: "Blur",
    description: "Frosted glass with blur",
    lightPreview: "backdrop-blur-xl bg-white/40 border border-black/10",
    darkPreview: "backdrop-blur-xl bg-black/40 border border-white/10",
  },
  {
    id: "liquid" as const,
    label: "Liquid Glass",
    description: "Ultra-premium heavy glass",
    lightPreview: "backdrop-blur-3xl bg-white/20 shadow-[inset_0_0_16px_rgba(255,255,255,0.5)] border border-black/10",
    darkPreview: "backdrop-blur-3xl bg-black/20 shadow-[inset_0_0_16px_rgba(255,255,255,0.12)] border border-white/10",
  },
];

export default function SettingsApp() {
  const {
    wallpaper, setWallpaper,
    theme, setTheme,
    glassMode, setGlassMode,
    glassOpacity, setGlassOpacity,
  } = useDesktopStore();

  return (
    <div className="h-full p-8 text-slate-900 dark:text-slate-100 max-w-4xl mx-auto custom-scrollbar overflow-auto">
      <h1 className="text-3xl font-bold mb-2 text-slate-900 dark:text-white">System Settings</h1>
      <p className="text-slate-500 dark:text-slate-400 text-sm mb-10">Customize your AbhasOS experience</p>

      <div className="space-y-12">

        {/* ── Appearance ── */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4">
            Appearance
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setTheme("light")}
              className={cn(
                "p-5 rounded-2xl border flex flex-col items-center gap-3 transition-all",
                theme === "light"
                  ? "border-blue-500 ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-500/10"
                  : "border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 hover:bg-white/70 dark:hover:bg-white/10"
              )}
            >
              <Sun size={32} className="text-yellow-500" />
              <span className="font-medium text-slate-800 dark:text-slate-100">Light Mode</span>
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={cn(
                "p-5 rounded-2xl border flex flex-col items-center gap-3 transition-all",
                theme === "dark"
                  ? "border-blue-500 ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-500/10"
                  : "border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 hover:bg-white/70 dark:hover:bg-white/10"
              )}
            >
              <Moon size={32} className="text-indigo-500 dark:text-indigo-400" />
              <span className="font-medium text-slate-800 dark:text-slate-100">Dark Mode</span>
            </button>
          </div>
        </section>

        {/* ── Window Material ── */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2">
            <Layers size={13} />
            Window Material
          </h2>
          <div className="grid grid-cols-1 @md:grid-cols-3 gap-3 mb-5">
            {glassModes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setGlassMode(mode.id)}
                className={cn(
                  "p-4 rounded-2xl border flex flex-col gap-3 transition-all text-left",
                  glassMode === mode.id
                    ? "border-cyan-500 ring-2 ring-cyan-500 bg-cyan-50 dark:bg-cyan-500/10"
                    : "border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 hover:bg-white/70 dark:hover:bg-white/10"
                )}
              >
                {/* Live mini preview */}
                <div
                  className={cn(
                    "w-full h-12 rounded-xl overflow-hidden",
                    theme === "dark" ? mode.darkPreview : mode.lightPreview
                  )}
                />
                <div>
                  <div className="font-semibold text-sm text-slate-800 dark:text-slate-100">{mode.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{mode.description}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Opacity slider — only visible for blur & liquid */}
          {glassMode !== 'solid' && (
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/40 dark:bg-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-100">Opacity</span>
                <span className="text-sm font-mono text-slate-500 dark:text-slate-400 tabular-nums w-10 text-right">{glassOpacity}%</span>
              </div>
              <input
                type="range"
                aria-label="Window opacity"
                min={5}
                max={70}
                step={1}
                value={glassOpacity}
                onChange={(e) => setGlassOpacity(Number(e.target.value))}
                className="w-full h-1.5 appearance-none rounded-full cursor-pointer"
                style={{ accentColor: '#06b6d4' }}
              />
              <div className="flex justify-between text-[11px] text-slate-400 dark:text-slate-500">
                <span>More transparent</span>
                <span>More opaque</span>
              </div>
            </div>
          )}
        </section>

        {/* ── Wallpaper ── */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2">
            <Monitor size={13} />
            Wallpaper
          </h2>
          <div className="grid grid-cols-2 @2xl:grid-cols-4 gap-4">
            {wallpapers.map((wp) => (
              <button
                key={wp.id}
                aria-label={`Use ${wp.id} wallpaper`}
                onClick={() => setWallpaper(wp.url)}
                className={cn(
                  "aspect-video rounded-xl overflow-hidden border-2 transition-all",
                  wallpaper === wp.url
                    ? "border-blue-500 scale-95"
                    : "border-transparent hover:scale-105"
                )}
              >
                <img src={wp.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
