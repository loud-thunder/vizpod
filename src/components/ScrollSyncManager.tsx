"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PAGES, getPageIndexBySlug } from "@/config/pages";
import { useSceneStore } from "@/store/useSceneStore";
import { isMobileViewport } from "./canvas/deviceProfile";

const MAX_SLIDE = PAGES.length + 1;
const INTRO_GALLERY_DURATION = 0.5;
const FADE_OUT_MS = 120;
const BACKGROUND_DURATION = 0.4;
const FADE_IN_MS = 150;
const COOLDOWN_MS = 80;
const WHEEL_THRESHOLD = 15;
const WHEEL_ACCUM_RESET_MS = 150;
const WHEEL_QUIET_GAP_MS = 140;
const TOUCH_THRESHOLD = 14;
const EASE_OUT_CUBIC = (t: number) => 1 - Math.pow(1 - t, 3);
const EASE_OUT_EXPO = (t: number) =>
  t === 1 ? 1 : Math.min(1, 1.001 - Math.pow(2, -10 * t));

type GoToSlideFn = (
  slide: number,
  immediate?: boolean,
  skipFadeOut?: boolean
) => void;

// Global reference so HUD/cards can trigger unstoppable slide-to-slide transitions
let goToSlideGlobal: GoToSlideFn | null = null;

function clampSlide(progress: number): number {
  return Math.max(0, Math.min(MAX_SLIDE, Math.round(progress)));
}

export function scrollToProgress(
  progress: number,
  immediate = false,
  skipFadeOut = false
) {
  const targetSlide = clampSlide(progress);
  if (goToSlideGlobal) {
    goToSlideGlobal(targetSlide, immediate, skipFadeOut);
  }
}

export function ScrollSyncManager() {
  const pathname = usePathname();
  const router = useRouter();
  const setScrollProgress = useSceneStore((s) => s.setScrollProgress);
  const setDirectTransition = useSceneStore((s) => s.setDirectTransition);
  const setTransitionPhase = useSceneStore((s) => s.setTransitionPhase);
  const setContentOpacity = useSceneStore((s) => s.setContentOpacity);
  const setActiveSlug = useSceneStore((s) => s.setActiveSlug);

  const isProgrammaticRouteRef = useRef(false);
  const lastSyncedSlugRef = useRef<string | null>(null);
  const initializedRef = useRef(false);

  const currentSlideRef = useRef(0);
  const targetSlideRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const scrollTweenRef = useRef<{
    fromSlide: number;
    toSlide: number;
    startTime: number;
    durationMs: number;
    onComplete: () => void;
  } | null>(null);
  const directJumpRef = useRef<{
    fromSlide: number;
    toSlide: number;
    startTime: number;
  } | null>(null);
  const phaseAnimRef = useRef<{
    phase: "fading-out" | "fading-in";
    fromSlide: number;
    toSlide: number;
    startTime: number;
  } | null>(null);
  const cooldownUntilRef = useRef(0);
  const wheelAccumRef = useRef(0);
  const wheelLastTimeRef = useRef(0);
  const wheelGatedRef = useRef(false);
  const wheelPrevAbsDeltaRef = useRef(0);
  const wheelLastDirRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize discrete slide controller & requestAnimationFrame tween loop
  useEffect(() => {
    const syncRouteForSlide = (slide: number) => {
      const nextSlug = slide >= 2 ? PAGES[slide - 2]?.slug ?? null : null;
      if (nextSlug !== lastSyncedSlugRef.current) {
        lastSyncedSlugRef.current = nextSlug;
        setActiveSlug(nextSlug);
        isProgrammaticRouteRef.current = true;
        if (nextSlug) {
          router.replace(`/pages/${nextSlug}`, { scroll: false });
        } else {
          router.replace("/", { scroll: false });
        }
      }
    };

    const finishTransition = (slide: number) => {
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
      scrollTweenRef.current = null;
      directJumpRef.current = null;
      phaseAnimRef.current = null;
      isTransitioningRef.current = false;
      currentSlideRef.current = slide;
      cooldownUntilRef.current = performance.now() + COOLDOWN_MS;
      setDirectTransition(null);
      setTransitionPhase("idle");
      setContentOpacity(1);
      setScrollProgress(slide);
      syncRouteForSlide(slide);
    };

    const startFadeInPhase = (fromSlide: number, toSlide: number) => {
      directJumpRef.current = null;
      setDirectTransition(null);
      setScrollProgress(toSlide);
      setTransitionPhase("fading-in");
      setContentOpacity(0);
      phaseAnimRef.current = {
        phase: "fading-in",
        fromSlide,
        toSlide,
        startTime: performance.now(),
      };
    };

    const startBackgroundPhase = (fromSlide: number, toSlide: number) => {
      setTransitionPhase("background");
      setContentOpacity(0);
      syncRouteForSlide(toSlide);

      const isSlideToSlide = fromSlide >= 2 && toSlide >= 2;
      // Direct crossfade for any slide-to-slide transition (adjacent or non-adjacent)
      // and non-adjacent jumps (e.g. Gallery <-> distant slide)
      if (isSlideToSlide || Math.abs(toSlide - fromSlide) > 1) {
        scrollTweenRef.current = null;
        directJumpRef.current = {
          fromSlide,
          toSlide,
          startTime: performance.now(),
        };
        setDirectTransition({
          fromSlide,
          toSlide,
          progress: 0,
        });
        return;
      }

      directJumpRef.current = null;
      setDirectTransition(null);

      scrollTweenRef.current = {
        fromSlide,
        toSlide,
        startTime: performance.now(),
        durationMs: BACKGROUND_DURATION * 1000,
        onComplete: () => {
          startFadeInPhase(fromSlide, toSlide);
        },
      };
    };

    const goToSlide: GoToSlideFn = (
      rawSlide,
      immediate = false,
      skipFadeOut = false
    ) => {
      const targetSlide = clampSlide(rawSlide);
      const prevSlide = currentSlideRef.current;

      // Unstoppable transition lock: ignore new requests while a transition is in flight
      if (!immediate && isTransitioningRef.current) {
        return;
      }

      if (!immediate && targetSlide === prevSlide) {
        return;
      }

      targetSlideRef.current = targetSlide;
      currentSlideRef.current = targetSlide;

      if (immediate) {
        if (safetyTimerRef.current) {
          clearTimeout(safetyTimerRef.current);
          safetyTimerRef.current = null;
        }
        scrollTweenRef.current = null;
        directJumpRef.current = null;
        phaseAnimRef.current = null;
        isTransitioningRef.current = false;
        setDirectTransition(null);
        setTransitionPhase("idle");
        setContentOpacity(1);
        setScrollProgress(targetSlide);
        return;
      }

      isTransitioningRef.current = true;

      // Preserve existing cross-fade for Intro <-> Gallery (0 <-> 1)
      const isIntroGalleryOnly = prevSlide <= 1 && targetSlide <= 1;
      if (isIntroGalleryOnly) {
        if (safetyTimerRef.current) {
          clearTimeout(safetyTimerRef.current);
        }
        safetyTimerRef.current = setTimeout(() => {
          if (isTransitioningRef.current) {
            finishTransition(targetSlide);
          }
        }, INTRO_GALLERY_DURATION * 1000 + 180);

        directJumpRef.current = null;
        phaseAnimRef.current = null;
        setDirectTransition(null);
        setTransitionPhase("idle");
        setContentOpacity(1);

        scrollTweenRef.current = {
          fromSlide: prevSlide,
          toSlide: targetSlide,
          startTime: performance.now(),
          durationMs: INTRO_GALLERY_DURATION * 1000,
          onComplete: () => {
            finishTransition(targetSlide);
          },
        };
        return;
      }

      // 3-phase sequence for transitions involving Studio slides (>= 2):
      // 1) Fade out content -> 2) Background transition -> 3) Fade in content
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
      }
      safetyTimerRef.current = setTimeout(() => {
        if (isTransitioningRef.current) {
          finishTransition(targetSlide);
        }
      }, FADE_OUT_MS + BACKGROUND_DURATION * 1000 + FADE_IN_MS + 250);

      if (skipFadeOut) {
        startBackgroundPhase(prevSlide, targetSlide);
        return;
      }

      setTransitionPhase("fading-out");
      setContentOpacity(1);
      phaseAnimRef.current = {
        phase: "fading-out",
        fromSlide: prevSlide,
        toSlide: targetSlide,
        startTime: performance.now(),
      };
    };

    goToSlideGlobal = goToSlide;

    let rafId = 0;
    function raf() {
      const now = performance.now();

      const st = scrollTweenRef.current;
      if (st) {
        const rawT = Math.max(0, Math.min(1, (now - st.startTime) / st.durationMs));
        const easedT = EASE_OUT_EXPO(rawT);
        const progress = st.fromSlide + (st.toSlide - st.fromSlide) * easedT;
        setScrollProgress(progress);

        // For Intro <-> Gallery, sync route once close to target slide
        if (
          useSceneStore.getState().transitionPhase === "idle" &&
          Math.abs(progress - targetSlideRef.current) < 0.35
        ) {
          syncRouteForSlide(targetSlideRef.current);
        }

        if (rawT >= 1) {
          scrollTweenRef.current = null;
          st.onComplete();
        }
      }

      const pa = phaseAnimRef.current;
      if (pa) {
        if (pa.phase === "fading-out") {
          const rawT = Math.max(0, Math.min(1, (now - pa.startTime) / FADE_OUT_MS));
          setContentOpacity(1 - EASE_OUT_CUBIC(rawT));
          if (rawT >= 1) {
            phaseAnimRef.current = null;
            startBackgroundPhase(pa.fromSlide, pa.toSlide);
          }
        } else if (pa.phase === "fading-in") {
          const rawT = Math.max(0, Math.min(1, (now - pa.startTime) / FADE_IN_MS));
          setContentOpacity(EASE_OUT_CUBIC(rawT));
          if (rawT >= 1) {
            phaseAnimRef.current = null;
            finishTransition(pa.toSlide);
          }
        }
      }

      const dj = directJumpRef.current;
      if (dj) {
        const elapsed =
          (now - dj.startTime) / (BACKGROUND_DURATION * 1000);
        const rawT = Math.max(0, Math.min(1, elapsed));
        const easedT = EASE_OUT_EXPO(rawT);

        if (rawT >= 1) {
          startFadeInPhase(dj.fromSlide, dj.toSlide);
        } else {
          setDirectTransition({
            fromSlide: dj.fromSlide,
            toSlide: dj.toSlide,
            progress: easedT,
          });
        }
      }

      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    const onWheel = (e: WheelEvent) => {
      if (isMobileViewport() && currentSlideRef.current >= 2) return;
      e.preventDefault();

      // Ignore horizontal-dominant gestures and zero deltas
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.deltaY === 0) return;

      const now = performance.now();
      const absDelta = Math.abs(e.deltaY);
      const dir = e.deltaY > 0 ? 1 : -1;

      if (isTransitioningRef.current || now < cooldownUntilRef.current) {
        wheelLastTimeRef.current = now;
        wheelPrevAbsDeltaRef.current = absDelta;
        wheelAccumRef.current = 0;
        return;
      }

      if (wheelGatedRef.current) {
        const isQuietGap = now - wheelLastTimeRef.current > WHEEL_QUIET_GAP_MS;
        const isDirectionReversal =
          wheelLastDirRef.current !== 0 && dir !== wheelLastDirRef.current;
        const isFreshFlick =
          absDelta >= WHEEL_THRESHOLD &&
          absDelta > wheelPrevAbsDeltaRef.current * 1.8 &&
          absDelta - wheelPrevAbsDeltaRef.current >= 10;

        if (!isQuietGap && !isDirectionReversal && !isFreshFlick) {
          wheelLastTimeRef.current = now;
          wheelPrevAbsDeltaRef.current = absDelta;
          wheelAccumRef.current = 0;
          return;
        }
        wheelGatedRef.current = false;
      }

      // Reset accumulator after pause or direction reversal
      if (
        now - wheelLastTimeRef.current > WHEEL_ACCUM_RESET_MS ||
        e.deltaY * wheelAccumRef.current < 0
      ) {
        wheelAccumRef.current = 0;
      }
      wheelLastTimeRef.current = now;
      wheelPrevAbsDeltaRef.current = absDelta;
      wheelAccumRef.current += e.deltaY;

      if (Math.abs(wheelAccumRef.current) < WHEEL_THRESHOLD) return;

      const scrollDir = wheelAccumRef.current > 0 ? 1 : -1;
      wheelAccumRef.current = 0;
      wheelLastDirRef.current = scrollDir;
      wheelGatedRef.current = true;
      goToSlide(currentSlideRef.current + scrollDir);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (isMobileViewport() && currentSlideRef.current >= 2) {
        touchStartYRef.current = null;
        return;
      }
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isMobileViewport() && currentSlideRef.current >= 2) return;
      if (e.cancelable) {
        e.preventDefault();
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (isMobileViewport() && currentSlideRef.current >= 2) {
        touchStartYRef.current = null;
        return;
      }
      if (touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - endY;
      touchStartYRef.current = null;

      if (
        isTransitioningRef.current ||
        performance.now() < cooldownUntilRef.current
      ) {
        return;
      }

      if (Math.abs(deltaY) < TOUCH_THRESHOLD) return;
      const dir = deltaY > 0 ? 1 : -1;
      goToSlide(currentSlideRef.current + dir);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!isTransitioningRef.current) {
          goToSlide(currentSlideRef.current + 1);
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!isTransitioningRef.current) {
          goToSlide(currentSlideRef.current - 1);
        }
      } else if (e.key === "ArrowRight" && currentSlideRef.current >= 2) {
        e.preventDefault();
        if (
          !isTransitioningRef.current &&
          performance.now() >= cooldownUntilRef.current &&
          currentSlideRef.current < MAX_SLIDE
        ) {
          goToSlide(currentSlideRef.current + 1);
        }
      } else if (e.key === "ArrowLeft" && currentSlideRef.current >= 2) {
        e.preventDefault();
        if (
          !isTransitioningRef.current &&
          performance.now() >= cooldownUntilRef.current &&
          currentSlideRef.current > 2
        ) {
          goToSlide(currentSlideRef.current - 1);
        }
      } else if (e.key === "Escape" && currentSlideRef.current >= 2) {
        e.preventDefault();
        if (!isTransitioningRef.current) {
          goToSlide(1);
        }
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
      scrollTweenRef.current = null;
      directJumpRef.current = null;
      phaseAnimRef.current = null;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      goToSlideGlobal = null;
    };
  }, [
    router,
    setActiveSlug,
    setContentOpacity,
    setDirectTransition,
    setScrollProgress,
    setTransitionPhase,
  ]);

  // Sync incoming URL changes (deep-links, back/forward, Link clicks) to slide position
  useEffect(() => {
    if (isProgrammaticRouteRef.current) {
      isProgrammaticRouteRef.current = false;
      return;
    }

    const match = pathname.match(/^\/pages\/([^/]+)$/);
    const slug = match ? match[1] : null;
    const idx = getPageIndexBySlug(slug);

    if (slug && idx !== -1) {
      const targetSlide = idx + 2;
      lastSyncedSlugRef.current = slug;
      setActiveSlug(slug);
      if (!(isTransitioningRef.current && targetSlideRef.current === targetSlide)) {
        if (!initializedRef.current) {
          setScrollProgress(targetSlide);
        }
        scrollToProgress(
          targetSlide,
          !initializedRef.current,
          initializedRef.current
        );
      }
    } else {
      lastSyncedSlugRef.current = null;
      setActiveSlug(null);
      if (!isTransitioningRef.current) {
        const fallbackSlide = currentSlideRef.current <= 1 ? currentSlideRef.current : 0;
        if (!initializedRef.current) {
          setScrollProgress(fallbackSlide);
        }
        scrollToProgress(
          fallbackSlide,
          !initializedRef.current,
          initializedRef.current
        );
      }
    }

    initializedRef.current = true;
  }, [pathname, setActiveSlug, setScrollProgress]);

  return null;
}
