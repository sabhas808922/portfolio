"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { dockApps } from "@/config/portfolio";
import { getIconByName } from "@/lib/icons";
import { useWindowStore } from "@/store/useWindowStore";
import { useDesktopStore } from "@/store/useDesktopStore";
import { getGlassStyles } from "@/lib/theme";
import { cn } from "@/lib/utils";

function DockItem({ app, mouseX }: { app: any, mouseX: any }) {
  const ref = useRef<HTMLDivElement>(null);
  const openWindow = useWindowStore((state) => state.openWindow);
  const windows = useWindowStore((state) => state.windows);
  const glassMode = useDesktopStore((state) => state.glassMode);
  
  const isAppOpen = windows.some(w => w.appId === app.appId);

  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-150, 0, 150], [40, 70, 40]);
  const width = useSpring(widthSync, { mass: 0.1, stiffness: 400, damping: 25 });

  const Icon = getIconByName(app.icon);

  return (
    <motion.div
      ref={ref}
      style={{ width }}
      onClick={() => {
        if (isAppOpen) {
          const w = windows.find(win => win.appId === app.appId);
          if (w) {
            const activeWindowId = useWindowStore.getState().activeWindowId;
            if (activeWindowId === w.id && !w.isMinimized) {
              useWindowStore.getState().minimizeWindow(w.id);
              return;
            }
          }
        }
        openWindow(app.appId, app.name);
      }}
      className={cn(
        "aspect-square rounded-xl flex items-center justify-center cursor-pointer relative group transition-colors",
        "hover:bg-white/30 dark:hover:bg-black/50 border",
        getGlassStyles(glassMode, 'dock')
      )}
    >
      <Icon size={24} className="text-slate-700 dark:text-slate-100 drop-shadow-sm" />
      
      {/* Tooltip */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-1.5 os-blur text-slate-900 dark:text-slate-100 text-[11px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-black/10 dark:border-white/10 shadow-lg">
        {app.name}
      </div>

      {/* App Indicator Dot */}
      {isAppOpen && (
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
      )}
    </motion.div>
  );
}

export default function Dock() {
  const mouseX = useMotionValue(Infinity);
  const glassMode = useDesktopStore((state) => state.glassMode);

  return (
    <div className="pointer-events-auto fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
      <motion.div
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className={cn(
          "flex items-end gap-3 px-4 py-3 rounded-2xl shadow-2xl border",
          getGlassStyles(glassMode, 'dock')
        )}
      >
        {dockApps.map((app) => (
          <DockItem key={app.id} app={app} mouseX={mouseX} />
        ))}
      </motion.div>
    </div>
  );
}
