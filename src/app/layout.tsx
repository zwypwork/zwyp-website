import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Young_Serif } from "next/font/google";
import { ServiceWorker } from "@/components/app/service-worker";
import { PageBackground } from "@/components/brand/page-background";
import { SessionProvider } from "@/components/session/session-provider";
import "./globals.css";

const youngSerif = Young_Serif({
  variable: "--font-young-serif",
  subsets: ["latin"],
  weight: "400",
});

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Zwyp: swap what you have for what you want",
    template: "%s · Zwyp",
  },
  description:
    "Zwyp is a barter marketplace. List things you no longer need, find people who have what you want, and swap with no money involved.",
  applicationName: "Zwyp",
  appleWebApp: { capable: true, title: "Zwyp", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f5f2ff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${youngSerif.variable} ${schibsted.variable} h-full`}>
      <body className="min-h-full">
        <PageBackground />
        <SessionProvider>{children}</SessionProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
