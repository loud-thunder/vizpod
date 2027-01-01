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
  title: "Vizpod — Open Source Index",
  description: `Programmable media on deterministic code, not black-box prompts. Explore ${PAGES.length} open-source projects across graphics, audio-reactive video, and Markdown decks.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const scrollTrackHeight = `${(PAGES.length + 2) * 100}vh`;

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
