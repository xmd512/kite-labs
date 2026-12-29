import type { Metadata, Viewport } from "next";
import { Anybody, Hanken_Grotesk } from "next/font/google";
import { SITE } from "@/domain/describe";
import { Offline } from "@/components/offline";
import { SKY } from "@/light/skies";
import { Sky } from "@/light/sky";
import "./globals.css";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody" });
const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Kite: good places to put your phone away in Austin", template: "%s | Kite" },
  description:
    "Three good places to be in person in Austin tonight, and what each one says about phones. Bathhouses, saunas, padel, coworking, rooftops and clubs.",
  openGraph: { siteName: "Kite", type: "website" },
  appleWebApp: { capable: true, title: "Kite", statusBarStyle: "default" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: SKY.dusk.field };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <Sky />
        {children}
        <Offline />
      </body>
    </html>
  );
}
