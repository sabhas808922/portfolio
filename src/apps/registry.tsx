"use client";

import dynamic from "next/dynamic";

// Lazy load app components for better performance
const AboutApp = dynamic(() => import("@/apps/AboutApp"), { ssr: false });
const ProjectsApp = dynamic(() => import("@/apps/ProjectsApp"), { ssr: false });
const TerminalApp = dynamic(() => import("@/apps/TerminalApp"), { ssr: false });
const SettingsApp = dynamic(() => import("@/apps/SettingsApp"), { ssr: false });
const ChatApp = dynamic(() => import("@/apps/ChatApp"), { ssr: false });
const SocialApp = dynamic(() => import("@/apps/SocialApp"), { ssr: false });
const ResumeApp = dynamic(() => import("@/apps/ResumeApp"), { ssr: false });

export const appRegistry: Record<string, React.ComponentType> = {
  about: AboutApp,
  projects: ProjectsApp,
  terminal: TerminalApp,
  settings: SettingsApp,
  resume: ResumeApp,
  contact: ChatApp,
  social: SocialApp,
  gallery: () => <div className="p-4 text-slate-900 dark:text-white">Media Gallery Coming Soon</div>,
  readme: () => <div className="p-8 text-slate-900 dark:text-white max-w-2xl">
    <h1 className="text-3xl font-bold mb-4">Welcome to AbhasOS</h1>
    <p className="mb-4">This is a desktop-inspired portfolio. You can drag windows, open apps from the dock, and explore my work.</p>
    <ul className="list-disc pl-5 space-y-2">
      <li>Double-click desktop icons to open them, or tap on a touchscreen.</li>
      <li>Use the Terminal for a CLI experience.</li>
      <li>Check out &ldquo;About Me&rdquo; to learn more about my journey.</li>
    </ul>
  </div>,
};
