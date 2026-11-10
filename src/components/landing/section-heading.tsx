import type { LucideIcon } from "lucide-react";

type SectionHeadingProps = {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  /** id på rubriken, för `aria-labelledby` på sektionen. */
  id?: string;
};

/** Rubriken över en sektion på startsidan: ikon, rubrik och underrubrik. */
export function SectionHeading({
  icon: Icon,
  title,
  subtitle,
  id,
}: SectionHeadingProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <Icon aria-hidden className="size-9 text-secondary" />
      <h2
        id={id}
        className="mt-3 font-heading text-2xl font-semibold text-primary uppercase md:text-3xl"
      >
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
