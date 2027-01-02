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

function getFrostedSurfaceColor(bgColor: string, isLight: boolean): string {
  const clean = bgColor.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const target = isLight ? 0 : 255;
  const mix = isLight ? 0.05 : 0.07;
  const nr = Math.round(r + (target - r) * mix);
  const ng = Math.round(g + (target - g) * mix);
  const nb = Math.round(b + (target - b) * mix);
  return `rgba(${nr}, ${ng}, ${nb}, 0.76)`;
}

export function FullFramePageView({ page }: FullFramePageViewProps) {
  const contentOpacity = useSceneStore((s) => s.contentOpacity);
  const idx = getPageIndexBySlug(page.slug);
  const prevPage = idx > 0 ? PAGES[idx - 1] : null;
  const nextPage = idx < PAGES.length - 1 ? PAGES[idx + 1] : null;

  const isLight = page.themeMode === "light";
  const cardSurfaceBorder = isLight ? "border-black/12" : "border-white/15";
  const frostedSurfaceStyle = {
    backgroundColor: getFrostedSurfaceColor(page.bgColor, isLight),
  };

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
    <div
      className={`h-full w-full overflow-y-auto overflow-x-hidden overscroll-y-contain flex justify-center items-start md:items-center ${
        isInteractive ? "pointer-events-auto" : "pointer-events-none"
      }`}
      style={{ opacity: contentOpacity }}
      aria-hidden={!isInteractive}
    >
      <article
        className="w-full max-w-5xl px-5 sm:px-6 md:px-12 pt-20 pb-12 md:py-20 will-change-[opacity]"
        style={{ color: page.textColor }}
      >
        <div className="flex flex-col gap-6 md:gap-10">
        {/* Eyebrow & Hero */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 font-mono text-xs uppercase tracking-[0.22em] opacity-85">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: page.accentColor }}
            />
            <span>{page.number}</span>
            <span className="opacity-50">/</span>
            <span>{page.category}</span>
            <span
              className={`ml-1 rounded-full border px-2.5 py-0.5 text-[10px] tracking-[0.18em] backdrop-blur-md ${cardSurfaceBorder}`}
              style={frostedSurfaceStyle}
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
          <div
            className={`md:col-span-7 rounded-2xl border p-6 backdrop-blur-md ${cardSurfaceBorder}`}
            style={frostedSurfaceStyle}
          >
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
                className={`rounded-2xl border px-5 py-4 flex items-center justify-between backdrop-blur-md ${cardSurfaceBorder}`}
                style={frostedSurfaceStyle}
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
        <div className="flex flex-nowrap items-center justify-between gap-2 sm:gap-3 pt-2">
          <div className="contents md:flex md:items-center md:gap-3">
            <button
              type="button"
              onClick={() => navigateTo(prevPage)}
              className={`inline-flex items-center rounded-full border px-3.5 sm:px-5 py-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.18em] whitespace-nowrap backdrop-blur-md transition-transform hover:scale-105 ${cardSurfaceBorder}`}
              style={frostedSurfaceStyle}
            >
              ← Back
            </button>

            <a
              href={page.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View on GitHub"
              title="View on GitHub"
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 sm:px-5 py-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.18em] whitespace-nowrap backdrop-blur-md transition-transform hover:scale-105 ${cardSurfaceBorder}`}
              style={frostedSurfaceStyle}
            >
              <svg
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
              >
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
              </svg>
              <span>GitHub ↗</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => navigateTo(nextPage)}
            className="inline-flex items-center rounded-full px-3.5 sm:px-5 py-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.18em] whitespace-nowrap font-semibold transition-transform hover:scale-105"
            style={{
              backgroundColor: page.accentColor,
              color: accentTextColor,
            }}
          >
            Next →
          </button>
        </div>
        </div>
      </article>
    </div>
  );
}
