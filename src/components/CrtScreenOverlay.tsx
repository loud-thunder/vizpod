"use client";

import { useSceneStore } from "@/store/useSceneStore";

/**
 * Lightweight pointer-events-none CRT scanline overlay applied above HTML/DOM
 * layers so typography shares the CRT glass texture without blurring text or
 * blocking interaction.
 */
export function CrtScreenOverlay() {
  const crtEnabled = useSceneStore((s) => s.crtEnabled);

  if (!crtEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 select-none"
    >
      {/* Fine horizontal CRT scanlines */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0px, transparent 2px, rgba(0, 0, 0, 0.025) 2px, rgba(0, 0, 0, 0.025) 3px)",
        }}
      />
    </div>
  );
}
