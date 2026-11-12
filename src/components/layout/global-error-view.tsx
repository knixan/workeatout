"use client";

import { ErrorView } from "@/components/layout/error-view";
import { ThemeProvider } from "@/components/theme/theme-provider";

type GlobalErrorViewProps = {
  error: unknown;
  retry: () => void;
};

/**
 * Felsidan när root-layouten själv kraschar. Den ersätter hela layouten, så
 * den har egen <html> och <body> och ingen navbar eller footer (de kan vara
 * det som gick sönder). ThemeProvider behövs för att mörkt läge ska följa
 * användarens val även här.
 */
export function GlobalErrorView({ error, retry }: GlobalErrorViewProps) {
  return (
    <html lang="sv" suppressHydrationWarning className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <title>Något gick fel – Workeatout</title>
        <ThemeProvider>
          <ErrorView error={error} retry={retry} />
        </ThemeProvider>
      </body>
    </html>
  );
}
