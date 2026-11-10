// `modal` är parallel route-sloten @modal: receptet i en dialog ovanpå listan
// när man klickar på ett kort. Annars (default.tsx) visas ingenting där.
export default function RecipesLayout({
  children,
  modal,
}: LayoutProps<"/recept">) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
