import { create } from "zustand";
import { PAGES, getPageIndexBySlug } from "@/config/pages";

interface SceneState {
  /**
   * Normalized scroll progress:
   * 0 = Gallery Arc view
   * 1..PAGES.length = Card i morphed to full-frame
   */
  scrollProgress: number;
  activeSlug: string | null;
  hoveredSlug: string | null;
  setScrollProgress: (progress: number) => void;
  setActiveSlug: (slug: string | null) => void;
  setHoveredSlug: (slug: string | null) => void;
  jumpToSlug: (slug: string | null) => void;
}

export const useSceneStore = create<SceneState>((set) => ({
  scrollProgress: 0,
  activeSlug: null,
  hoveredSlug: null,

  setScrollProgress: (progress) => {
    const clamped = Math.max(0, Math.min(PAGES.length, progress));
    set({ scrollProgress: clamped });
  },

  setActiveSlug: (slug) => set({ activeSlug: slug }),

  setHoveredSlug: (slug) => set({ hoveredSlug: slug }),

  jumpToSlug: (slug) => {
    if (!slug) {
      set({ activeSlug: null, scrollProgress: 0 });
      return;
    }
    const idx = getPageIndexBySlug(slug);
    if (idx !== -1) {
      set({ activeSlug: slug, scrollProgress: idx + 1 });
    }
  },
}));
