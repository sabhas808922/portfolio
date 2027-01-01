"use client";
import { useEffect } from "react";

import Wallpaper from "@/components/desktop/Wallpaper";
import Taskbar from "@/components/os/Taskbar";
import Dock from "@/components/dock/Dock";
import DesktopGrid from "@/components/desktop/DesktopGrid";
import WindowManager from "@/components/window/WindowManager";
import { useWindowStore } from "@/store/useWindowStore";
import { useDesktopStore } from "@/store/useDesktopStore";
import { getGlassStyles } from "@/lib/theme";
import { cn } from "@/lib/utils";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Monitor, Moon, Sun, LayoutGrid, Info } from "lucide-react";

export default function OSShell() {
  const { theme, setTheme, glassMode, glassOpacity, resetIconPositions } = useDesktopStore();
  const { openWindow, isMissionControlActive, toggleMissionControl } = useWindowStore();

  // Sync glass opacity to CSS custom property on :root so all surfaces react instantly
  useEffect(() => {
    document.documentElement.style.setProperty('--glass-opacity', String(glassOpacity / 100));
  }, [glassOpacity]);

  // Also apply on initial mount
  useEffect(() => {
    const saved = useDesktopStore.getState().glassOpacity;
    document.documentElement.style.setProperty('--glass-opacity', String(saved / 100));
  }, []);

  return (
    <main className={cn(
      "relative h-screen w-screen overflow-hidden select-none",
      theme === "dark" ? "dark" : ""
    )}>
      <ContextMenu>
        <ContextMenuTrigger className="absolute inset-0 z-0">
          <Wallpaper />
          <DesktopGrid />
        </ContextMenuTrigger>

        <ContextMenuContent className={cn("w-64 rounded-xl border", getGlassStyles(glassMode, 'menu'))}>
          <ContextMenuItem
            className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white"
            onClick={resetIconPositions}
          >
            <LayoutGrid size={16} />
            Auto Arrange Icons
          </ContextMenuItem>
          <ContextMenuItem className="gap-2 opacity-40 cursor-not-allowed" disabled>
            Sort By
          </ContextMenuItem>
          <ContextMenuItem className="gap-2 opacity-40 cursor-not-allowed" disabled>
            Refresh
          </ContextMenuItem>
          <ContextMenuSeparator className="os-separator" />
          <ContextMenuItem
            className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white"
            onClick={() => openWindow("settings", "Settings")}
          >
            <Monitor size={16} />
            Change Wallpaper
          </ContextMenuItem>
          <ContextMenuItem
            className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            Toggle Theme
          </ContextMenuItem>
          <ContextMenuSeparator className="os-separator" />
          <ContextMenuItem
            className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white"
            onClick={() => openWindow("about", "About Me")}
          >
            <Info size={16} />
            Properties
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {/* OS Layers above wallpaper/grid */}
      <div className="pointer-events-none absolute inset-0 z-10">

        {/* Mission Control Overlay */}
        {isMissionControlActive && (
          <div
            className="pointer-events-auto absolute inset-0 bg-black/40 backdrop-blur-sm z-0"
            onClick={toggleMissionControl}
          />
        )}

        <div className="pointer-events-none relative z-10 w-full h-full">
          <WindowManager />
          <Taskbar />
          <Dock />
        </div>
      </div>
    </main>
  );
}
