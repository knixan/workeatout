"use client";

import "./globals.css";

import { GlobalErrorView } from "@/components/layout/global-error-view";

// Fel i själva root-layouten (t.ex. att sessionen inte går att läsa till
// navbaren). Next 16: får `error` (unknown) och `retry`.
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <GlobalErrorView error={error} retry={retry} />;
}
