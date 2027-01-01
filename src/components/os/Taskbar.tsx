"use client";

import { useSyncExternalStore } from "react";
import { format } from "date-fns";
import { 
  Wifi, 
  Battery, 
  LayoutGrid,
  RotateCw,
  Info,
  Minus,
  X
} from "lucide-react";
import { useWindowStore } from "@/store/useWindowStore";
import { useDesktopStore } from "@/store/useDesktopStore";
import { getGlassStyles } from "@/lib/theme";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const subscribeClock = (cb: () => void) => {
  const timer = setInterval(cb, 1000);
  return () => clearInterval(timer);
};

export default function Taskbar() {
  // Null on the server: the page is prerendered, so its clock would never match the visitor's
  const minute = useSyncExternalStore(subscribeClock, () => Math.floor(Date.now() / 60_000), () => null);
  const time = minute === null ? null : new Date(minute * 60_000);
  const activeWindowId = useWindowStore((state) => state.activeWindowId);
  const windows = useWindowStore((state) => state.windows);
  const { toggleMissionControl, minimizeAllWindows, closeAllWindows, openWindow } = useWindowStore();
  const glassMode = useDesktopStore((state) => state.glassMode);
  
  const activeWindow = windows.find(w => w.id === activeWindowId);

  return (
    <div className={cn(
      "pointer-events-auto fixed top-0 left-0 right-0 h-8 flex items-center justify-between gap-2 px-2 sm:px-4 z-50 whitespace-nowrap text-[13px] font-medium border-b",
      getGlassStyles(glassMode, 'taskbar')
    )}>
      <div className="flex items-center gap-1 sm:gap-4 min-w-0">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1.5 cursor-pointer hover:bg-white/10 px-2 py-0.5 rounded transition-colors outline-none">
            <LayoutGrid size={16} />
            <span className="font-bold">AbhasOS</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className={cn("w-56 rounded-xl mt-1 border", getGlassStyles(glassMode, 'menu'))}>
            <DropdownMenuItem className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white" onClick={() => openWindow('about', 'About Me')}>
              <Info size={16} />
              About AbhasOS
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-black/10 dark:bg-white/10" />
            <DropdownMenuItem className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white" onClick={toggleMissionControl}>
              <LayoutGrid size={16} />
              Mission Control
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-black/10 dark:bg-white/10" />
            <DropdownMenuItem className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white" onClick={() => window.location.reload()}>
              <RotateCw size={16} />
              Restart
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        {activeWindow && (
          <div className="font-semibold px-2 truncate">
            {activeWindow.title}
          </div>
        )}
        
        <div className="hidden md:flex items-center gap-4 opacity-70">
          <DropdownMenu>
            <DropdownMenuTrigger className="cursor-pointer hover:opacity-70 transition-opacity outline-none">
              Window
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className={cn("w-48 rounded-xl mt-1 border", getGlassStyles(glassMode, 'menu'))}>
              <DropdownMenuItem className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white" onClick={minimizeAllWindows}>
                <Minus size={16} />
                Minimize All
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-black/10 dark:bg-white/10" />
              <DropdownMenuItem className="gap-2 cursor-pointer text-red-500 focus:bg-red-500 focus:text-white" onClick={closeAllWindows}>
                <X size={16} />
                Close All
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-3 opacity-90" aria-hidden="true">
          <Wifi size={16} />
          <Battery size={16} />
        </div>

        {time && (
          <div className="flex items-center gap-2 px-2 py-0.5">
            <span className="hidden sm:inline">{format(time, "EEE d MMM")}</span>
            <span>{format(time, "h:mm aa")}</span>
          </div>
        )}
      </div>
    </div>
  );
}
