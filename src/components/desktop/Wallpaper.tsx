"use client";

import { useDesktopStore } from "@/store/useDesktopStore";

export default function Wallpaper() {
  const wallpaper = useDesktopStore((state) => state.wallpaper);

  return (
    <div 
      className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-all duration-1000"
      style={{ backgroundImage: `url(${wallpaper})` }}
    >
      {/* Overlay to ensure readability and add depth */}
      <div className="absolute inset-0 bg-black/10 dark:bg-black/20" />
    </div>
  );
}
