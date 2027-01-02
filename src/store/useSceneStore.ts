import { create } from "zustand";
import { PAGES, getPageIndexBySlug } from "@/config/pages";

export type TransitionPhase = "idle" | "fading-out" | "background" | "fading-in";

export interface DirectTransition {
  fromSlide: number;
  toSlide: number;
  /** Normalized eased progress [0..1] */
  progress: number;
}

interface SceneState {
  /**
   * Normalized scroll progress:
   * 0 = Loud Thunder Intro
   * 1 = Gallery Arc view
   * 2..PAGES.length + 1 = Card i morphed to full-frame
   */
  scrollProgress: number;
  /**
   * Active non-adjacent slide jump [0..1] without sweeping intermediate slides.
   */
  directTransition: DirectTransition | null;
  transitionPhase: TransitionPhase;
  contentOpacity: number;
  /**
   * Horizontal carousel pan in gallery mode [-1..1]:
   * -1 centers the first card, 0 centers the middle card, +1 centers the last card.
   */
  carouselPan: number;
  /**
   * Discrete card index for 1-card-at-a-time mobile gallery mode [0..PAGES.length - 1].
   */
  mobileCardIndex: number;
  activeSlug: string | null;
  hoveredSlug: string | null;
  audioEnabled: boolean;
  crtEnabled: boolean;
  setScrollProgress: (progress: number) => void;
  setDirectTransition: (transition: DirectTransition | null) => void;
  setTransitionPhase: (phase: TransitionPhase) => void;
  setContentOpacity: (opacity: number) => void;
  setCarouselPan: (pan: number) => void;
  nudgeCarouselPan: (delta: number) => void;
  setMobileCardIndex: (index: number) => void;
  stepMobileCard: (delta: number) => void;
  setActiveSlug: (slug: string | null) => void;
  setHoveredSlug: (slug: string | null) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setCrtEnabled: (enabled: boolean) => void;
  toggleCrt: () => void;
  jumpToSlug: (slug: string | null) => void;
}

export const useSceneStore = create<SceneState>((set) => ({
  scrollProgress: 0,
  directTransition: null,
  transitionPhase: "idle",
  contentOpacity: 1,
  carouselPan: 0,
  mobileCardIndex: 0,
  activeSlug: null,
  hoveredSlug: null,
  audioEnabled: false,
  crtEnabled: true,

  setScrollProgress: (progress) => {
    const clamped = Math.max(0, Math.min(PAGES.length + 1, progress));
    set({ scrollProgress: clamped });
  },

  setDirectTransition: (directTransition) => set({ directTransition }),

  setTransitionPhase: (transitionPhase) => set({ transitionPhase }),

  setContentOpacity: (contentOpacity) => {
    const clamped = Math.max(0, Math.min(1, contentOpacity));
    set({ contentOpacity: clamped });
  },

  setCarouselPan: (pan) => {
    const clamped = Math.max(-1, Math.min(1, pan));
    set({ carouselPan: clamped });
  },

  nudgeCarouselPan: (delta) =>
    set((state) => ({
      carouselPan: Math.max(-1, Math.min(1, state.carouselPan + delta)),
    })),

  setMobileCardIndex: (index) => {
    const clamped = Math.max(0, Math.min(PAGES.length - 1, Math.round(index)));
    set({ mobileCardIndex: clamped });
  },

  stepMobileCard: (delta) =>
    set((state) => ({
      mobileCardIndex: Math.max(
        0,
        Math.min(PAGES.length - 1, state.mobileCardIndex + delta)
      ),
    })),

  setActiveSlug: (slug) => set({ activeSlug: slug }),

  setHoveredSlug: (slug) => set({ hoveredSlug: slug }),

  setAudioEnabled: (audioEnabled) => set({ audioEnabled }),

  setCrtEnabled: (crtEnabled) => set({ crtEnabled }),

  toggleCrt: () => set((state) => ({ crtEnabled: !state.crtEnabled })),

  jumpToSlug: (slug) => {
    if (!slug) {
      set({ activeSlug: null, scrollProgress: 1 });
      return;
    }
    const idx = getPageIndexBySlug(slug);
    if (idx !== -1) {
      set({ activeSlug: slug, scrollProgress: idx + 2, mobileCardIndex: idx });
    }
  },
}));
