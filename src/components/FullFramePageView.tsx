"use client";

import { PageConfig, PAGES, getPageIndexBySlug } from "@/config/pages";
import { useSceneStore } from "@/store/useSceneStore";
import { scrollToProgress } from "./ScrollSyncManager";

interface FullFramePageViewProps {
  page: PageConfig;
}

function getContrastTextColor(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.45 ? "#09090B" : "#FFFFFF";
}

export function FullFramePageView({ page }: FullFramePageViewProps) {
  const contentOpacity = useSceneStore((s) => s.contentOpacity);
  const idx = getPageIndexBySlug(page.slug);
  const prevPage = idx > 0 ? PAGES[idx - 1] : null;
  const nextPage = idx < PAGES.length - 1 ? PAGES[idx + 1] : null;

  const isLight = page.themeMode === "light";
  const cardSurface = isLight
    ? "border-black/10 bg-black/[0.04]"
    : "border-white/15 bg-white/[0.06]";

  const navigateTo = (target: PageConfig | null) => {
    if (!target) {
      scrollToProgress(1);
      return;
    }
    const targetIdx = getPageIndexBySlug(target.slug);
    scrollToProgress(targetIdx + 2);
  };

  const isInteractive = contentOpacity > 0.2;
  const accentTextColor = getContrastTextColor(page.accentColor);

  return (
    <article
      className={`w-full max-w-5xl px-6 md:px-12 py-20 will-change-[opacity] ${
        isInteractive ? "pointer-events-auto" : "pointer-events-none"
      }`}
      style={{ color: page.textColor, opacity: contentOpacity }}
      aria-hidden={!isInteractive}
    >
      <div className="flex flex-col gap-10">
        {/* Eyebrow & Hero */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] opacity-85">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: page.accentColor }}
            />
            <span>{page.number}</span>
            <span className="opacity-50">/</span>
            <span>{page.category}</span>
            <span
              className={`ml-1 rounded-full border px-2.5 py-0.5 text-[10px] tracking-[0.18em] ${cardSurface}`}
            >
              {page.language}
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.02]">
            {page.title}
          </h1>

          <p className="text-lg md:text-2xl opacity-85 max-w-2xl leading-relaxed">
            {page.subtitle}
          </p>
        </div>

        {/* Description + Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className={`md:col-span-7 rounded-2xl border p-6 backdrop-blur-md ${cardSurface}`}>
            <p className="text-base md:text-lg leading-relaxed opacity-90">
              {page.description}
            </p>
            <ul className="mt-6 space-y-2.5 text-sm opacity-85">
              {page.pillars.map((pillar) => (
                <li key={pillar} className="flex items-center gap-2.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: page.accentColor }}
                  />
                  <span>{pillar}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Highlights */}
          <div className="md:col-span-5 grid grid-cols-1 gap-3">
            {page.highlights.map((item) => (
              <div
                key={item.label}
                className={`rounded-2xl border px-5 py-4 flex items-center justify-between backdrop-blur-md ${cardSurface}`}
              >
                <span className="font-mono text-xs uppercase tracking-[0.18em] opacity-70">
                  {item.label}
                </span>
                <span
                  className="text-xl font-semibold tracking-tight"
                  style={{ color: page.accentColor }}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Page Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo(prevPage)}
              className={`rounded-full border px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] transition-transform hover:scale-105 ${cardSurface}`}
            >
              {prevPage ? `← ${prevPage.title}` : "← Back to Gallery"}
            </button>

            <a
              href={page.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`rounded-full border px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] transition-transform hover:scale-105 ${cardSurface}`}
            >
              View on GitHub ↗
            </a>
          </div>

          {nextPage ? (
            <button
              type="button"
              onClick={() => navigateTo(nextPage)}
              className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] font-semibold transition-transform hover:scale-105"
              style={{
                backgroundColor: page.accentColor,
                color: accentTextColor,
              }}
            >
              {nextPage.title} →
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo(null)}
              className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] font-semibold transition-transform hover:scale-105"
              style={{
                backgroundColor: page.accentColor,
                color: accentTextColor,
              }}
            >
              Return to Start ↑
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
