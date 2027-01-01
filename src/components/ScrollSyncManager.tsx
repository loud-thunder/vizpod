"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { usePathname, useRouter } from "next/navigation";
import { PAGES, getPageIndexBySlug } from "@/config/pages";
import { useSceneStore } from "@/store/useSceneStore";

// Global reference so HUD/cards can trigger smooth Lenis scroll-to
let lenisInstance: Lenis | null = null;
let programmaticTargetProgress: number | null = null;

export function scrollToProgress(progress: number, immediate = false) {
  const clamped = Math.max(0, Math.min(PAGES.length + 1, progress));
  programmaticTargetProgress = immediate ? null : clamped;
  const targetY = clamped * window.innerHeight;
  if (lenisInstance) {
    lenisInstance.scrollTo(targetY, { immediate });
  } else {
    window.scrollTo({ top: targetY, behavior: immediate ? "auto" : "smooth" });
  }
}

export function ScrollSyncManager() {
  const pathname = usePathname();
  const router = useRouter();
  const setScrollProgress = useSceneStore((s) => s.setScrollProgress);
  const setActiveSlug = useSceneStore((s) => s.setActiveSlug);

  const isProgrammaticRouteRef = useRef(false);
  const lastSyncedSlugRef = useRef<string | null>(null);
  const initializedRef = useRef(false);

  // Initialize Lenis smooth scroll loop
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisInstance = lenis;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    lenis.on("scroll", ({ scroll }: { scroll: number }) => {
      const vh = window.innerHeight || 1;
      const progress = scroll / vh;
      setScrollProgress(progress);

      // Skip intermediate route updates while a programmatic jump is in flight
      if (programmaticTargetProgress !== null) {
        if (Math.abs(progress - programmaticTargetProgress) < 0.15) {
          programmaticTargetProgress = null;
        } else {
          return;
        }
      }

      // Determine if scroll is within a card's full-frame threshold (offset by 2: 0=Intro, 1=Gallery)
      let nextSlug: string | null = null;
      for (let i = 0; i < PAGES.length; i++) {
        if (Math.abs(progress - (i + 2)) < 0.32) {
          nextSlug = PAGES[i].slug;
          break;
        }
      }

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
    });

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisInstance = null;
    };
  }, [router, setActiveSlug, setScrollProgress]);

  // Sync incoming URL changes (deep-links, back/forward, Link clicks) to scroll position
  useEffect(() => {
    if (isProgrammaticRouteRef.current) {
      isProgrammaticRouteRef.current = false;
      return;
    }

    const match = pathname.match(/^\/pages\/([^/]+)$/);
    const slug = match ? match[1] : null;
    const idx = getPageIndexBySlug(slug);

    if (slug && idx !== -1) {
      lastSyncedSlugRef.current = slug;
      setActiveSlug(slug);
      setScrollProgress(idx + 2);
      scrollToProgress(idx + 2, !initializedRef.current);
    } else {
      lastSyncedSlugRef.current = null;
      setActiveSlug(null);
      if (programmaticTargetProgress === null) {
        setScrollProgress(0);
        scrollToProgress(0, !initializedRef.current);
      }
    }

    initializedRef.current = true;
  }, [pathname, setActiveSlug, setScrollProgress]);

  return null;
}
