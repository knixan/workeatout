import { NotebookPen } from "lucide-react";

import { LoadingStatus } from "@/components/layout/loading-status";
import { MemberPageHeader } from "@/components/layout/member-page-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main
      aria-busy
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8"
    >
      <LoadingStatus label="Laddar matdagboken" />
      <MemberPageHeader
        title="Matdagbok"
        icon={NotebookPen}
        illustration="diary"
      />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-32 w-full rounded-2xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
    </main>
  );
}
