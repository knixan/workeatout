"use client";

import { ErrorView } from "@/components/layout/error-view";

// Next 16: felgränser får `error` (unknown) och `retry`. Fångar fel i alla
// sidor under root-layouten, så navbar och footer finns kvar.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <ErrorView error={error} retry={retry} />;
}
