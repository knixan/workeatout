"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Ljust och mörkt läge (next-themes). Sätter klassen `.dark` på <html> innan
 * sidan ritas – därför ingen blinkning. Valet sparas i webbläsarens
 * localStorage, aldrig på servern.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      // Systemets inställning tills användaren väljer själv.
      defaultTheme="system"
      enableSystem
      // Utan den här tonar allt med `transition` långsamt över vid bytet.
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
