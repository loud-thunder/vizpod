import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PAGES } from "@/config/pages";
import { WebGLStage } from "@/components/canvas/WebGLStage";
import { ScrollSyncManager } from "@/components/ScrollSyncManager";
import { HudOverlay } from "@/components/HudOverlay";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vizpod — Scrollable 3D Card Showcase",
  description:
    "A Three.js scrollable experience with distinct pages that morph from 3D cards into full-frame views.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const scrollTrackHeight = `${(PAGES.length + 1) * 100}vh`;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="bg-[#09090B] text-zinc-100 selection:bg-white/20">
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

        {/* Continuous Scroll Track Spacer */}
        <div
          aria-hidden="true"
          className="w-full pointer-events-none"
          style={{ height: scrollTrackHeight }}
        />
      </body>
    </html>
  );
}
