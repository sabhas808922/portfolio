export type GlassMode = 'solid' | 'blur' | 'liquid';

/**
 * Returns the CSS classes for different OS surfaces based on the active glass mode.
 * --glass-bg is defined in globals.css and follows the Transparency setting.
 */
export function getGlassStyles(mode: GlassMode, surface: 'window' | 'taskbar' | 'dock' | 'menu') {
  const base = "text-slate-900 dark:text-slate-100 border-black/10 dark:border-white/10";

  if (mode === 'solid') return `bg-zinc-100 dark:bg-zinc-900 ${base}`;

  // Menus stay mostly opaque so their text is always readable
  const bg = surface === 'menu' ? 'bg-white/85 dark:bg-zinc-900/85 shadow-2xl' : 'bg-(--glass-bg)';

  return mode === 'liquid'
    ? `${bg} backdrop-blur-3xl shadow-[inset_0_0_20px_rgba(255,255,255,0.15)] ${base}`
    : `${bg} backdrop-blur-xl ${base}`;
}
