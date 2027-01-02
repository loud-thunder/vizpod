import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PAGES } from "@/config/pages";
import { WebGLStage } from "@/components/canvas/WebGLStage";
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

export const metadata: Metadata = {
  title: "Vizpod — A/V Creation Suite",
  description: `Audio-visual instruments for artists turning YouTube, Instagram, and X into living galleries. Explore ${PAGES.length} bespoke tools for kinetic 3D, live shaders, and sonic motion.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="bg-[#FACC15] text-[#09090B] selection:bg-black/15">
        {/* Persistent 3D WebGL Canvas */}
        <WebGLStage />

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
