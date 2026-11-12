import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type StatusPageProps = {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  /** Knappar och länkar under texten. */
  actions: ReactNode;
};

/**
 * Gemensam layout för 404 och felsidorna: ikon, rubrik, text och vägar
 * vidare. Inga hooks, så den fungerar både i server- och klientkomponenter.
 */
export function StatusPage({
  icon: Icon,
  title,
  children,
  actions,
}: StatusPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <Icon aria-hidden className="size-12 text-secondary" />
      <div className="flex flex-col gap-3">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <div className="text-muted-foreground">{children}</div>
      </div>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        {actions}
      </div>
    </main>
  );
}

/** Klassnamn för länkar och knappar på statussidorna: stora tryckytor. */
export const STATUS_ACTION_CLASS = "h-11 px-5 text-sm font-semibold";
