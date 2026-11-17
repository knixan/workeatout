import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

import { ROUTES } from "@/lib/routes";
import { withReturnTo } from "@/lib/rules/return-to";

// Snabb omdirigering till inloggningen för den som saknar sessionskaka.
// Det här är INGET skydd: kakan kontrolleras inte och går att förfalska.
// Varje inloggad sida och action kontrollerar sessionen själv (src/lib/session.ts).

export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    // Tillbaka hit efter inloggningen: /logga-in?till=/inkopslista
    const { pathname, search } = request.nextUrl;
    const signIn = withReturnTo(ROUTES.signIn, `${pathname}${search}`);
    return NextResponse.redirect(new URL(signIn, request.url));
  }
  return NextResponse.next();
}

// De inloggade delarna av appen. Ny inloggad sida → lägg till den här.
export const config = {
  matcher: [
    "/vecka/:path*",
    "/inkopslista/:path*",
    "/dagbok/:path*",
    "/konto/:path*",
    "/admin/:path*",
  ],
};
