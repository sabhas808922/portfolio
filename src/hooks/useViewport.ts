import { useSyncExternalStore } from "react";

export const TASKBAR_H = 32;
/** Space kept clear at the bottom for the dock */
export const DOCK_H = 88;
const MOBILE_MAX = 768;

const subscribe = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};

/** Reactive viewport size. Uses a desktop default during SSR and hydration. */
export function useViewport() {
  const width = useSyncExternalStore(subscribe, () => window.innerWidth, () => 1440);
  const height = useSyncExternalStore(subscribe, () => window.innerHeight, () => 900);
  return { width, height, isMobile: width < MOBILE_MAX };
}
