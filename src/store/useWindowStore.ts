import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WindowState, AppId } from '@/types/os';

interface WindowStore {
  windows: WindowState[];
  activeWindowId: string | null;
  baseZIndex: number;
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

export const useWindowStore = create<WindowStore>()(
  persist(
    (set, get) => ({
      windows: [],
      activeWindowId: null,
      baseZIndex: 10,
      isMissionControlActive: false,

      openWindow: (appId, title, options) => {
        const { windows, baseZIndex } = get();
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
        const maxZ = windows.length > 0 ? Math.max(...windows.map((w) => w.zIndex)) : baseZIndex;
        const newId = Math.random().toString(36).substring(7);
        const newWindow: WindowState = {
          id: newId,
          appId,
          title,
          isOpen: true,
          isMinimized: false,
          isMaximized: false,
          zIndex: maxZ + 1,
          position: options?.position || { x: 100 + offset, y: 100 + offset },
          size: options?.size || { width: 700, height: 500 },
          ...options,
        };

        set((state) => ({
          windows: [...state.windows, newWindow],
          activeWindowId: newId,
        }));
      },

      closeWindow: (id) => {
        set((state) => ({
          windows: state.windows.filter((w) => w.id !== id),
          activeWindowId: state.activeWindowId === id ? null : state.activeWindowId,
        }));
      },

      closeAllWindows: () => {
        set({ windows: [], activeWindowId: null, isMissionControlActive: false });
      },

      focusWindow: (id) => {
        const { windows, baseZIndex } = get();
        const maxZ = Math.max(...windows.map((w) => w.zIndex), baseZIndex);
        
        set((state) => ({
          activeWindowId: id,
          isMissionControlActive: false, // Exit mission control on focus
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, zIndex: maxZ + 1 } : w
          ),
        }));
      },

      minimizeWindow: (id) => {
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, isMinimized: !w.isMinimized } : w
          ),
          activeWindowId: state.activeWindowId === id ? null : state.activeWindowId,
        }));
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
    }
  )
);
