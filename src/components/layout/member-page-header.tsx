import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const illustrations = {
  nutrition: "/medlem/veckomeny.webp",
  training: "/medlem/traning.webp",
  diary: "/medlem/matdagbok.webp",
  shopping: "/medlem/inkopslista.webp",
};

type MemberPageHeaderProps = {
  title: string;
  icon: LucideIcon;
  illustration: keyof typeof illustrations | null;
  actions?: ReactNode;
};

export function MemberPageHeader({
  title,
  icon: Icon,
  illustration,
  actions,
}: MemberPageHeaderProps) {
  return (
    <header
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 sm:gap-x-5",
        actions && "sm:grid-cols-[minmax(0,1fr)_auto_auto]",
      )}
    >
      <h1 className="flex items-center gap-2 font-heading text-2xl font-semibold tracking-tight sm:gap-3">
        <Icon aria-hidden className="size-8 shrink-0 text-primary sm:size-9" />
        {title}
      </h1>
      <div
        className={cn(
          "col-start-2 row-start-1 aspect-3/2 w-18 sm:w-27 lg:w-36",
          actions && "sm:col-start-3",
        )}
      >
        {illustration && (
          <Image
            src={illustrations[illustration]}
            alt=""
            width={432}
            height={288}
            unoptimized
            loading="eager"
            className="h-full w-full object-contain"
          />
        )}
      </div>
      {actions && (
        <div className="col-span-2 row-start-2 flex flex-wrap gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
          {actions}
        </div>
      )}
    </header>
  );
}
