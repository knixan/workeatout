"use client";

import { useSyncExternalStore, type ReactNode } from "react";

// Appen körs installerad: Android-appen från PWABuilder, installerad från
// Chrome eller lagd på hemskärmen i iPhone. Alla öppnas utan adressfält.
const INSTALLED_QUERY = "(display-mode: standalone)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(INSTALLED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const isInstalled = () => window.matchMedia(INSTALLED_QUERY).matches;

/**
 * Visar innehållet bara i webbläsaren, inte i den installerade appen (#87).
 * Servern vet inte hur sidan öppnas, så den renderar alltid innehållet. Det
 * döljs direkt efter hydreringen, utan hydreringsfel.
 */
export function HideInInstalledApp({ children }: { children: ReactNode }) {
  const installed = useSyncExternalStore(subscribe, isInstalled, () => false);
  return installed ? null : children;
}
