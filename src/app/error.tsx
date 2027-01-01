"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="h-dvh flex flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <button onClick={() => unstable_retry()} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">
        Try again
      </button>
    </main>
  );
}
