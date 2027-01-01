"use client";

import { useRef } from "react";
import { motion, useMotionValue, useAnimation } from "framer-motion";
import { getIconByName } from "@/lib/icons";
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
import { Play, CopyPlus, Edit2, Trash2, Info, Download, ExternalLink } from "lucide-react";

interface DesktopIconProps {
  app: {
    id: string;
    name: string;
    appId: string;
    icon: string;
  };
  /** Called when the user starts dragging */
  onDragStart?: () => void;
  /** Called on drag end with (offsetX, offsetY) — the parent resolves the grid cell */
  onSnap?: (offsetX: number, offsetY: number) => void;
}

export default function DesktopIcon({ app, onDragStart, onSnap }: DesktopIconProps) {
  const openWindow  = useWindowStore((state) => state.openWindow);
  const glassMode   = useDesktopStore((state) => state.glassMode);
  const Icon        = getIconByName(app.icon);
  const controls    = useAnimation();
  const x           = useMotionValue(0);
  const y           = useMotionValue(0);
  const isDragging  = useRef(false);
  const clickBlocked = useRef(false);

  const handleDragStart = () => {
    isDragging.current  = true;
    clickBlocked.current = true;
    onDragStart?.();
    controls.start({ scale: 1.08, zIndex: 50 });
  };

  const handleDragEnd = (_: unknown, info: { offset: { x: number; y: number } }) => {
    isDragging.current = false;
    // Snap the motion values back to origin — the parent will update the absolute position
    controls.start({ scale: 1, zIndex: 1 });
    x.set(0);
    y.set(0);
    onSnap?.(info.offset.x, info.offset.y);
    // Allow click events again after a short delay
    setTimeout(() => { clickBlocked.current = false; }, 120);
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <motion.div
          drag
          dragMomentum={false}
          dragElastic={0}
          style={{ x, y, cursor: "grab", touchAction: "none" }}
          animate={controls}
          transition={{ type: "spring", stiffness: 400, damping: 28 }}
          className={cn(
            "flex flex-col items-center gap-1 p-2 rounded-lg w-24",
            "hover:bg-black/10 dark:hover:bg-white/10 transition-colors",
          )}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onClick={(e) => {
            e.stopPropagation();
            if (clickBlocked.current) return;
          }}
          onDoubleClick={() => {
            if (clickBlocked.current) return;
            openWindow(app.appId, app.name);
          }}
          whileDrag={{ cursor: "grabbing" }}
        >
          <div className="p-3 bg-white/20 dark:bg-white/5 backdrop-blur-sm border border-black/10 dark:border-white/10 rounded-xl shadow-lg">
            <Icon size={32} className="text-slate-600 dark:text-slate-100 drop-shadow-md" />
          </div>
          <span className="text-slate-900 dark:text-white text-[12px] font-medium text-center px-1 rounded truncate w-full drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)] dark:drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
            {app.name}
          </span>
        </motion.div>
      </ContextMenuTrigger>

      <ContextMenuContent className={cn("w-64 rounded-xl border", getGlassStyles(glassMode, "menu"))}>
        <ContextMenuItem
          className="gap-2 font-semibold cursor-pointer focus:bg-blue-500 focus:text-white"
          onClick={() => openWindow(app.appId, app.name)}
        >
          <Play size={16} />
          Open
        </ContextMenuItem>
        <ContextMenuItem
          className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white"
          onClick={() => openWindow(app.appId, app.name)}
        >
          <CopyPlus size={16} />
          Open in New Window
        </ContextMenuItem>

        {app.appId === "resume" && (
          <>
            <ContextMenuSeparator className="bg-black/10 dark:bg-white/10" />
            <ContextMenuItem className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white">
              <Download size={16} />
              Download Resume
            </ContextMenuItem>
          </>
        )}

        {app.appId === "projects" && (
          <>
            <ContextMenuSeparator className="bg-black/10 dark:bg-white/10" />
            <ContextMenuItem className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white">
              <ExternalLink size={16} />
              Open External Link
            </ContextMenuItem>
          </>
        )}

        <ContextMenuSeparator className="bg-black/10 dark:bg-white/10" />
        <ContextMenuItem className="gap-2 opacity-40 cursor-not-allowed" disabled>
          <Edit2 size={16} />
          Rename
        </ContextMenuItem>
        <ContextMenuItem className="gap-2 opacity-40 cursor-not-allowed" disabled>
          <Trash2 size={16} />
          Delete
        </ContextMenuItem>

        <ContextMenuSeparator className="bg-black/10 dark:bg-white/10" />
        <ContextMenuItem className="gap-2 cursor-default focus:bg-blue-500 focus:text-white">
          <Info size={16} />
          Properties
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

