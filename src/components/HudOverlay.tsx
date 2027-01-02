"use client";

import {
  GALLERY_ACCENT_COLOR,
  GALLERY_FG_COLOR,
  PAGES,
  getPageBySlug,
} from "@/config/pages";
import { useSceneStore } from "@/store/useSceneStore";
import { scrollToProgress } from "./ScrollSyncManager";

export function HudOverlay() {
  const activeSlug = useSceneStore((s) => s.activeSlug);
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
      className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-6 md:p-10 transition-colors duration-500 transform-gpu"
      style={{ color: fgColor }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleGoIntro}
          className="pointer-events-auto group flex items-center gap-3 text-left focus:outline-none cursor-pointer"
        >
          <span
            className="h-2.5 w-2.5 rounded-full transition-transform duration-300 group-hover:scale-125"
            style={{ backgroundColor: accentColor }}
          />
          <span className="font-mono text-xs uppercase tracking-[0.25em] font-semibold">
            Vizpod
          </span>
        </button>

        {activePage ? (
          <button
            type="button"
            onClick={handleGoGallery}
            className={`pointer-events-auto rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-[0.18em] transition-all duration-300 hover:scale-105 ${
              isLightTheme
                ? "border-black/20 bg-black/5 hover:bg-black/10"
                : "border-white/20 bg-white/10 hover:bg-white/20"
            }`}
          >
            ← Gallery
            <span className="ml-2 opacity-50">· ESC</span>
          </button>
        ) : (
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-70">
            {isIntro ? "Scroll to explore" : "Scroll or select a card"}
          </span>
        )}
      </div>

      {/* Bottom Progress & Quick Jump Dots */}
      <div className="flex items-center justify-between">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-70">
          {activePage
            ? `${activePage.number} / ${String(PAGES.length).padStart(2, "0")} — ${activePage.title}`
            : isIntro
              ? null
              : `00 / ${String(PAGES.length).padStart(2, "0")} — Projects Gallery`}
        </div>

        {!isIntro && (
          <nav
            aria-label="Page navigation"
            className="pointer-events-auto flex items-center gap-2.5"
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
