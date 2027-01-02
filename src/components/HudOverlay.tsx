"use client";

import { useEffect } from "react";
import {
  GALLERY_ACCENT_COLOR,
  GALLERY_FG_COLOR,
  PAGES,
  getPageBySlug,
} from "@/config/pages";
import { AUTHOR_NAME, AUTHOR_URL } from "@/config/site";
import { useSceneStore } from "@/store/useSceneStore";
import { toggleAudio } from "@/audio/toneEngine";
import { scrollToProgress } from "./ScrollSyncManager";

export function HudOverlay() {
  const activeSlug = useSceneStore((s) => s.activeSlug);
  const audioEnabled = useSceneStore((s) => s.audioEnabled);
  const crtEnabled = useSceneStore((s) => s.crtEnabled);
  const toggleCrt = useSceneStore((s) => s.toggleCrt);
  const isIntro = useSceneStore((s) => {
    if (s.activeSlug) return false;
    const eff = s.directTransition
      ? s.directTransition.toSlide
      : s.scrollProgress;
    return eff < 0.5;
  });
  const activeDotIndex = useSceneStore((s) => {
    const eff = s.directTransition
      ? s.directTransition.toSlide
      : s.scrollProgress;
    const idx = Math.round(eff) - 2;
    return idx >= 0 && idx < PAGES.length && Math.abs(eff - (idx + 2)) < 0.45
      ? idx
      : -1;
  });
  const activePage = getPageBySlug(activeSlug);

  const isLightTheme = activePage?.themeMode === "light";
  const fgColor = activePage ? activePage.textColor : GALLERY_FG_COLOR;
  const accentColor = activePage ? activePage.accentColor : GALLERY_ACCENT_COLOR;
  const pillSurfaceClass = activePage
    ? isLightTheme
      ? "border-black/20 bg-black/5 hover:bg-black/10"
      : "border-white/20 bg-white/10 hover:bg-white/20"
    : "border-black/20 bg-black/[0.06] hover:bg-black/15";
  const mediaToggleDisplayClass = activePage
    ? "hidden md:inline-flex"
    : "inline-flex";

  useEffect(() => {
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
      if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        void toggleAudio();
      } else if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        toggleCrt();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleCrt]);

  const handleGoIntro = () => {
    scrollToProgress(0);
  };

  const handleGoGallery = () => {
    scrollToProgress(1);
  };

  const handleSelectIndex = (index: number) => {
    scrollToProgress(index + 2);
  };

  return (
    <header
      className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6 md:p-10 transition-colors duration-500 transform-gpu"
      style={{ color: fgColor }}
    >
      {/* Top Bar */}
      <div
        className={`flex items-center justify-between gap-2 ${
          activePage
            ? `rounded-full px-3.5 py-2 backdrop-blur-md border md:rounded-none md:px-0 md:py-0 md:backdrop-blur-none md:border-0 md:bg-transparent ${
                isLightTheme
                  ? "bg-white/70 border-black/10"
                  : "bg-black/45 border-white/10"
              }`
            : ""
        }`}
      >
        <button
          type="button"
          onClick={handleGoIntro}
          className="pointer-events-auto group flex items-center gap-2 sm:gap-3 text-left focus:outline-none cursor-pointer shrink-0"
        >
          <span
            className="h-2.5 w-2.5 rounded-full transition-transform duration-300 group-hover:scale-125"
            style={{ backgroundColor: accentColor }}
          />
          <span className="font-mono text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] font-semibold">
            Vizpod
          </span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {!activePage && (
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.2em] opacity-70 mr-1">
              {isIntro ? "Scroll to explore" : "Scroll or select a card"}
            </span>
          )}

          <button
            type="button"
            onClick={toggleCrt}
            aria-pressed={crtEnabled}
            aria-label={
              crtEnabled
                ? "CRT On · C — disable CRT shader"
                : "CRT Off · C — enable CRT shader"
            }
            title="Toggle CRT scanline & fisheye shader (C)"
            className={`pointer-events-auto ${mediaToggleDisplayClass} items-center gap-1.5 sm:gap-2 rounded-full border px-2.5 sm:px-3.5 py-1.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.18em] transition-all duration-300 hover:scale-105 cursor-pointer whitespace-nowrap ${pillSurfaceClass}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-opacity duration-300 ${
                crtEnabled ? "opacity-100" : "opacity-35"
              }`}
              style={{ backgroundColor: crtEnabled ? accentColor : fgColor }}
              aria-hidden="true"
            />
            <span>{crtEnabled ? "CRT On" : "CRT Off"}</span>
            <span className="hidden md:inline opacity-50">· C</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleAudio()}
            aria-pressed={audioEnabled}
            aria-label={
              audioEnabled
                ? "Sound On · M — mute soundtrack"
                : "Sound Off · M — enable soundtrack"
            }
            title="Toggle procedural IDM soundtrack (M)"
            className={`pointer-events-auto ${mediaToggleDisplayClass} items-center gap-1.5 sm:gap-2 rounded-full border px-2.5 sm:px-3.5 py-1.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.18em] transition-all duration-300 hover:scale-105 cursor-pointer whitespace-nowrap ${pillSurfaceClass}`}
          >
            <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
              <span
                className={`w-[2px] rounded-full transition-all duration-300 ${
                  audioEnabled ? "h-3 animate-pulse" : "h-1 opacity-55"
                }`}
                style={{ backgroundColor: audioEnabled ? accentColor : fgColor }}
              />
              <span
                className={`w-[2px] rounded-full transition-all duration-300 ${
                  audioEnabled ? "h-2 animate-pulse" : "h-1.5 opacity-55"
                }`}
                style={{
                  backgroundColor: audioEnabled ? accentColor : fgColor,
                  animationDelay: "120ms",
                }}
              />
              <span
                className={`w-[2px] rounded-full transition-all duration-300 ${
                  audioEnabled ? "h-2.5 animate-pulse" : "h-1 opacity-55"
                }`}
                style={{
                  backgroundColor: audioEnabled ? accentColor : fgColor,
                  animationDelay: "240ms",
                }}
              />
            </span>
            <span>{audioEnabled ? "Sound On" : "Sound Off"}</span>
            <span className="hidden md:inline opacity-50">· M</span>
          </button>

          {activePage && (
            <button
              type="button"
              onClick={handleGoGallery}
              className={`pointer-events-auto rounded-full border px-2.5 sm:px-4 py-1.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.18em] transition-all duration-300 hover:scale-105 cursor-pointer whitespace-nowrap ${pillSurfaceClass}`}
            >
              ← Gallery
              <span className="hidden sm:inline ml-2 opacity-50">· ESC</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Progress, Footer & Quick Jump Dots */}
      <div className="relative flex flex-col items-center gap-2 md:flex-row md:items-center md:justify-between">
        <div
          className={`font-mono text-[11px] uppercase tracking-[0.2em] opacity-70 ${
            activePage ? "hidden md:block" : ""
          }`}
        >
          {activePage
            ? `${activePage.number} / ${String(PAGES.length).padStart(2, "0")} — ${activePage.title}`
            : isIntro
              ? null
              : `00 / ${String(PAGES.length).padStart(2, "0")} — A/V Suite`}
        </div>

        {!activePage && (
          <footer className="pointer-events-auto font-mono text-[11px] uppercase tracking-[0.2em] opacity-70 md:absolute md:left-1/2 md:-translate-x-1/2">
            Created by{" "}
            <a
              href={AUTHOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 decoration-current/45 hover:opacity-100 hover:decoration-current transition-opacity"
            >
              {AUTHOR_NAME}
            </a>
          </footer>
        )}

        {!isIntro && (
          <nav
            aria-label="Page navigation"
            className="pointer-events-auto hidden md:flex items-center gap-2.5"
          >
            {PAGES.map((page, idx) => {
              const isActive = idx === activeDotIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  aria-label={`Go to ${page.title}`}
                  onClick={() => handleSelectIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive ? "w-6 opacity-100" : "w-2 opacity-40 hover:opacity-75"
                  }`}
                  style={{
                    backgroundColor: isActive ? accentColor : fgColor,
                  }}
                />
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
