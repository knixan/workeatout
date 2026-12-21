import { useId } from "react";

import { cn } from "@/lib/utils";

type AccountSectionProps = {
  title: string;
  description?: string;
  /** "danger" för det som inte går att ångra (radera kontot). */
  tone?: "default" | "danger";
  /** Innehållet under texten. Utan det är delen bara rubrik och förklaring. */
  children?: React.ReactNode;
};

/** En del av /konto: rubrik, förklaring och innehåll i en ram. */
export function AccountSection({
  title,
  description,
  tone = "default",
  children,
}: AccountSectionProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "rounded-xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        tone === "danger" ? "border-destructive/40" : "border-border",
      )}
    >
      <h2
        id={headingId}
        className="font-heading text-lg font-semibold tracking-tight"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      {children && <div className="mt-5">{children}</div>}
    </section>
  );
}
