"use client";

import { useSceneStore } from "@/store/useSceneStore";

export default function GalleryHomePage() {
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const nudgeCarouselPan = useSceneStore((s) => s.nudgeCarouselPan);
  const opacity = Math.max(0, 1 - scrollProgress * 3);
  const isInteractive = opacity > 0.2;

  return (
    <div
      className="pointer-events-none flex flex-col items-center justify-between h-full w-full pt-24 md:pt-28 pb-24 px-6 text-center transition-opacity duration-300"
      style={{ opacity }}
    >
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-zinc-400 mb-3">
          Loud Thunder — Open Source Index
        </p>
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-zinc-100 max-w-2xl">
          11 creative studios, starting as cards.
        </h1>
      </div>

      <div
        className={`flex items-center gap-3 ${
          isInteractive ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <button
          type="button"
          aria-label="Pan carousel left"
          onClick={() => nudgeCarouselPan(-0.28)}
          className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.18em] text-zinc-300 transition-all hover:bg-white/15 hover:text-white"
        >
          ← Pan
        </button>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
          Move pointer or pan
        </span>
        <button
          type="button"
          aria-label="Pan carousel right"
          onClick={() => nudgeCarouselPan(0.28)}
          className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.18em] text-zinc-300 transition-all hover:bg-white/15 hover:text-white"
        >
          Pan →
        </button>
      </div>
    </div>
  );
}
