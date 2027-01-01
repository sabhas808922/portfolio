"use client";

import { motion, useMotionValue, useDragControls } from "framer-motion";
import { useState } from "react";
import { X, Minus, Maximize2 } from "lucide-react";
import { useWindowStore } from "@/store/useWindowStore";
import { useDesktopStore } from "@/store/useDesktopStore";
import { getGlassStyles } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { WindowState } from "@/types/os";
import { useViewport, TASKBAR_H, DOCK_H } from "@/hooks/useViewport";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

interface DraggableWindowProps {
  window: WindowState;
  children: React.ReactNode;
}

export default function DraggableWindow({ window, children }: DraggableWindowProps) {
  const { 
    closeWindow, 
    focusWindow, 
    minimizeWindow, 
    maximizeWindow,
    updateWindowPosition,
    updateWindowSize,
    activeWindowId,
    windows,
    isMissionControlActive
  } = useWindowStore();
  
  const glassMode = useDesktopStore((state) => state.glassMode);

  const isFocused = activeWindowId === window.id;
  const [localSize, setLocalSize] = useState<{ width: number; height: number } | null>(null);
  const dragControls = useDragControls();

  const { width: screenW, height: screenH, isMobile } = useViewport();

  // Phones always get full-screen windows; maximized windows stop above the dock
  const fills = window.isMaximized || isMobile;
  const areaH = screenH - TASKBAR_H - DOCK_H;
  const width = fills ? screenW : Math.min(localSize?.width ?? window.size.width, screenW);
  const height = fills ? areaH : Math.min(localSize?.height ?? window.size.height, screenH - TASKBAR_H);

  // Keep enough of the title bar on screen to grab, even after the browser is resized
  const bounds = { left: 120 - width, right: screenW - 120, top: TASKBAR_H, bottom: screenH - DOCK_H - 36 };
  const restX = fills ? 0 : Math.min(Math.max(window.position.x, bounds.left), bounds.right);
  const restY = fills ? TASKBAR_H : Math.max(Math.min(window.position.y, bounds.bottom), bounds.top);

  // Mission Control: scale each window to fit its cell between the taskbar and dock
  const openWindows = windows.filter(w => !w.isMinimized);
  const index = Math.max(0, openWindows.findIndex(w => w.id === window.id));
  const cols = Math.max(1, Math.ceil(Math.sqrt(openWindows.length)));
  const rows = Math.max(1, Math.ceil(openWindows.length / cols));
  const cellW = screenW / cols;
  const cellH = areaH / rows;
  const mcScale = Math.min(0.7, (cellW * 0.85) / width, (cellH * 0.85) / height);
  const mcX = (index % cols) * cellW + (cellW - width * mcScale) / 2;
  const mcY = TASKBAR_H + Math.floor(index / cols) * cellH + (cellH - height * mcScale) / 2;

  const inMissionControl = isMissionControlActive && !window.isMinimized;
  const canDrag = !fills && !isMissionControlActive;

  const x = useMotionValue(restX);
  const y = useMotionValue(restY);

  return (
    <motion.div
      role="dialog"
      aria-label={window.title}
      inert={window.isMinimized}
      drag={canDrag}
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={bounds}
      onDragEnd={() => updateWindowPosition(window.id, x.get(), y.get())}
      onPointerDownCapture={() => { if (!isMissionControlActive && !isFocused) focusWindow(window.id); }}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{
        scale: window.isMinimized ? 0 : inMissionControl ? mcScale : 1,
        opacity: window.isMinimized ? 0 : 1,
        x: inMissionControl ? mcX : restX,
        y: inMissionControl ? mcY : window.isMinimized ? restY + 100 : restY,
        width,
        height,
      }}
      transition={{
        // Instant update for width/height while actively resizing
        width: localSize ? { type: "tween", duration: 0 } : { type: "spring", stiffness: 300, damping: 30 },
        height: localSize ? { type: "tween", duration: 0 } : { type: "spring", stiffness: 300, damping: 30 },
        // Standard smooth spring for everything else (minimize, mission control, maximize)
        default: { type: "spring", stiffness: 300, damping: 30 }
      }}
      style={{ 
        x,
        y,
        zIndex: window.zIndex,
        pointerEvents: window.isMinimized ? "none" : "auto",
      }}
      className={cn(
        "absolute top-0 left-0 origin-top-left rounded-xl overflow-hidden shadow-2xl flex flex-col transition-shadow",
        isFocused ? "shadow-black/40 ring-1 ring-white/20" : "shadow-black/20",
        fills ? "rounded-none" : ""
      )}
    >
      {/* Title Bar */}
      {/* Title Bar Context Menu */}
      <ContextMenu>
        <ContextMenuTrigger>
          <div 
            className={cn(
              "h-9 flex items-center shrink-0 justify-between px-3 cursor-default select-none border-b",
              canDrag && "touch-none",
              getGlassStyles(glassMode, 'window')
            )}
            onDoubleClick={() => { if (!isMobile) maximizeWindow(window.id); }}
            onPointerDown={(e) => {
              if (canDrag) {
                dragControls.start(e);
              }
            }}
          >
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-2 max-md:gap-3 group ml-1"
                onPointerDown={(e) => e.stopPropagation()}
                onDoubleClick={(e) => e.stopPropagation()}
              >
                <button 
                  aria-label={`Close ${window.title}`}
                  onClick={(e) => { e.stopPropagation(); closeWindow(window.id); }}
                  className="size-3 max-md:size-5 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center transition-colors"
                >
                  <X size={8} className="text-black/60 opacity-0 group-hover:opacity-100" />
                </button>
                <button 
                  aria-label={`Minimize ${window.title}`}
                  onClick={(e) => { e.stopPropagation(); minimizeWindow(window.id); }}
                  className="size-3 max-md:size-5 rounded-full bg-yellow-500/80 hover:bg-yellow-500 flex items-center justify-center transition-colors"
                >
                  <Minus size={8} className="text-black/60 opacity-0 group-hover:opacity-100" />
                </button>
                <button 
                  aria-label={`Maximize ${window.title}`}
                  onClick={(e) => { e.stopPropagation(); maximizeWindow(window.id); }}
                  className="size-3 max-md:size-5 rounded-full bg-green-500/80 hover:bg-green-500 flex max-md:hidden items-center justify-center transition-colors"
                >
                  <Maximize2 size={8} className="text-black/60 opacity-0 group-hover:opacity-100" />
                </button>
              </div>
              <span className="text-[13px] font-medium ml-2 text-slate-800 dark:text-slate-100">
                {window.title}
              </span>
            </div>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className={cn("w-48 rounded-xl border", getGlassStyles(glassMode, 'menu'))}>
          <ContextMenuItem 
            className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white"
            onClick={() => minimizeWindow(window.id)}
          >
            <Minus size={16} />
            Minimize
          </ContextMenuItem>
          <ContextMenuItem 
            className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white"
            onClick={() => maximizeWindow(window.id)}
          >
            <Maximize2 size={16} />
            {window.isMaximized ? "Restore" : "Maximize"}
          </ContextMenuItem>
          <ContextMenuSeparator className="bg-black/10 dark:bg-white/10" />
          <ContextMenuItem 
            className="gap-2 cursor-pointer text-red-500 focus:bg-red-500 focus:text-white"
            onClick={() => closeWindow(window.id)}
          >
            <X size={16} />
            Close
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {/* Content Area */}
      <div className={cn(
        "@container flex-1 min-h-0 overflow-auto custom-scrollbar select-text",
        glassMode === 'solid' ? 'bg-white dark:bg-zinc-950' : 'bg-(--glass-content-bg) backdrop-blur-2xl'
      )}>
        {children}
      </div>
      
      {/* In Mission Control a click picks the window instead of hitting its content */}
      {inMissionControl && (
        <button
          className="absolute inset-0 z-[60] cursor-pointer"
          aria-label={`Show ${window.title}`}
          onClick={() => focusWindow(window.id)}
        />
      )}

      {/* Resize Handle (Bottom Right) */}
      {canDrag && (
        <motion.div 
          className="absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize touch-none bg-transparent z-50"
          onPan={(e, info) => {
            const newWidth = Math.max(300, window.size.width + info.offset.x);
            const newHeight = Math.max(200, window.size.height + info.offset.y);
            setLocalSize({ width: newWidth, height: newHeight });
          }}
          onPanEnd={(e, info) => {
            const newWidth = Math.max(300, window.size.width + info.offset.x);
            const newHeight = Math.max(200, window.size.height + info.offset.y);
            updateWindowSize(window.id, newWidth, newHeight);
            setLocalSize(null);
          }}
        />
      )}
    </motion.div>
  );
}
