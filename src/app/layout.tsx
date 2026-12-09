import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Poppins } from "next/font/google";
import { SerwistProvider } from "@serwist/turbopack/react";
import "./globals.css";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Toaster } from "@/components/ui/toast";
import { APP_THEME_COLOR } from "@/lib/pwa/manifest";
import { SITE_URL } from "@/lib/rules/seo";
import { cn } from "@/lib/utils";

// Typsnitt som v1: Inter för text, Poppins för rubriker (font-heading).
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Gör relativa adresser (canonical, Open Graph-bilden) till absoluta, mot
  // den riktiga domänen även när sidan visas på vercel.app.
  metadataBase: new URL(SITE_URL),
  title: "Workeatout",
  description: "Träning och kost – veckomeny och inköpslista.",
  // Installerad på iPhones hemskärm (#35): helskärm utan Safaris adressfält,
  // och statusraden ligger över den mörka navbaren.
  appleWebApp: {
    capable: true,
    title: "Workeatout",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  // Färgen på webbläsarens list i mobilen – samma som navbaren (globals.css).
  themeColor: APP_THEME_COLOR,
  // Sidan får gå ut under iPhones hemknapp, så att env(safe-area-inset-bottom)
  // har ett värde och ikonraden längst ner kan lämna plats.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="sv"
      // next-themes sätter klassen .dark innan React tar över – annars
      // varnar React för att klassen skiljer sig från serverns HTML.
      suppressHydrationWarning
      className={cn(
        "h-full antialiased",
        inter.variable,
        poppins.variable,
        geistMono.variable,
        "font-sans",
      )}
    >
      <body className="flex min-h-full flex-col">
        {/* Registrerar service workern (#35). Av i dev, så att inget cachas
            medan man utvecklar. cacheOnNavigation av: annars sparas varje
            besökt sida, även de med användarens data. */}
        <SerwistProvider
          swUrl="/serwist/sw.js"
          disable={process.env.NODE_ENV === "development"}
          cacheOnNavigation={false}
        >
          <ThemeProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
            <Toaster />
          </ThemeProvider>
        </SerwistProvider>
      </body>
    </html>
  );
}
