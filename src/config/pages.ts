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
    subtitle: "Driver-based camera rigs around any Blender collection in one click",
    category: "Blender Add-on",
    language: "Python",
    githubUrl: "https://github.com/loud-thunder/frameshot",
    bgColor: "#0F172A",
    secondaryColor: "#1E293B",
    textColor: "#F8FAFC",
    accentColor: "#F59E0B",
    themeMode: "dark",
    description:
      "Create editable, driver-based camera rigs around any Blender collection in one click—eliminating manual constraint wiring for fast turntable and product shots.",
    highlights: [
      { label: "Stack", value: "Python / Blender" },
      { label: "Rig Setup", value: "1-Click" },
      { label: "Control", value: "Live Drivers" },
    ],
    pillars: [
      "Automatic bounding-box framing around any Blender collection",
      "Editable driver-based orbit, focal length, and target controls",
      "Non-destructive workflow ready for keyframing or automation",
    ],
  },
  {
    id: "ninja-shader",
    slug: "ninja-shader",
    number: "02",
    title: "Ninja Shader",
    subtitle: "Chaining and hot-reloading GPU fragment shaders across video streams",
    category: "Shader Studio",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/ninja-shader",
    bgColor: "#FDE047",
    secondaryColor: "#FACC15",
    textColor: "#09090B",
    accentColor: "#1E1B4B",
    themeMode: "light",
    description:
      "A high-performance creative desktop studio and CLI toolchain for chaining and hot-reloading GPU fragment shaders across video streams in real time.",
    highlights: [
      { label: "Runtime", value: "Native Rust" },
      { label: "Pipeline", value: "Multi-Pass GPU" },
      { label: "Reloading", value: "Hot-Reload" },
    ],
    pillars: [
      "Real-time fragment shader chaining over live and recorded video",
      "Instant GLSL/WGSL hot-reloading with zero pipeline restarts",
      "Dual desktop studio UI and scriptable CLI toolchain",
    ],
  },
  {
    id: "blender-lfo",
    slug: "blender-lfo",
    number: "03",
    title: "Blender LFO",
    subtitle: "BPM-synced low-frequency oscillators directly in Blender drivers",
    category: "Audio-Visual",
    language: "Python",
    githubUrl: "https://github.com/loud-thunder/blender-lfo",
    bgColor: "#064E3B",
    secondaryColor: "#065F46",
    textColor: "#ECFDF5",
    accentColor: "#A3E635",
    themeMode: "dark",
    description:
      "Bring musical timing into 3D motion by exposing BPM-synced LFO waveforms directly inside Blender driver expressions.",
    highlights: [
      { label: "Sync", value: "BPM-Locked" },
      { label: "Integration", value: "Blender Drivers" },
      { label: "Language", value: "Python" },
    ],
    pillars: [
      "Tempo-locked sine, triangle, square, and sawtooth oscillators",
      "Direct driver expression bindings for any animatable property",
      "Zero-bake iteration for beat-matched 3D choreography",
    ],
  },
  {
    id: "3d-mix",
    slug: "3d-mix",
    number: "04",
    title: "3D Mix",
    subtitle: "Map videos and images onto 3D shapes with HDR lighting and MP4 export",
    category: "3D Compositor",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/3d-mix",
    bgColor: "#FCA5A5",
    secondaryColor: "#F87171",
    textColor: "#09090B",
    accentColor: "#7F1D1D",
    themeMode: "light",
    description:
      "A native Rust desktop app for mapping videos and images onto 3D geometry with HDR environment backgrounds, real-time post-processing, and direct MP4 export.",
    highlights: [
      { label: "Engine", value: "Native Rust" },
      { label: "Lighting", value: "HDR IBL" },
      { label: "Output", value: "MP4 Export" },
    ],
    pillars: [
      "Live video and image texture projection onto 3D primitives & meshes",
      "Real-time HDR environment lighting and post-processing stack",
      "Fast hardware-friendly MP4 rendering directly from the studio",
    ],
  },
  {
    id: "video-solver",
    slug: "video-solver",
    number: "05",
    title: "Video Solver",
    subtitle: "22 mathematical and geometric puzzle simulations for video synthesis",
    category: "Procedural Video",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/video-solver",
    bgColor: "#3B0764",
    secondaryColor: "#581C87",
    textColor: "#FAF5FF",
    accentColor: "#FACC15",
    themeMode: "dark",
    description:
      "A creative coding studio and procedural video synthesis suite built in native Rust that deconstructs images and video streams into 22 mathematical puzzle simulations.",
    highlights: [
      { label: "Simulations", value: "22 Modes" },
      { label: "Engine", value: "Native Rust" },
      { label: "Input", value: "Image & Video" },
    ],
    pillars: [
      "22 distinct geometric and algorithmic deconstruction solvers",
      "Real-time parameter modulation across static and video inputs",
      "Deterministic frame synthesis built for crisp motion exports",
    ],
  },
  {
    id: "liquid-book",
    slug: "liquid-book",
    number: "06",
    title: "Liquid Book",
    subtitle: "Cinematic motion for static illustrations, manga, and storyboards",
    category: "2.5D Motion",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/liquid-book",
    bgColor: "#86EFAC",
    secondaryColor: "#4ADE80",
    textColor: "#052E16",
    accentColor: "#064E3B",
    themeMode: "light",
    description:
      "A high-performance desktop studio that breathes cinematic motion into static illustrations, manga panels, webtoons, and animation storyboards.",
    highlights: [
      { label: "Target", value: "Manga & Art" },
      { label: "Runtime", value: "Native Rust" },
      { label: "Workflow", value: "Layered Motion" },
    ],
    pillars: [
      "Transforms static panels into fluid, camera-driven sequences",
      "Tailored for manga, webtoons, and illustrated storyboards",
      "Responsive native Rust viewport for real-time pacing",
    ],
  },
  {
    id: "time-shift",
    slug: "time-shift",
    number: "07",
    title: "Time Shift",
    subtitle: "Seamless, infinitely tileable, pure CSS-animated vector backgrounds",
    category: "Vector Motion",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/time-shift",
    bgColor: "#4C0519",
    secondaryColor: "#881337",
    textColor: "#FFF1F2",
    accentColor: "#FDA4AF",
    themeMode: "dark",
    description:
      "A procedural animation studio built in Rust for crafting seamless, infinitely tileable, pure CSS-animated vector backgrounds and geometric patterns.",
    highlights: [
      { label: "Output", value: "Pure CSS / SVG" },
      { label: "Tiling", value: "Infinite" },
      { label: "Studio", value: "Native Rust" },
    ],
    pillars: [
      "Generates lightweight pure CSS-animated vector loops",
      "Mathematically seamless tiling across arbitrary viewports",
      "Interactive Rust studio for tuning symmetry and timing",
    ],
  },
  {
    id: "vid-remix",
    slug: "vid-remix",
    number: "08",
    title: "Vid Remix",
    subtitle: "Lightweight desktop studio to sync video clips to songs or voiceovers",
    category: "Audio Sync",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/vid-remix",
    bgColor: "#7DD3FC",
    secondaryColor: "#38BDF8",
    textColor: "#082F49",
    accentColor: "#0C4A6E",
    themeMode: "light",
    description:
      "A native, lightweight desktop application built in Rust for creators, editors, and musicians who need to sync a video clip to audio without spinning up a heavy NLE.",
    highlights: [
      { label: "Footprint", value: "Lightweight" },
      { label: "Engine", value: "Native Rust" },
      { label: "Focus", value: "Audio-to-Video" },
    ],
    pillars: [
      "Fast waveform-guided video clip alignment to music or voice",
      "Zero-bloat alternative to full timeline video editors",
      "Built for musicians, editors, and rapid social cuts",
    ],
  },
  {
    id: "neo-art",
    slug: "neo-art",
    number: "09",
    title: "Neo Art",
    subtitle: "Procedural graphics engine for abstract wallpapers and generative art",
    category: "Generative Art",
    language: "Rust",
    githubUrl: "https://github.com/loud-thunder/neo-art",
    bgColor: "#18181B",
    secondaryColor: "#27272A",
    textColor: "#FAFAFA",
    accentColor: "#FDE047",
    themeMode: "dark",
    description:
      "A high-performance Rust procedural graphics engine and desktop studio for synthesizing production-grade abstract wallpapers, digital backdrops, and generative compositions.",
    highlights: [
      { label: "Synthesis", value: "Procedural" },
      { label: "Runtime", value: "Native Rust" },
      { label: "Output", value: "Hi-Res Stills" },
    ],
    pillars: [
      "Production-grade procedural composition and color palettes",
      "Real-time parameter exploration in a native desktop studio",
      "Crisp high-resolution export for wallpapers and backdrops",
    ],
  },
  {
    id: "abstract-flight",
    slug: "abstract-flight",
    number: "10",
    title: "Abstract Flight",
    subtitle: "Deterministic, audio-reactive procedural flight simulator in Blender",
    category: "Music Video",
    language: "Python",
    githubUrl: "https://github.com/loud-thunder/abstract-flight",
    bgColor: "#FDBA74",
    secondaryColor: "#FB923C",
    textColor: "#09090B",
    accentColor: "#7C2D12",
    themeMode: "light",
    description:
      "A deterministic, audio-reactive procedural flight simulator and generative music video synthesizer built with Python and headless Blender.",
    highlights: [
      { label: "Engine", value: "Headless Blender" },
      { label: "Reactivity", value: "Audio-Driven" },
      { label: "Determinism", value: "100% Seeded" },
    ],
    pillars: [
      "Seeded, reproducible procedural terrain and flight paths",
      "Audio-reactive camera and world parameters from stem analysis",
      "Automated headless Blender rendering pipeline in Python",
    ],
  },
  {
    id: "ninja-viz",
    slug: "ninja-viz",
    number: "11",
    title: "Ninja Viz",
    subtitle: "100% code-driven, audio-reactive 3D cel-shaded music video synthesizer",
    category: "Cel-Shaded 3D",
    language: "Python",
    githubUrl: "https://github.com/loud-thunder/ninja-viz",
    bgColor: "#134E4A",
    secondaryColor: "#115E59",
    textColor: "#F0FDFA",
    accentColor: "#2DD4BF",
    themeMode: "dark",
    description:
      "A 100% code-driven, audio-reactive 3D cel-shaded music video synthesizer turning stems and beats into stylized animated worlds.",
    highlights: [
      { label: "Style", value: "3D Cel-Shaded" },
      { label: "Pipeline", value: "100% Code" },
      { label: "Language", value: "Python" },
    ],
    pillars: [
      "Stylized cel-shaded 3D visuals driven entirely by code",
      "Beat and frequency reactivity for full-length music videos",
      "Composable scene modules for rapid visual experimentation",
    ],
  },
  {
    id: "represent",
    slug: "represent",
    number: "12",
    title: "Represent",
    subtitle: "Native Markdown presentation studio with Vim modal editing and an MCP server",
    category: "Slide Studio",
    language: "Rust",
    githubUrl: "https://github.com/project-squared/represent",
    bgColor: "#D8B4FE",
    secondaryColor: "#C084FC",
    textColor: "#1E1B4B",
    accentColor: "#3B0764",
    themeMode: "light",
    description:
      "A fast, native Rust Markdown presentation app featuring a live split-pane editor, built-in Vim modal editing, WCAG contrast-aware theming, and a companion MCP server for AI-assisted deck authoring and live slide control.",
    highlights: [
      { label: "Engine", value: "Native Rust" },
      { label: "Editing", value: "Built-in Vim" },
      { label: "AI Control", value: "MCP Server" },
    ],
    pillars: [
      "Live split-pane Markdown editor with cursor-to-slide sync and F5 presentation mode",
      "Built-in Vim modal editing and automatic WCAG contrast-aware theming",
      "Companion MCP server enabling AI agents to author, edit, and navigate decks live",
    ],
  },
  {
    id: "diffuser",
    slug: "diffuser",
    number: "13",
    title: "Diffuser",
    subtitle: "Turn Markdown decks into timed, audio-reactive MP4 videos in Rust",
    category: "Deck-to-Video",
    language: "Rust",
    githubUrl: "https://github.com/project-squared/diffuser",
    bgColor: "#450A0A",
    secondaryColor: "#7F1D1D",
    textColor: "#FEF2F2",
    accentColor: "#FBBF24",
    themeMode: "dark",
    description:
      "A native Rust studio that transforms Represent-flavored Markdown decks into timed, audio-reactive MP4 videos with subpixel typography, WGSL GPU shaders, and zero-tempfile ffmpeg streaming.",
    highlights: [
      { label: "Pipeline", value: "CPU + WGSL" },
      { label: "Reactivity", value: "Audio-Synced" },
      { label: "Export", value: "Direct MP4" },
    ],
    pillars: [
      "Hybrid tiny-skia, cosmic-text, and wgpu WGSL post-processing render pipeline",
      "Real-time rodio audio visualizers synchronized to slide timelines",
      "Zero-tempfile MP4 export streaming raw RGBA frames directly to ffmpeg",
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
