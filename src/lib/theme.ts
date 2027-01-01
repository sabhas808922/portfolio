export type GlassMode = 'solid' | 'blur' | 'liquid';

/**
 * Returns the CSS classes for different OS surfaces based on the active glass mode.
 */
export function getGlassStyles(mode: GlassMode, surface: 'window' | 'taskbar' | 'dock' | 'menu') {
  const textColors = "text-slate-900 dark:text-slate-100";

  switch (mode) {
    case 'solid':
      // Opaque/solid look with no blur — high contrast
      return `bg-zinc-900/95 dark:bg-zinc-950/98 border-white/10 ${textColors}`;

    case 'liquid':
      // Heavy blur with low background opacity and inner shadows for a shiny "glass" look
      return `bg-white/10 dark:bg-black/20 backdrop-blur-3xl shadow-[inset_0_0_20px_rgba(255,255,255,0.15)] border-white/20 ${textColors}`;

    case 'blur':
    default:
      // Standard macOS-style blur
      switch (surface) {
        case 'window':
          return `bg-white/20 dark:bg-black/40 backdrop-blur-xl border-white/10 ${textColors}`;
        case 'taskbar':
          return `bg-white/10 dark:bg-black/20 backdrop-blur-md border-white/10 ${textColors}`;
        case 'dock':
          return `bg-white/20 dark:bg-black/30 backdrop-blur-md border-white/20 ${textColors}`;
        case 'menu':
          return `bg-white/70 dark:bg-black/70 backdrop-blur-xl border-white/20 shadow-2xl ${textColors}`;
      }
  }
}
