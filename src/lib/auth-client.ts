// better-auth i webbläsaren (klientkomponenter). Pratar med
// src/app/api/auth/[...all]/route.ts på samma adress som sidan, så ingen
// baseURL behövs.
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();
