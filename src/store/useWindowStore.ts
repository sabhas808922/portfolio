import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WindowState, AppId } from '@/types/os';

interface WindowStore {
  windows: WindowState[];
  activeWindowId: string | null;
  isMissionControlActive: boolean;
  
  openWindow: (appId: AppId, title: string, options?: Partial<WindowState>) => void;
  closeWindow: (id: string) => void;
  closeAllWindows: () => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  minimizeAllWindows: () => void;
  maximizeWindow: (id: string) => void;
  updateWindowPosition: (id: string, x: number, y: number) => void;
  updateWindowSize: (id: string, width: number, height: number) => void;
  toggleMissionControl: () => void;
}

const BASE_Z = 10;

/**
 * Re-number z-indexes from BASE_Z in stacking order, optionally raising one window.
 * Keeps values small so windows never climb above the taskbar and dock (z-50).
 */
function restack(windows: WindowState[], topId?: string): WindowState[] {
  const order = [...windows]
    .sort((a, b) => (a.id === topId ? 1 : b.id === topId ? -1 : a.zIndex - b.zIndex))
    .map((w) => w.id);
  return windows.map((w) => ({ ...w, zIndex: BASE_Z + 1 + order.indexOf(w.id) }));
}

/** Id of the front-most visible window */
function topWindowId(windows: WindowState[]): string | null {
  return windows
    .filter((w) => !w.isMinimized)
    .reduce<WindowState | null>((top, w) => (!top || w.zIndex > top.zIndex ? w : top), null)?.id ?? null;
}

export const useWindowStore = create<WindowStore>()(
  persist(
    (set, get) => ({
      windows: [],
      activeWindowId: null,
      isMissionControlActive: false,

      openWindow: (appId, title, options) => {
        const { windows } = get();
        const existingWindow = windows.find((w) => w.appId === appId);

        if (existingWindow) {
          get().focusWindow(existingWindow.id);
          if (existingWindow.isMinimized) {
            set((state) => ({
              windows: state.windows.map((w) =>
                w.id === existingWindow.id ? { ...w, isMinimized: false } : w
              ),
            }));
          }
          return;
        }

        const offset = (windows.length % 10) * 30; // Cascading offset
        const newId = appId; // one window per app
        const newWindow: WindowState = {
          id: newId,
          appId,
          title,
          isOpen: true,
          isMinimized: false,
          isMaximized: false,
          zIndex: Number.MAX_SAFE_INTEGER, // restacked below
          position: options?.position || { x: 100 + offset, y: 100 + offset },
          size: options?.size || { width: 700, height: 500 },
          ...options,
        };

        set((state) => ({
          windows: restack([...state.windows, newWindow], newId),
          activeWindowId: newId,
          isMissionControlActive: false,
        }));
      },

      closeWindow: (id) => {
        set((state) => {
          const windows = state.windows.filter((w) => w.id !== id);
          return {
            windows,
            activeWindowId: state.activeWindowId === id ? topWindowId(windows) : state.activeWindowId,
          };
        });
      },

      closeAllWindows: () => {
        set({ windows: [], activeWindowId: null, isMissionControlActive: false });
      },

      focusWindow: (id) => {
        set((state) => ({
          activeWindowId: id,
          isMissionControlActive: false, // Exit mission control on focus
          windows: restack(state.windows, id),
        }));
      },

      minimizeWindow: (id) => {
        set((state) => {
          const windows = state.windows.map((w) =>
            w.id === id ? { ...w, isMinimized: !w.isMinimized } : w
          );
          return {
            windows,
            activeWindowId: state.activeWindowId === id ? topWindowId(windows) : state.activeWindowId,
          };
        });
      },

      minimizeAllWindows: () => {
        set((state) => ({
          windows: state.windows.map((w) => ({ ...w, isMinimized: true })),
          activeWindowId: null,
          isMissionControlActive: false,
        }));
      },

      maximizeWindow: (id) => {
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, isMaximized: !w.isMaximized } : w
          ),
        }));
      },

      updateWindowPosition: (id, x, y) => {
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, position: { x, y } } : w
          ),
        }));
      },

      updateWindowSize: (id, width, height) => {
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, size: { width, height } } : w
          ),
        }));
      },

      toggleMissionControl: () => {
        set((state) => ({
          isMissionControlActive: !state.isMissionControlActive,
        }));
      },
    }),
    {
      name: 'abhas-os-windows',
      partialize: (state) => ({ windows: state.windows }), // Only persist window list and positions
      merge: (persisted, current) => {
        const windows = restack((persisted as Partial<WindowStore> | undefined)?.windows ?? []);
        return { ...current, windows, activeWindowId: topWindowId(windows) };
      },
    }
  )
);
