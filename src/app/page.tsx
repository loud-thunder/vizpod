"use client";

import { useSceneStore } from "@/store/useSceneStore";

export default function GalleryHomePage() {
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const opacity = Math.max(0, 1 - scrollProgress * 3);

  return (
    <div
      className="pointer-events-none flex flex-col items-center justify-start h-full w-full pt-24 md:pt-28 px-6 text-center transition-opacity duration-300"
      style={{ opacity }}
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-zinc-400 mb-3">
        Interactive Spatial Index
      </p>
      <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-zinc-100 max-w-2xl">
        Distinct worlds, starting as cards.
      </h1>
    </div>
  );
}
