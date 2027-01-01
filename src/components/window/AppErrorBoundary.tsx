"use client";

import { Component, type ReactNode } from "react";

/** Keeps a crash in one app from taking down the whole desktop */
export default class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[AbhasOS] App crashed:", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="h-full flex flex-col items-center justify-center gap-4 p-8 text-center text-slate-900 dark:text-white">
        <p>This app stopped working.</p>
        <button
          onClick={() => this.setState({ failed: false })}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500"
        >
          Reopen app
        </button>
      </div>
    );
  }
}
