type AdminPageHeaderProps = {
  title: string;
  description?: string;
  /** T.ex. en knapp för att skapa nytt – till höger på bred skärm, under i mobilen. */
  action?: React.ReactNode;
};

/** Rubriken överst på en adminsida. */
export function AdminPageHeader({
  title,
  description,
  action,
}: AdminPageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-heading text-2xl font-semibold tracking-tight break-words">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
