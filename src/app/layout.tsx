import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PAGES } from "@/config/pages";
import {
  AUTHOR_NAME,
  AUTHOR_URL,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/config/site";
import { DeferredWebGLStage } from "@/components/canvas/DeferredWebGLStage";
import { ScrollSyncManager } from "@/components/ScrollSyncManager";
import { HudOverlay } from "@/components/HudOverlay";
import { CrtScreenOverlay } from "@/components/CrtScreenOverlay";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteDescription = `Audio-visual instruments for artists turning YouTube, Instagram, and X into living galleries. Explore ${PAGES.length} bespoke tools for kinetic 3D, live shaders, and sonic motion.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: siteDescription,
  applicationName: SITE_NAME,
  keywords: [
    "Vizpod",
    "audio-visual",
    "A/V creation suite",
    "kinetic 3D",
    "GPU shaders",
    "Blender",
    "creative coding",
    "music visualizer",
    "generative art",
    "Leonid Medovyy",
  ],
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_URL }],
  creator: AUTHOR_NAME,
  publisher: AUTHOR_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: siteDescription,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="bg-[#FACC15] text-[#09090B] selection:bg-black/15">
        {/* Persistent 3D WebGL Canvas (deferred past first paint) */}
        <DeferredWebGLStage />

        {/* Persistent Smooth Scroll & Route Sync */}
        <ScrollSyncManager />

        {/* Persistent Contrast-Aware HUD */}
        <HudOverlay />

        {/* Fixed Route Content Layer */}
        <main className="fixed inset-0 z-10 pointer-events-none flex items-center justify-center">
          {children}
        </main>

        {/* Lightweight CRT Scanline & Vignette Overlay */}
        <CrtScreenOverlay />
      </body>
    </html>
  );
}
