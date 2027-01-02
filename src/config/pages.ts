export type ThemeMode = "dark" | "light";
export type ProjectLanguage = "Rust" | "Python";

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
  language: ProjectLanguage;
  githubUrl: string;
  bgColor: string;
  secondaryColor: string;
  textColor: string;
  accentColor: string;
  themeMode: ThemeMode;
  description: string;
  highlights: PageHighlight[];
  pillars: string[];
}

export const GALLERY_BG_COLOR = "#FACC15";
export const GALLERY_FG_COLOR = "#09090B";
export const GALLERY_ACCENT_COLOR = "#09090B";

export const PAGES: PageConfig[] = [
  {
    id: "frameshot",
    slug: "frameshot",
    number: "01",
    title: "Frameshot",
    subtitle: "One-click orbital camera rigs that frame any 3D scene for instant visual drama",
    category: "Camera Rigs",
    language: "Python",
    githubUrl: "https://github.com/loud-thunder/frameshot",
    bgColor: "#0F172A",
    secondaryColor: "#1E293B",
    textColor: "#F8FAFC",
    accentColor: "#F59E0B",
    themeMode: "dark",
    description:
      "Wrap any Blender collection in a responsive, driver-based camera rig in a single click. Turn raw 3D sculptures into fluid turntables, hero reveals, and hypnotic motion studies.",
    highlights: [
      { label: "Medium", value: "3D Camera" },
      { label: "Setup", value: "1-Click Rig" },
      { label: "Motion", value: "Live Drivers" },
    ],
    pillars: [
      "Automatic framing around any 3D collection",
      "Sculptural orbit, focal length, and target modulation",
      "Non-destructive rigs built for rapid motion studies",
    ],
  },
  {
    id: "ninja-shader",
    slug: "ninja-shader",
    number: "02",
    title: "Ninja Shader",
    subtitle: "Chain and hot-reload GPU fragment shaders across live video in real time",
    category: "Live Shader Art",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/ninja-shader",
    bgColor: "#FDE047",
    secondaryColor: "#FACC15",
    textColor: "#09090B",
    accentColor: "#1E1B4B",
    themeMode: "light",
    description:
      "A real-time visual alchemy studio for layering, chaining, and hot-reloading custom GPU fragment shaders over video, transforming raw footage into electric, tactile visual cinema.",
    highlights: [
      { label: "Canvas", value: "Multi-Pass GPU" },
      { label: "Feedback", value: "Hot-Reload" },
      { label: "Mode", value: "Studio & CLI" },
    ],
    pillars: [
      "Stackable fragment shaders over live or recorded video",
      "Zero-restart GLSL/WGSL hot-reloading while you perform",
      "Built for both tactile studio sessions and automated pipelines",
    ],
  },
  {
    id: "blender-lfo",
    slug: "blender-lfo",
    number: "03",
    title: "Blender LFO",
    subtitle: "Sculpt 3D motion to the pulse of music with BPM-locked oscillators",
    category: "Sonic Motion",
    language: "Python",
    githubUrl: "https://github.com/loud-thunder/blender-lfo",
    bgColor: "#064E3B",
    secondaryColor: "#065F46",
    textColor: "#ECFDF5",
    accentColor: "#A3E635",
    themeMode: "dark",
    description:
      "Infuse 3D scenes with musicality by wiring tempo-locked LFO waveforms directly into Blender drivers, making light, geometry, and cameras breathe in lockstep with every beat.",
    highlights: [
      { label: "Pulse", value: "BPM-Locked" },
      { label: "Waveforms", value: "4 Oscillators" },
      { label: "Flow", value: "Zero-Bake" },
    ],
    pillars: [
      "Tempo-synced sine, triangle, square, and sawtooth motion",
      "Direct driver bindings for any animated light, mesh, or camera",
      "Instant beat-matched iteration without baking keyframes",
    ],
  },
  {
    id: "3d-mix",
    slug: "3d-mix",
    number: "04",
    title: "3D Mix",
    subtitle: "Project video and imagery onto 3D forms with luminous HDR atmospheres",
    category: "Spatial Video",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/3d-mix",
    bgColor: "#FCA5A5",
    secondaryColor: "#F87171",
    textColor: "#09090B",
    accentColor: "#7F1D1D",
    themeMode: "light",
    description:
      "Map moving images onto sculptural 3D geometry inside an HDR-lit stage with real-time post-processing. Turn flat clips into dimensional, gallery-grade video objects ready for MP4 export.",
    highlights: [
      { label: "Stage", value: "3D Projection" },
      { label: "Lighting", value: "HDR IBL" },
      { label: "Export", value: "Direct MP4" },
    ],
    pillars: [
      "Live video and image projection across 3D primitives and meshes",
      "Atmospheric HDR environment lighting and post-processing",
      "Crisp, hardware-friendly MP4 renders straight from the canvas",
    ],
  },
  {
    id: "video-solver",
    slug: "video-solver",
    number: "05",
    title: "Video Solver",
    subtitle: "Deconstruct video into 22 mathematical and geometric motion studies",
    category: "Math Cinema",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/video-solver",
    bgColor: "#3B0764",
    secondaryColor: "#581C87",
    textColor: "#FAF5FF",
    accentColor: "#FACC15",
    themeMode: "dark",
    description:
      "An algorithmic cinema lab that fractures and reassembles images and video streams through 22 mathematical puzzle simulations, turning everyday footage into hypnotic, kinetic geometry.",
    highlights: [
      { label: "Studies", value: "22 Solvers" },
      { label: "Source", value: "Image & Video" },
      { label: "Output", value: "Crisp Motion" },
    ],
    pillars: [
      "22 distinct geometric and algorithmic visual deconstructions",
      "Live parameter sculpting across static art and video streams",
      "Deterministic frame synthesis for razor-sharp motion exports",
    ],
  },
  {
    id: "liquid-book",
    slug: "liquid-book",
    number: "06",
    title: "Liquid Book",
    subtitle: "Breathe cinematic camera motion into static art, manga, and storyboards",
    category: "Motion Manga",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/liquid-book",
    bgColor: "#86EFAC",
    secondaryColor: "#4ADE80",
    textColor: "#052E16",
    accentColor: "#064E3B",
    themeMode: "light",
    description:
      "A 2.5D motion atelier that awakens static illustrations, manga panels, and storyboards, giving ink and brushwork fluid depth, pacing, and cinematic camera choreography.",
    highlights: [
      { label: "Medium", value: "Manga & Art" },
      { label: "Depth", value: "2.5D Motion" },
      { label: "Viewport", value: "Real-Time" },
    ],
    pillars: [
      "Transforms still panels into fluid, camera-driven sequences",
      "Crafted for manga, webtoons, and illustrated narratives",
      "Responsive real-time viewport for tuning rhythm and dramatic timing",
    ],
  },
  {
    id: "time-shift",
    slug: "time-shift",
    number: "07",
    title: "Time Shift",
    subtitle: "Craft seamless, infinitely tileable vector motion loops in pure CSS",
    category: "Infinite Loops",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/time-shift",
    bgColor: "#4C0519",
    secondaryColor: "#881337",
    textColor: "#FFF1F2",
    accentColor: "#FDA4AF",
    themeMode: "dark",
    description:
      "A procedural pattern studio for composing mathematically seamless, infinitely tileable vector animations. Export ultra-lightweight, pure CSS motion art that loops forever without a seam.",
    highlights: [
      { label: "Format", value: "Pure CSS / SVG" },
      { label: "Geometry", value: "Infinite Tile" },
      { label: "Motion", value: "Seamless Loop" },
    ],
    pillars: [
      "Lightweight, resolution-independent animated vector loops",
      "Mathematically seamless tiling across any aspect ratio",
      "Interactive studio for tuning symmetry, cadence, and phase",
    ],
  },
  {
    id: "vid-remix",
    slug: "vid-remix",
    number: "08",
    title: "Vid Remix",
    subtitle: "Cut and lock visual clips to music or voiceovers with zero timeline bloat",
    category: "Audio Sync",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/vid-remix",
    bgColor: "#7DD3FC",
    secondaryColor: "#38BDF8",
    textColor: "#082F49",
    accentColor: "#0C4A6E",
    themeMode: "light",
    description:
      "A nimble, waveform-first studio for musicians and visual artists to align video clips to audio tracks in seconds, capturing tight rhythmic cuts without opening a heavyweight editor.",
    highlights: [
      { label: "Focus", value: "Audio-to-Video" },
      { label: "Editing", value: "Waveform-First" },
      { label: "Footprint", value: "Instant" },
    ],
    pillars: [
      "Tactile waveform-guided alignment for music, stems, and voice",
      "Zero-bloat alternative to sprawling NLE timelines",
      "Built for rapid, beat-tight visual cuts",
    ],
  },
  {
    id: "neo-art",
    slug: "neo-art",
    number: "09",
    title: "Neo Art",
    subtitle: "Synthesize bespoke abstract compositions, textures, and digital backdrops",
    category: "Generative Art",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/neo-art",
    bgColor: "#18181B",
    secondaryColor: "#27272A",
    textColor: "#FAFAFA",
    accentColor: "#FDE047",
    themeMode: "dark",
    description:
      "A procedural canvas for sculpting high-resolution abstract art, luminous gradients, and generative compositions that give every visual drop a signature aesthetic.",
    highlights: [
      { label: "Craft", value: "Procedural" },
      { label: "Palette", value: "Curated Color" },
      { label: "Export", value: "Hi-Res Stills" },
    ],
    pillars: [
      "Gallery-grade procedural composition and expressive color systems",
      "Real-time parameter exploration in a native studio",
      "Razor-sharp high-resolution exports for cover art and backdrops",
    ],
  },
  {
    id: "abstract-flight",
    slug: "abstract-flight",
    number: "10",
    title: "Abstract Flight",
    subtitle: "Fly through deterministic, music-driven 3D landscapes in headless Blender",
    category: "Audio Worlds",
    language: "Python",
    githubUrl: "https://github.com/loud-thunder/abstract-flight",
    bgColor: "#FDBA74",
    secondaryColor: "#FB923C",
    textColor: "#09090B",
    accentColor: "#7C2D12",
    themeMode: "light",
    description:
      "A generative music video synthesizer that turns audio stems into sweeping, seeded flights across procedural terrain, choreographing camera and atmosphere to every swell of sound.",
    highlights: [
      { label: "World", value: "Seeded Terrain" },
      { label: "Sync", value: "Stem-Reactive" },
      { label: "Render", value: "Automated" },
    ],
    pillars: [
      "Reproducible, seeded procedural worlds and flight choreography",
      "Audio-reactive camera and lighting driven by stem analysis",
      "Automated headless rendering for full-length visualizers",
    ],
  },
  {
    id: "ninja-viz",
    slug: "ninja-viz",
    number: "11",
    title: "Ninja Viz",
    subtitle: "Turn audio stems into 100% code-driven, cel-shaded 3D music videos",
    category: "Cel-Shaded 3D",
    language: "Python",
    githubUrl: "https://github.com/loud-thunder/ninja-viz",
    bgColor: "#134E4A",
    secondaryColor: "#115E59",
    textColor: "#F0FDFA",
    accentColor: "#2DD4BF",
    themeMode: "dark",
    description:
      "A code-driven cel-shaded animation synthesizer that transforms beats and frequencies into stylized, graphic 3D worlds, delivering bold, illustrative music videos straight from sound.",
    highlights: [
      { label: "Style", value: "3D Cel-Shaded" },
      { label: "Engine", value: "Audio-Driven" },
      { label: "Craft", value: "100% Code" },
    ],
    pillars: [
      "Graphic, cel-shaded 3D aesthetics sculpted through code",
      "Beat and frequency reactivity built for full-track visualizers",
      "Modular scene architecture for signature visual worlds",
    ],
  },
  {
    id: "represent",
    slug: "represent",
    number: "12",
    title: "Represent",
    subtitle: "Compose crisp, contrast-aware visual decks in Markdown at the speed of thought",
    category: "Kinetic Decks",
    language: "Rust",
    githubUrl: "https://github.com/project-squared/represent",
    bgColor: "#D8B4FE",
    secondaryColor: "#C084FC",
    textColor: "#1E1B4B",
    accentColor: "#3B0764",
    themeMode: "light",
    description:
      "A minimalist, keyboard-first Markdown presentation studio built for sharp visual storytelling, featuring live split-pane preview, Vim modal editing, WCAG contrast-aware palettes, and AI agent control.",
    highlights: [
      { label: "Flow", value: "Live Split-Pane" },
      { label: "Control", value: "Vim + MCP" },
      { label: "Theme", value: "Contrast-Aware" },
    ],
    pillars: [
      "Instant Markdown-to-slide authoring with cursor-synced preview",
      "Built-in Vim modal flow and automatic contrast-aware theming",
      "Companion MCP server for AI-assisted deck composition",
    ],
  },
  {
    id: "diffuser",
    slug: "diffuser",
    number: "13",
    title: "Diffuser",
    subtitle: "Transform Markdown decks into timed, audio-reactive MP4 visual essays",
    category: "Deck-to-Cinema",
    language: "Rust",
    githubUrl: "https://github.com/project-squared/diffuser",
    bgColor: "#450A0A",
    secondaryColor: "#7F1D1D",
    textColor: "#FEF2F2",
    accentColor: "#FBBF24",
    themeMode: "dark",
    description:
      "Turn written ideas and Markdown decks into rhythmic, audio-reactive MP4 films, combining subpixel typography, custom WGSL GPU shaders, and live audio visualizers in one seamless render.",
    highlights: [
      { label: "Pipeline", value: "CPU + WGSL" },
      { label: "Sync", value: "Audio-Reactive" },
      { label: "Export", value: "Direct MP4" },
    ],
    pillars: [
      "Hybrid subpixel typography and WGSL shader post-processing",
      "Real-time audio visualizers locked to your narrative timeline",
      "Direct, zero-tempfile MP4 streaming ready for immediate publishing",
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
