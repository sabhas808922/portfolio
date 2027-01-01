"use client";

import { motion, useMotionValue, useDragControls } from "framer-motion";
import { useState } from "react";
import { X, Minus, Square, Maximize2 } from "lucide-react";
import { useWindowStore } from "@/store/useWindowStore";
import { useDesktopStore } from "@/store/useDesktopStore";
import { getGlassStyles } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { WindowState } from "@/types/os";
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
    updateWindowSize,
    activeWindowId,
    windows,
    isMissionControlActive
  } = useWindowStore();
  
  const glassMode = useDesktopStore((state) => state.glassMode);

  const isFocused = activeWindowId === window.id;
  const [localSize, setLocalSize] = useState<{ width: number; height: number } | null>(null);
  const dragControls = useDragControls();

  // Mission Control Grid Math
  const openWindows = windows.filter(w => !w.isMinimized);
  const index = openWindows.findIndex(w => w.id === window.id);
  
  const cols = Math.max(1, Math.ceil(Math.sqrt(openWindows.length)));
  const rows = Math.max(1, Math.ceil(openWindows.length / cols));
  
  const screenW = typeof globalThis.window !== 'undefined' ? globalThis.window.innerWidth : 1200;
  const screenH = typeof globalThis.window !== 'undefined' ? globalThis.window.innerHeight : 800;
  
  const cellW = screenW / cols;
  const cellH = screenH / rows;
  
  const row = Math.floor(index / cols);
  const col = index % cols;
  
  const mcX = (col * cellW) + (cellW / 2) - (window.size.width / 2);
  const mcY = (row * cellH) + (cellH / 2) - (window.size.height / 2);

  return (
    <motion.div
      drag={!window.isMaximized && !isMissionControlActive}
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      onDragStart={() => focusWindow(window.id)}
      onPointerDownCapture={() => focusWindow(window.id)}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ 
        scale: isMissionControlActive ? 0.5 : (window.isMinimized ? 0 : 1), 
        opacity: window.isMinimized ? 0 : 1,
        x: isMissionControlActive ? mcX : (window.isMaximized ? 0 : window.position.x),
        y: isMissionControlActive ? mcY : (window.isMaximized ? 32 : (window.isMinimized ? window.position.y + 100 : window.position.y)),
        width: window.isMaximized ? "100%" : (localSize ? localSize.width : window.size.width),
        height: window.isMaximized ? "calc(100% - 32px)" : (localSize ? localSize.height : window.size.height),
      }}
      transition={{
        // Instant update for width/height while actively resizing
        width: localSize ? { type: "tween", duration: 0 } : { type: "spring", stiffness: 300, damping: 30 },
        height: localSize ? { type: "tween", duration: 0 } : { type: "spring", stiffness: 300, damping: 30 },
        // Standard smooth spring for everything else (minimize, mission control, maximize)
        default: { type: "spring", stiffness: 300, damping: 30 }
      }}
      style={{ 
        zIndex: window.zIndex,
        pointerEvents: window.isMinimized ? "none" : "auto",
      }}
      className={cn(
        "absolute top-0 left-0 origin-top-left rounded-xl overflow-hidden shadow-2xl flex flex-col transition-shadow",
        isFocused ? "shadow-black/40 ring-1 ring-white/20" : "shadow-black/20",
        window.isMaximized ? "rounded-none" : ""
      )}
    >
      {/* Title Bar */}
      {/* Title Bar Context Menu */}
      <ContextMenu>
        <ContextMenuTrigger>
          <div 
            className={cn(
              "h-9 flex items-center justify-between px-3 cursor-default select-none border-b",
              getGlassStyles(glassMode, 'window')
            )}
            onDoubleClick={() => maximizeWindow(window.id)}
            onPointerDown={(e) => {
              focusWindow(window.id);
              if (!window.isMaximized && !isMissionControlActive) {
                dragControls.start(e);
              }
            }}
          >
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 group ml-1">
                <button 
                  onClick={(e) => { e.stopPropagation(); closeWindow(window.id); }}
                  className="w-3 h-3 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center transition-colors"
                >
                  <X size={8} className="text-black/60 opacity-0 group-hover:opacity-100" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); minimizeWindow(window.id); }}
                  className="w-3 h-3 rounded-full bg-yellow-500/80 hover:bg-yellow-500 flex items-center justify-center transition-colors"
                >
                  <Minus size={8} className="text-black/60 opacity-0 group-hover:opacity-100" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); maximizeWindow(window.id); }}
                  className="w-3 h-3 rounded-full bg-green-500/80 hover:bg-green-500 flex items-center justify-center transition-colors"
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
          <ContextMenuSeparator className="os-separator" />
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
        "flex-1 overflow-auto custom-scrollbar",
        glassMode === 'solid' ? 'bg-black/70 dark:bg-black/90' : 'bg-white/10 dark:bg-black/60 backdrop-blur-2xl'
      )}>
        {children}
      </div>
      
      {/* Resize Handle (Bottom Right) */}
      {!window.isMaximized && (
        <motion.div 
          className="absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize bg-transparent z-50"
          onPointerDown={(e) => {
            e.stopPropagation();
            setLocalSize({ width: window.size.width, height: window.size.height });
          }}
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
