type AuthCardProps = {
  title: string;
  description: string;
  children: React.ReactNode;
  /** Länken under formuläret, t.ex. "Har du redan ett konto? Logga in". */
  footer?: React.ReactNode;
};

/** Ramen runt inloggning och registrering. Överst på sidan i mobilen, centrerad på större skärmar. */
export function AuthCard({
  title,
  description,
  children,
  footer,
}: AuthCardProps) {
  return (
    <main className="flex flex-1 items-start justify-center px-4 py-8 sm:items-center sm:py-16">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <div className="mt-6">{children}</div>
        {footer && (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {footer}
          </p>
        )}
      </div>
    </main>
  );
}
