// better-auths HTTP-endpoints. Bara länkarna i mejlen (/api/auth/verify-email,
// /api/auth/reset-password/<token>) svarar – resten ger 404, se
// src/lib/rules/auth-http.ts. Allt annat går via server actions (auth.api).
import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler(auth);
