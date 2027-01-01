"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { 
  Wifi, 
  Battery, 
  Search, 
  Command,
  LayoutGrid,
  Moon,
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

export default function Taskbar() {
  const [time, setTime] = useState(new Date());
  const activeWindowId = useWindowStore((state) => state.activeWindowId);
  const windows = useWindowStore((state) => state.windows);
  const { toggleMissionControl, minimizeAllWindows, closeAllWindows, openWindow } = useWindowStore();
  const glassMode = useDesktopStore((state) => state.glassMode);
  
  const activeWindow = windows.find(w => w.id === activeWindowId);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={cn(
      "pointer-events-auto fixed top-0 left-0 right-0 h-8 flex items-center justify-between px-4 z-50 text-[13px] font-medium border-b",
      getGlassStyles(glassMode, 'taskbar')
    )}>
      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1.5 cursor-pointer hover:bg-white/10 px-2 py-0.5 rounded transition-colors outline-none">
            <LayoutGrid size={16} />
            <span className="font-bold">AbhasOS</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className={cn("w-56 rounded-xl mt-1 border", getGlassStyles(glassMode, 'menu'))}>
            <DropdownMenuItem className="gap-2 cursor-pointer focus:bg-blue-500" onClick={() => openWindow('about', 'About Me')}>
              <Info size={16} />
              About AbhasOS
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/20 dark:bg-white/10" />
            <DropdownMenuItem className="gap-2 cursor-pointer focus:bg-blue-500" onClick={toggleMissionControl}>
              <LayoutGrid size={16} />
              Mission Control
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/20 dark:bg-white/10" />
            <DropdownMenuItem className="gap-2 cursor-pointer focus:bg-blue-500" onClick={() => window.location.reload()}>
              <Moon size={16} />
              Sleep
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        {activeWindow && (
          <div className="font-semibold px-2">
            {activeWindow.title}
          </div>
        )}
        
        <div className="hidden md:flex items-center gap-4 opacity-70">
          <span className="cursor-default">File</span>
          <span className="cursor-default">Edit</span>
          <span className="cursor-default">View</span>
          <span className="cursor-default">Go</span>
          
          <DropdownMenu>
            <DropdownMenuTrigger className="cursor-pointer hover:opacity-70 transition-opacity outline-none">
              Window
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className={cn("w-48 rounded-xl mt-1 border", getGlassStyles(glassMode, 'menu'))}>
              <DropdownMenuItem className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white" onClick={minimizeAllWindows}>
                <Minus size={16} />
                Minimize All
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/20 dark:bg-white/10" />
              <DropdownMenuItem className="gap-2 cursor-pointer text-red-500 focus:bg-red-500 focus:text-white" onClick={closeAllWindows}>
                <X size={16} />
                Close All
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <span className="cursor-default">Help</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 opacity-90">
          <Wifi size={16} className="cursor-pointer" />
          <div className="flex items-center gap-1 cursor-pointer">
            <span className="text-[11px]">100%</span>
            <Battery size={16} className="rotate-90" />
          </div>
          <Search size={16} className="cursor-pointer" />
          <Command size={16} className="cursor-pointer" />
        </div>
        
        <div className="flex items-center gap-2 cursor-pointer hover:bg-white/10 px-2 py-0.5 rounded transition-colors">
          <span>{format(time, "EEE d MMM")}</span>
          <span>{format(time, "h:mm aa")}</span>
        </div>
      </div>
    </div>
  );
}
