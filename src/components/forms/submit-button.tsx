import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SubmitButtonProps = Omit<React.ComponentProps<typeof Button>, "type"> & {
  /** Sant medan formuläret skickas – knappen är då avstängd och visar `pendingText`. */
  pending: boolean;
  pendingText: string;
};

/** Stor knapp över hela bredden, för formulär i mobilen. */
export function SubmitButton({
  pending,
  pendingText,
  children,
  className,
  ...props
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      disabled={pending}
      aria-busy={pending || undefined}
      className={cn(
        "h-11 w-full text-sm font-semibold hover:bg-primary-hover active:bg-primary-active",
        className,
      )}
      {...props}
    >
      {pending ? pendingText : children}
    </Button>
  );
}
