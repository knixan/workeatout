// better-auth i webbläsaren (klientkomponenter). Pratar med
// src/app/api/auth/[...all]/route.ts på samma adress som sidan, så ingen
// baseURL behövs.
import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { ac, roles } from "@/lib/rules/permissions";

export const authClient = createAuthClient({
  // Samma roller som på servern. Ger `authClient.admin.*` – servern
  // kontrollerar ändå behörigheten vid varje anrop.
  plugins: [adminClient({ ac, roles })],
});
