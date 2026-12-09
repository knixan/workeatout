"use client";

import { RotateCw, WifiOff } from "lucide-react";

import {
  STATUS_ACTION_CLASS,
  StatusPage,
} from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Visas av service workern när en sida inte går att hämta utan nät (#35).
 * Sidan sparas i förväg i webbläsaren och får inte visa något om användaren.
 */
export function OfflineView() {
  return (
    <StatusPage
      icon={WifiOff}
      title="Du är offline"
      actions={
        <Button
          // Laddar om adressen användaren försökte nå, inte /offline.
          onClick={() => window.location.reload()}
          className={cn(STATUS_ACTION_CLASS, "hover:bg-primary-hover")}
        >
          <RotateCw aria-hidden />
          Försök igen
        </Button>
      }
    >
      <p>
        Sidan kunde inte hämtas eftersom telefonen saknar nät just nu.
        Kontrollera wifi eller mobildata och försök igen.
      </p>
    </StatusPage>
  );
}
