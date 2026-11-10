import { AdminPageHeader } from "@/components/admin/admin-page-header";

type AdminPlaceholderProps = {
  title: string;
  /** Kortet där sidan byggs, t.ex. 26. */
  issue: number;
};

/** Tillfällig adminsida tills dess kort är byggt – så att menyn inte ger 404. */
export function AdminPlaceholder({ title, issue }: AdminPlaceholderProps) {
  return (
    <>
      <AdminPageHeader title={title} />
      <p className="rounded-xl border border-dashed border-border-strong bg-card p-6 text-muted-foreground">
        Den här sidan är inte byggd än (#{issue}).
      </p>
    </>
  );
}
