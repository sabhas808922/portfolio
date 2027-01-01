"use client";

import { useRef } from "react";
import { motion, useMotionValue, useAnimation } from "framer-motion";
import AppIcon from "@/components/os/AppIcon";
import { portfolioConfig } from "@/config/portfolio";
import { downloadResume } from "@/lib/resume";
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
import { Play, Download, ExternalLink } from "lucide-react";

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
  const controls    = useAnimation();
  const x           = useMotionValue(0);
  const y           = useMotionValue(0);
  const isDragging  = useRef(false);
  const clickBlocked = useRef(false);
  const isTouch     = useRef(false);

  const open = () => openWindow(app.appId, app.name);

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
          role="button"
          tabIndex={0}
          aria-label={`Open ${app.name}`}
          onPointerDown={(e) => { isTouch.current = e.pointerType === "touch"; }}
          drag
          dragMomentum={false}
          dragElastic={0}
          style={{ x, y, cursor: "grab", touchAction: "none" }}
          animate={controls}
          transition={{ type: "spring", stiffness: 400, damping: 28 }}
          className={cn(
            "flex flex-col items-center gap-1 p-2 rounded-lg w-24",
            "hover:bg-black/10 dark:hover:bg-white/10 transition-colors",
            "outline-none focus-visible:ring-2 focus-visible:ring-blue-400",
          )}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onClick={(e) => {
            e.stopPropagation();
            // Touch has no reliable double-click, so a single tap opens
            if (isTouch.current && !clickBlocked.current) open();
          }}
          onDoubleClick={() => {
            if (clickBlocked.current || isTouch.current) return;
            open();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              open();
            }
          }}
          whileDrag={{ cursor: "grabbing" }}
        >
          <div className="p-3 bg-black/25 dark:bg-white/5 backdrop-blur-sm border border-white/15 dark:border-white/10 rounded-xl shadow-lg">
            <AppIcon name={app.icon} size={32} className="text-white drop-shadow-md" />
          </div>
          <span className="text-white text-[12px] font-medium text-center px-1 rounded truncate w-full [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
            {app.name}
          </span>
        </motion.div>
      </ContextMenuTrigger>

      <ContextMenuContent className={cn("w-64 rounded-xl border", getGlassStyles(glassMode, "menu"))}>
        <ContextMenuItem
          className="gap-2 font-semibold cursor-pointer focus:bg-blue-500 focus:text-white"
          onClick={open}
        >
          <Play size={16} />
          Open
        </ContextMenuItem>
        {app.appId === "resume" && (
          <>
            <ContextMenuSeparator className="bg-black/10 dark:bg-white/10" />
            <ContextMenuItem
              className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white"
              onClick={async () => { if (!(await downloadResume())) open(); }}
            >
              <Download size={16} />
              Download Resume
            </ContextMenuItem>
          </>
        )}

        {app.appId === "projects" && (
          <>
            <ContextMenuSeparator className="bg-black/10 dark:bg-white/10" />
            <ContextMenuItem
              className="gap-2 cursor-pointer focus:bg-blue-500 focus:text-white"
              onClick={() => window.open(portfolioConfig.socials.github, "_blank", "noopener,noreferrer")}
            >
              <ExternalLink size={16} />
              View GitHub Profile
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}

