export type ThemeMode = "dark" | "light";

export interface PageHighlight {
  label: string;
  value: string;
}

export interface PageConfig {
  id: string;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  bgColor: string;
  secondaryColor: string;
  textColor: string;
  accentColor: string;
  themeMode: ThemeMode;
  description: string;
  highlights: PageHighlight[];
  pillars: string[];
}

export const GALLERY_BG_COLOR = "#09090B";

export const PAGES: PageConfig[] = [
  {
    id: "obsidian",
    slug: "obsidian-studio",
    number: "01",
    title: "Obsidian Studio",
    subtitle: "Spatial computing & real-time WebGL systems",
    category: "Architecture",
    bgColor: "#0F1115",
    secondaryColor: "#1B2028",
    textColor: "#F4F4F5",
    accentColor: "#6EE7B7",
    themeMode: "dark",
    description:
      "We engineer tactile digital environments where shader-driven geometry and crisp typography converge at 120 frames per second.",
    highlights: [
      { label: "Frame Budget", value: "8.3 ms" },
      { label: "Shader Passes", value: "4× MSAA" },
      { label: "Latency", value: "< 12 ms" },
    ],
    pillars: [
      "Custom GLSL vertex displacement & SDF corner morphing",
      "Persistent WebGL canvas across App Router transitions",
      "Zero-jitter scroll-to-frame interpolation",
    ],
  },
  {
    id: "terracotta",
    slug: "terracotta-craft",
    number: "02",
    title: "Terracotta Craft",
    subtitle: "Warm editorial storytelling with physical depth",
    category: "Editorial",
    bgColor: "#C85A32",
    secondaryColor: "#A84522",
    textColor: "#FFF7ED",
    accentColor: "#FDE68A",
    themeMode: "dark",
    description:
      "Inspired by kiln-fired ceramics and mid-century print grids, Terracotta Craft pairs tactile warmth with fluid spatial motion.",
    highlights: [
      { label: "Color Space", value: "Display P3" },
      { label: "Contrast Ratio", value: "7.4 : 1" },
      { label: "Typographic Scale", value: "1.333" },
    ],
    pillars: [
      "Card-owned background flood with seamless clear-color sync",
      "Organic mid-transition surface curvature",
      "Accessible DOM content layered over WebGL",
    ],
  },
  {
    id: "alpine",
    slug: "alpine-mist",
    number: "03",
    title: "Alpine Mist",
    subtitle: "High-key minimalism & Swiss typographic precision",
    category: "Systems",
    bgColor: "#E9ECEF",
    secondaryColor: "#D8DFE6",
    textColor: "#111827",
    accentColor: "#1D4ED8",
    themeMode: "light",
    description:
      "A high-key light canvas engineered for clarity. As the card expands, the HUD and typography automatically invert for crisp legibility.",
    highlights: [
      { label: "Luminance", value: "88%" },
      { label: "Grid Columns", value: "12-col" },
      { label: "Motion Curve", value: "Critically Damped" },
    ],
    pillars: [
      "Automatic light/dark HUD contrast adaptation",
      "Subpixel anti-aliased SDF rounded borders",
      "Instant deep-linking via Next.js App Router",
    ],
  },
  {
    id: "cobalt",
    slug: "cobalt-horizon",
    number: "04",
    title: "Cobalt Horizon",
    subtitle: "Deep-sea telemetry & atmospheric data visualization",
    category: "Telemetry",
    bgColor: "#162955",
    secondaryColor: "#1E3A78",
    textColor: "#F0F9FF",
    accentColor: "#38BDF8",
    themeMode: "dark",
    description:
      "Built for high-density instruments and oceanic scale. Deep cobalt surfaces anchor luminous cyan accents without visual fatigue.",
    highlights: [
      { label: "Viewport Fill", value: "100vw × 100vh" },
      { label: "DPR Scaling", value: "1.0 – 2.0×" },
      { label: "State Sync", value: "Zustand + Lenis" },
    ],
    pillars: [
      "Smooth virtual scroll damping via Lenis",
      "3D arc perspective with pointer-parallax tilt",
      "Bidirectional URL and scroll synchronization",
    ],
  },
  {
    id: "matcha",
    slug: "matcha-atelier",
    number: "05",
    title: "Matcha Atelier",
    subtitle: "Botanical calm & deliberate interactive pacing",
    category: "Craft",
    bgColor: "#2B3A2F",
    secondaryColor: "#384B3D",
    textColor: "#F7FEE7",
    accentColor: "#D9F99D",
    themeMode: "dark",
    description:
      "A grounded, organic palette designed for unhurried exploration. Every scroll gesture resolves with natural physical inertia.",
    highlights: [
      { label: "Damping Factor", value: "0.18 s" },
      { label: "Arc Radius", value: "7.5 units" },
      { label: "Pages", value: "05" },
    ],
    pillars: [
      "Sequential gallery-to-fullscreen progression",
      "Keyboard, wheel, and click navigation",
      "Modular typed page registry",
    ],
  },
];

export function getPageBySlug(slug: string | null | undefined): PageConfig | undefined {
  if (!slug) return undefined;
  return PAGES.find((p) => p.slug === slug);
}

export function getPageIndexBySlug(slug: string | null | undefined): number {
  if (!slug) return -1;
  return PAGES.findIndex((p) => p.slug === slug);
}
