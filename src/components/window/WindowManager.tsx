"use client";

import { useWindowStore } from "@/store/useWindowStore";
import AppErrorBoundary from "./AppErrorBoundary";
import DraggableWindow from "./DraggableWindow";
import { appRegistry } from "@/apps/registry";

export default function WindowManager() {
  const windows = useWindowStore((state) => state.windows);

  return (
    <>
      {windows.map((window) => {
        const AppComponent = appRegistry[window.appId];
        
        return (
          <DraggableWindow key={window.id} window={window}>
            {AppComponent ? (
              <AppErrorBoundary><AppComponent /></AppErrorBoundary>
            ) : (
              <div className="p-4 text-slate-900 dark:text-white">App not found: {window.appId}</div>
            )}
          </DraggableWindow>
        );
      })}
    </>
  );
}
