import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Tilt_Warp } from "next/font/google";
import { ServiceWorker } from "@/components/app/service-worker";
import { SeasonProvider } from "@/components/season/season";
import { SessionProvider } from "@/components/session/session-provider";
import { LOOK_SCRIPT } from "@/lib/look";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo/site";
import { currentSeason } from "@/lib/server/season";
import "./globals.css";

/** Lettering in the manner of shop signs. */
const tiltWarp = Tilt_Warp({
  variable: "--font-tilt-warp",
  subsets: ["latin"],
});

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Zwyp: swap what you have for what you want",
    template: "%s · Zwyp",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const season = await currentSeason();
  return (
    <html lang="en-IN" className={`${tiltWarp.variable} ${schibsted.variable} h-full`} data-theme="light" suppressHydrationWarning>
      <head>
        {/* Changed by the script, so it isn't left to the viewport export, which would put it back. */}
        <meta name="theme-color" content="#ffffff" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <SeasonProvider season={season}>
          <SessionProvider>{children}</SessionProvider>
        </SeasonProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
