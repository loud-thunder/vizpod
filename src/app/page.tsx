"use client";

import { useSceneStore } from "@/store/useSceneStore";
import { scrollToProgress } from "@/components/ScrollSyncManager";

const LOUD_THUNDER_PILLARS = [
  "Transparent Control",
  "Deterministic Rigor",
  "Hybrid Video Synthesis",
  "Live Feedback",
];

export default function GalleryHomePage() {
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const directTransition = useSceneStore((s) => s.directTransition);
  const nudgeCarouselPan = useSceneStore((s) => s.nudgeCarouselPan);

  let introOpacity: number;
  let galleryOpacity: number;
  let introTranslateY: number;

  if (directTransition) {
    const { fromSlide, toSlide, progress } = directTransition;
    const fromIntro = fromSlide === 0 ? 1 : 0;
    const toIntro = toSlide === 0 ? 1 : 0;
    introOpacity = fromIntro + (toIntro - fromIntro) * progress;

    const fromGallery = fromSlide === 1 ? 1 : 0;
    const toGallery = toSlide === 1 ? 1 : 0;
    galleryOpacity = fromGallery + (toGallery - fromGallery) * progress;

    introTranslateY = -(1 - introOpacity) * 24;
  } else {
    // Intro fades out as user scrolls 0 -> 0.55
    introOpacity = Math.max(0, 1 - scrollProgress * 2.2);

    // Gallery fades in 0.45 -> 0.9, then out 1.15 -> 1.55
    const galleryIn = Math.max(0, Math.min(1, (scrollProgress - 0.45) / 0.45));
    const galleryOut = Math.max(0, Math.min(1, 1 - (scrollProgress - 1.15) * 2.5));
    galleryOpacity = scrollProgress <= 1.15 ? galleryIn : galleryOut;

    introTranslateY = Math.min(0, -scrollProgress * 48);
  }

  const introInteractive = introOpacity > 0.2;
  const galleryInteractive = galleryOpacity > 0.2;

  return (
    <div className="pointer-events-none relative h-full w-full">
      {/* 00: Loud Thunder Editorial Intro */}
      <section
        aria-hidden={!introInteractive}
        className="absolute inset-0 flex flex-col items-center justify-center px-6 pt-16 pb-44 md:pb-52 text-center transition-opacity duration-300"
        style={{
          opacity: introOpacity,
          transform: `translateY(${introTranslateY}px)`,
        }}
      >
        <div
          className={`max-w-3xl flex flex-col items-center ${
            introInteractive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-black/70 mb-4">
            Loud Thunder · Open Source Index
          </p>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-[#09090B] leading-[1.05]">
            Programmable generative art on real-time GPU code.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-black/80 max-w-2xl leading-relaxed">
            Not black-box diffusion or static prompt-and-pray images. Loud Thunder
            uses LLMs as real-time code compilers paired with transparent,
            deterministic graphics pipelines.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {LOUD_THUNDER_PILLARS.map((pillar) => (
              <span
                key={pillar}
                className="rounded-full border border-black/20 bg-black/[0.06] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#09090B]"
              >
                {pillar}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollToProgress(1)}
              className="rounded-full bg-[#09090B] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-[#FACC15] transition-transform duration-200 hover:scale-105 cursor-pointer"
            >
              Explore 11 Studios ↓
            </button>

            <a
              href="https://github.com/loud-thunder"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-black/25 bg-black/[0.05] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-[#09090B] transition-colors hover:bg-black/15"
            >
              github.com/loud-thunder ↗
            </a>
          </div>
        </div>
      </section>

      {/* 01: 3D Cards Scroller / Gallery Arc */}
      <section
        aria-hidden={!galleryInteractive}
        className="absolute inset-0 flex flex-col items-center justify-between w-full h-full pt-24 md:pt-28 pb-24 px-6 text-center transition-opacity duration-300"
        style={{ opacity: galleryOpacity }}
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-black/65 mb-3">
            Loud Thunder — Open Source Index
          </p>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-[#09090B] max-w-2xl">
            11 creative studios, starting as cards.
          </h2>
        </div>

        <div
          className={`flex items-center gap-3 ${
            galleryInteractive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <button
            type="button"
            aria-label="Pan carousel left"
            onClick={() => nudgeCarouselPan(-0.28)}
            className="rounded-full border border-black/20 bg-black/[0.06] px-4 py-1.5 font-mono text-xs uppercase tracking-[0.18em] text-[#09090B] transition-all hover:bg-black/15 cursor-pointer"
          >
            ← Pan
          </button>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-black/65">
            Move pointer or pan
          </span>
          <button
            type="button"
            aria-label="Pan carousel right"
            onClick={() => nudgeCarouselPan(0.28)}
            className="rounded-full border border-black/20 bg-black/[0.06] px-4 py-1.5 font-mono text-xs uppercase tracking-[0.18em] text-[#09090B] transition-all hover:bg-black/15 cursor-pointer"
          >
            Pan →
          </button>
        </div>
      </section>
    </div>
  );
}
