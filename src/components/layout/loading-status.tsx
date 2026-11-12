/**
 * Talar om för skärmläsare att sidan laddas. Skeletten själva är bara dekor.
 * Används i alla loading-vyer, inuti en <main aria-busy>.
 */
export function LoadingStatus({ label }: { label: string }) {
  return (
    <span role="status" className="sr-only">
      {label}
    </span>
  );
}
