import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface DesktopStore {
  wallpaper: string;
  theme: 'light' | 'dark';
  glassMode: 'solid' | 'blur' | 'liquid';
  glassOpacity: number; // 5–70
  accentColor: string;
  isLocked: boolean;

  // ── Grid snapping ──────────────────────────────────────────────────────────
  /** Persisted icon positions keyed by icon id → { col, row } */
  iconPositions: Record<string, { col: number; row: number }>;
  /** True while an icon is being dragged — triggers grid overlay */
  isDraggingIcon: boolean;

  setWallpaper: (wallpaper: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setGlassMode: (mode: 'solid' | 'blur' | 'liquid') => void;
  setGlassOpacity: (opacity: number) => void;
  setAccentColor: (color: string) => void;
  toggleLock: () => void;

  /** Move a single icon to a new grid cell */
  setIconPosition: (id: string, col: number, row: number) => void;
  /** Clear all stored positions → icons fall back to default layout */
  resetIconPositions: () => void;
  setIsDraggingIcon: (v: boolean) => void;
}

export const useDesktopStore = create<DesktopStore>()(
  persist(
    (set) => ({
      wallpaper: 'https://images.unsplash.com/photo-1477346611705-65d1883cee1e?auto=format&fit=crop&q=80&w=2070',
      theme: 'dark',
      glassMode: 'blur',
      glassOpacity: 20,
      accentColor: '#007AFF',
      isLocked: false,

      iconPositions: {},
      isDraggingIcon: false,

      setWallpaper: (wallpaper) => set({ wallpaper }),
      setTheme: (theme) => set({ theme }),
      setGlassMode: (glassMode) => set({ glassMode }),
      setGlassOpacity: (glassOpacity) => set({ glassOpacity }),
      setAccentColor: (accentColor) => set({ accentColor }),
      toggleLock: () => set((state) => ({ isLocked: !state.isLocked })),

      setIconPosition: (id, col, row) =>
        set((state) => ({
          iconPositions: { ...state.iconPositions, [id]: { col, row } },
        })),

      resetIconPositions: () => set({ iconPositions: {} }),

      setIsDraggingIcon: (v) => set({ isDraggingIcon: v }),
    }),
    {
      name: 'abhas-os-settings',
      // Only persist fields that should survive page refresh
      partialize: (state) => ({
        wallpaper: state.wallpaper,
        theme: state.theme,
        glassMode: state.glassMode,
        glassOpacity: state.glassOpacity,
        accentColor: state.accentColor,
        isLocked: state.isLocked,
        iconPositions: state.iconPositions,
      }),
    }
  )
);

