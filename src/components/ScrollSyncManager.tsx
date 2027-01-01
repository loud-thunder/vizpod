"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { usePathname, useRouter } from "next/navigation";
import { PAGES, getPageIndexBySlug } from "@/config/pages";
import { useSceneStore } from "@/store/useSceneStore";

const MAX_SLIDE = PAGES.length + 1;
const TRANSITION_DURATION = 1.05;
const COOLDOWN_MS = 260;
const WHEEL_THRESHOLD = 12;
const TOUCH_THRESHOLD = 36;
const EASE_OUT_EXPO = (t: number) =>
  t === 1 ? 1 : Math.min(1, 1.001 - Math.pow(2, -10 * t));

type GoToSlideFn = (slide: number, immediate?: boolean) => void;

// Global reference so HUD/cards can trigger unstoppable slide-to-slide transitions
let goToSlideGlobal: GoToSlideFn | null = null;

function clampSlide(progress: number): number {
  return Math.max(0, Math.min(MAX_SLIDE, Math.round(progress)));
}

export function scrollToProgress(progress: number, immediate = false) {
  const targetSlide = clampSlide(progress);
  if (goToSlideGlobal) {
    goToSlideGlobal(targetSlide, immediate);
  } else if (typeof window !== "undefined") {
    const targetY = targetSlide * window.innerHeight;
    window.scrollTo({ top: targetY, behavior: immediate ? "auto" : "smooth" });
  }
}

export function ScrollSyncManager() {
  const pathname = usePathname();
  const router = useRouter();
  const setScrollProgress = useSceneStore((s) => s.setScrollProgress);
  const setDirectTransition = useSceneStore((s) => s.setDirectTransition);
  const setActiveSlug = useSceneStore((s) => s.setActiveSlug);

  const isProgrammaticRouteRef = useRef(false);
  const lastSyncedSlugRef = useRef<string | null>(null);
  const initializedRef = useRef(false);

  const currentSlideRef = useRef(0);
  const targetSlideRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const isDirectJumpSnapRef = useRef(false);
  const directJumpRef = useRef<{
    fromSlide: number;
    toSlide: number;
    startTime: number;
  } | null>(null);
  const cooldownUntilRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize Lenis smooth scroll loop & discrete slide controller
  useEffect(() => {
    const lenis = new Lenis({
      duration: TRANSITION_DURATION,
      easing: EASE_OUT_EXPO,
      // Disable free-form Lenis wheel/touch scrolling so slides never underscroll
      virtualScroll: () => false,
    });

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
      directJumpRef.current = null;
      isTransitioningRef.current = false;
      currentSlideRef.current = slide;
      cooldownUntilRef.current = performance.now() + COOLDOWN_MS;
      setDirectTransition(null);
      setScrollProgress(slide);
      syncRouteForSlide(slide);
    };

    const goToSlide: GoToSlideFn = (rawSlide, immediate = false) => {
      const targetSlide = clampSlide(rawSlide);
      const prevSlide = currentSlideRef.current;

      // Unstoppable transition lock: ignore new requests while a transition is in flight
      if (!immediate && isTransitioningRef.current) {
        return;
      }

      if (!immediate && targetSlide === prevSlide) {
        return;
      }

      const vh = window.innerHeight || 1;
      const targetY = targetSlide * vh;

      targetSlideRef.current = targetSlide;
      currentSlideRef.current = targetSlide;

      if (immediate) {
        if (safetyTimerRef.current) {
          clearTimeout(safetyTimerRef.current);
          safetyTimerRef.current = null;
        }
        directJumpRef.current = null;
        isTransitioningRef.current = false;
        setDirectTransition(null);
        isDirectJumpSnapRef.current = true;
        lenis.scrollTo(targetY, { immediate: true, force: true });
        isDirectJumpSnapRef.current = false;
        setScrollProgress(targetSlide);
        return;
      }

      isTransitioningRef.current = true;
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
      }
      safetyTimerRef.current = setTimeout(() => {
        if (isTransitioningRef.current) {
          finishTransition(targetSlide);
        }
      }, TRANSITION_DURATION * 1000 + 180);

      // Non-adjacent jump: morph/crossfade directly without sweeping intermediate slides
      if (Math.abs(targetSlide - prevSlide) > 1) {
        const nextSlug =
          targetSlide >= 2 ? PAGES[targetSlide - 2]?.slug ?? null : null;
        setActiveSlug(nextSlug);

        isDirectJumpSnapRef.current = true;
        lenis.scrollTo(targetY, { immediate: true, force: true });
        isDirectJumpSnapRef.current = false;

        directJumpRef.current = {
          fromSlide: prevSlide,
          toSlide: targetSlide,
          startTime: performance.now(),
        };
        setDirectTransition({
          fromSlide: prevSlide,
          toSlide: targetSlide,
          progress: 0,
        });
        return;
      }

      directJumpRef.current = null;
      setDirectTransition(null);

      lenis.scrollTo(targetY, {
        immediate: false,
        force: true,
        lock: true,
        duration: TRANSITION_DURATION,
        easing: EASE_OUT_EXPO,
        onComplete: () => {
          finishTransition(targetSlide);
        },
      });
    };

    goToSlideGlobal = goToSlide;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);

      const dj = directJumpRef.current;
      if (dj) {
        const elapsed =
          (performance.now() - dj.startTime) / (TRANSITION_DURATION * 1000);
        const rawT = Math.max(0, Math.min(1, elapsed));
        const easedT = EASE_OUT_EXPO(rawT);

        if (rawT >= 1) {
          finishTransition(dj.toSlide);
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

    lenis.on("scroll", ({ scroll }: { scroll: number }) => {
      if (isDirectJumpSnapRef.current || directJumpRef.current) {
        return;
      }
      const vh = window.innerHeight || 1;
      const progress = scroll / vh;
      setScrollProgress(progress);

      // Only sync route once close to the target slide (prevents intermediate route thrashing)
      if (Math.abs(progress - targetSlideRef.current) < 0.35) {
        syncRouteForSlide(targetSlideRef.current);
      }
    });

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();

      if (
        isTransitioningRef.current ||
        performance.now() < cooldownUntilRef.current
      ) {
        return;
      }

      // Ignore horizontal-dominant gestures and tiny trackpad jitter
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (Math.abs(e.deltaY) < WHEEL_THRESHOLD) return;

      const dir = e.deltaY > 0 ? 1 : -1;
      goToSlide(currentSlideRef.current + dir);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.cancelable) {
        e.preventDefault();
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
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
      }
    };

    const onResize = () => {
      if (!isTransitioningRef.current) {
        const targetY = currentSlideRef.current * (window.innerHeight || 1);
        lenis.scrollTo(targetY, { immediate: true, force: true });
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
      directJumpRef.current = null;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      goToSlideGlobal = null;
      lenis.destroy();
    };
  }, [router, setActiveSlug, setDirectTransition, setScrollProgress]);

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
        scrollToProgress(targetSlide, !initializedRef.current);
      }
    } else {
      lastSyncedSlugRef.current = null;
      setActiveSlug(null);
      if (!isTransitioningRef.current) {
        const fallbackSlide = currentSlideRef.current <= 1 ? currentSlideRef.current : 0;
        if (!initializedRef.current) {
          setScrollProgress(fallbackSlide);
        }
        scrollToProgress(fallbackSlide, !initializedRef.current);
      }
    }

    initializedRef.current = true;
  }, [pathname, setActiveSlug, setScrollProgress]);

  return null;
}
