"use client";

import { useEffect, useRef } from "react";
import { PAGES } from "@/config/pages";
import {
  DirectTransition,
  TransitionPhase,
  useSceneStore,
} from "@/store/useSceneStore";
import { scrollToProgress } from "@/components/ScrollSyncManager";
import { useIsMobileViewport } from "@/components/canvas/deviceProfile";

function computeSectionState(
  scrollProgress: number,
  directTransition: DirectTransition | null,
  transitionPhase: TransitionPhase,
  contentOpacity: number
) {
  let introOpacity: number;
  let galleryOpacity: number;
  let introTranslateY: number;

  if (directTransition) {
    const { fromSlide, toSlide, progress } = directTransition;
    // Direct jumps use EASE_OUT_EXPO over 1.05s; settle text slightly earlier
    // to avoid a long subpixel creep at the end of the exponential tail.
    const settled = Math.min(1, Math.max(0, progress) / 0.96);

    const fromIntro = fromSlide === 0 ? 1 : 0;
    const toIntro = toSlide === 0 ? 1 : 0;
    introOpacity = fromIntro + (toIntro - fromIntro) * settled;

    const fromGallery = fromSlide === 1 ? 1 : 0;
    const toGallery = toSlide === 1 ? 1 : 0;
    galleryOpacity = fromGallery + (toGallery - fromGallery) * settled;

    const rawY = -(1 - introOpacity) * 24;
    introTranslateY = Math.abs(rawY) < 0.05 ? 0 : rawY;
  } else {
    // Intro fades out as user scrolls 0 -> 0.55
    introOpacity = Math.max(0, 1 - scrollProgress * 2.2);

    // Gallery fades in 0.45 -> 0.9, then out 1.15 -> 1.55
    const galleryIn = Math.max(0, Math.min(1, (scrollProgress - 0.45) / 0.45));
    const galleryOut = Math.max(
      0,
      Math.min(1, 1 - (scrollProgress - 1.15) * 2.5)
    );
    galleryOpacity = scrollProgress <= 1.15 ? galleryIn : galleryOut;

    const rawY = Math.min(0, -scrollProgress * 48);
    introTranslateY = Math.abs(rawY) < 0.05 ? 0 : rawY;
  }

  if (transitionPhase !== "idle") {
    introOpacity *= contentOpacity;
    galleryOpacity *= contentOpacity;
  }

  return {
    introOpacity,
    galleryOpacity,
    introTranslateY,
    introInteractive: introOpacity > 0.2,
    galleryInteractive: galleryOpacity > 0.2,
  };
}

export default function GalleryHomePage() {
  const nudgeCarouselPan = useSceneStore((s) => s.nudgeCarouselPan);
  const mobileCardIndex = useSceneStore((s) => s.mobileCardIndex);
  const stepMobileCard = useSceneStore((s) => s.stepMobileCard);
  const isMobile = useIsMobileViewport();

  const introSectionRef = useRef<HTMLElement>(null);
  const introInteractiveRef = useRef<HTMLDivElement>(null);
  const gallerySectionRef = useRef<HTMLElement>(null);
  const galleryInteractiveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const applyState = (
      scrollProgress: number,
      directTransition: DirectTransition | null,
      transitionPhase: TransitionPhase,
      contentOpacity: number
    ) => {
      const {
        introOpacity,
        galleryOpacity,
        introTranslateY,
        introInteractive,
        galleryInteractive,
      } = computeSectionState(
        scrollProgress,
        directTransition,
        transitionPhase,
        contentOpacity
      );

      const introEl = introSectionRef.current;
      if (introEl) {
        introEl.style.opacity = String(introOpacity);
        introEl.style.transform = `translate3d(0, ${introTranslateY}px, 0)`;
        introEl.setAttribute("aria-hidden", String(!introInteractive));
      }
      if (introInteractiveRef.current) {
        introInteractiveRef.current.style.pointerEvents = introInteractive
          ? "auto"
          : "none";
      }

      const galleryEl = gallerySectionRef.current;
      if (galleryEl) {
        galleryEl.style.opacity = String(galleryOpacity);
        galleryEl.setAttribute("aria-hidden", String(!galleryInteractive));
      }
      if (galleryInteractiveRef.current) {
        galleryInteractiveRef.current.style.pointerEvents = galleryInteractive
          ? "auto"
          : "none";
      }
    };

    const initial = useSceneStore.getState();
    applyState(
      initial.scrollProgress,
      initial.directTransition,
      initial.transitionPhase,
      initial.contentOpacity
    );

    return useSceneStore.subscribe((state, prevState) => {
      if (
        state.scrollProgress !== prevState.scrollProgress ||
        state.directTransition !== prevState.directTransition ||
        state.transitionPhase !== prevState.transitionPhase ||
        state.contentOpacity !== prevState.contentOpacity
      ) {
        applyState(
          state.scrollProgress,
          state.directTransition,
          state.transitionPhase,
          state.contentOpacity
        );
      }
    });
  }, []);

  return (
    <div className="pointer-events-none relative h-full w-full">
      {/* 00: Vizpod Editorial Intro */}
      <section
        ref={introSectionRef}
        className="absolute inset-0 flex flex-col items-center justify-center px-6 pt-16 pb-16 text-center transform-gpu will-change-[transform,opacity]"
      >
        <div
          ref={introInteractiveRef}
          className="max-w-4xl flex flex-col items-center pointer-events-auto"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-black/65 mb-5">
            Vizpod · A/V Creation Suite
          </p>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.03em] text-[#09090B] leading-[1.0] text-balance">
            Turn every feed into a living exhibition.
          </h1>

          <p className="mt-6 text-base sm:text-xl text-black/75 max-w-2xl leading-relaxed text-balance">
            {PAGES.length} bespoke audio-visual instruments for YouTube,
            Instagram, and X. Sculpt beat-synced 3D worlds, live GPU shaders,
            motion manga, and kinetic decks built to stop the scroll.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollToProgress(1)}
              className="rounded-full bg-[#09090B] px-7 py-3 font-mono text-xs uppercase tracking-[0.18em] text-[#FACC15] transition-transform duration-200 hover:scale-105 cursor-pointer"
            >
              Explore {PAGES.length} Tools ↓
            </button>
          </div>
        </div>
      </section>

      {/* 01: 3D Cards Scroller / Gallery Arc */}
      <section
        ref={gallerySectionRef}
        className="absolute inset-0 flex flex-col items-center justify-between w-full h-full pt-24 md:pt-28 pb-24 px-6 text-center transform-gpu will-change-[transform,opacity]"
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-black/65 mb-3">
            Vizpod — A/V Creation Suite
          </p>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-[#09090B] max-w-2xl text-balance">
            {PAGES.length} instruments for viral art.
          </h2>
        </div>

        <div
          ref={galleryInteractiveRef}
          className="flex items-center gap-3 pointer-events-none"
        >
          {isMobile ? (
            <>
              <button
                type="button"
                aria-label="Previous card"
                disabled={mobileCardIndex === 0}
                onClick={() => stepMobileCard(-1)}
                className="min-h-[44px] rounded-full border border-black/20 bg-black/[0.06] px-5 py-2 font-mono text-xs uppercase tracking-[0.18em] text-[#09090B] transition-all hover:bg-black/15 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                ← Prev
              </button>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-black/75 min-w-[56px]">
                {String(mobileCardIndex + 1).padStart(2, "0")} /{" "}
                {String(PAGES.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                aria-label="Next card"
                disabled={mobileCardIndex === PAGES.length - 1}
                onClick={() => stepMobileCard(1)}
                className="min-h-[44px] rounded-full border border-black/20 bg-black/[0.06] px-5 py-2 font-mono text-xs uppercase tracking-[0.18em] text-[#09090B] transition-all hover:bg-black/15 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                Next →
              </button>
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </section>
    </div>
  );
}
