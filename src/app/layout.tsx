import type { Metadata, Viewport } from "next";
import { Geist, Inter } from "next/font/google";
import "./globals.css";
import "./depth.css";
import "./flow.css";
import "./card-motion.css";
import "./cinematic.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HideOnLanding from "@/components/HideOnLanding";
import ScrollToggle from "@/components/ScrollToggle";
import BookDemo from "@/components/BookDemo";
import AskBot from "@/components/AskBot";
import Toaster from "@/components/Toaster";
import DealPopup from "@/components/offers/DealPopup";
import { todayIn } from "@/lib/deals";
import Motion3D from "@/components/Motion3D";
import OwnMotion from "@/components/OwnMotion";
import "@/components/art/showcase.css";
// theme tokens and brand colour last, so they settle every section (light and dark)
import "./theme.css";
import SalesforgeTracking from "@/components/SalesforgeTracking";
import { SITE } from "@/content/pages";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | ${SITE.tagline}`, template: "%s" },
  description: SITE.description,
  openGraph: { type: "website", siteName: SITE.name, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#06080c" };

// Runs before first paint: saved choice first, otherwise the system setting.
const THEME_SCRIPT = `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"light"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" data-theme="light" suppressHydrationWarning className={`${inter.variable} ${geist.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-2 focus:left-2 focus:bg-white focus:px-4 focus:py-2 focus:rounded">
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <HideOnLanding><Footer /></HideOnLanding>
        <ScrollToggle />
        <AskBot />
        <Toaster />
        <HideOnLanding><DealPopup buildDay={todayIn()} /></HideOnLanding>
        <BookDemo />
        <Motion3D />
        <OwnMotion />
        <SalesforgeTracking />
      </body>
    </html>
  );
}
