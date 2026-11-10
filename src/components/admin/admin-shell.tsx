import { AdminNav } from "@/components/admin/admin-nav";

type AdminShellProps = {
  children: React.ReactNode;
};

/** Ramen runt adminsidorna: menyn och sidans innehåll. */
export function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-10 lg:py-10">
      <aside className="lg:w-52 lg:shrink-0">
        <p className="mb-3 font-heading text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Admin
        </p>
        <AdminNav />
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
