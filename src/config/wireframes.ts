export interface WireframePreset {
  /** Normalized blend weights: [waveSheet, torus, hyperbolicSaddle, vortexTunnel] */
  topoWeights: [number, number, number, number];
  /** Harmonic wave frequency along U */
  freqU: number;
  /** Harmonic wave frequency along V */
  freqV: number;
  /** Harmonic surface displacement amplitude */
  amp: number;
  /** Helical twist applied across the surface */
  twist: number;
  /** Radial breathing / pinch modulation */
  pinch: number;
  /** Overall sweeping mesh scale */
  scale: number;
  /** Base Euler orientation [x, y, z] in radians */
  tilt: [number, number, number];
  /** Subtle ambient drift speed multiplier */
  speed: number;
  /** Theme-calibrated base line opacity */
  opacity: number;
}

/**
 * Dedicated Vizpod wireframe shown on the Intro and Cards Gallery backdrop
 * when no card is hovered.
 */
export const GALLERY_WIREFRAME_PRESET: WireframePreset = {
  topoWeights: [0.65, 0.0, 0.35, 0.0],
  freqU: 2.0,
  freqV: 1.5,
  amp: 0.44,
  twist: 0.36,
  pinch: 0.14,
  scale: 1.12,
  tilt: [-0.38, 0.22, -0.08],
  speed: 0.24,
  opacity: 0.22,
};

/**
 * Deterministic per-project parametric presets sharing one unified geometric family.
 */
export const PROJECT_WIREFRAME_PRESETS: Record<string, WireframePreset> = {
  frameshot: {
    // Sweeping orbital toroidal rig
    topoWeights: [0.1, 0.8, 0.1, 0.0],
    freqU: 3.0,
    freqV: 2.0,
    amp: 0.26,
    twist: 0.65,
    pinch: 0.18,
    scale: 1.15,
    tilt: [0.42, -0.25, 0.18],
    speed: 0.22,
    opacity: 0.3,
  },
  "ninja-shader": {
    // High-frequency interfering wave & saddle mesh
    topoWeights: [0.55, 0.0, 0.45, 0.0],
    freqU: 4.0,
    freqV: 3.0,
    amp: 0.5,
    twist: 0.46,
    pinch: 0.12,
    scale: 1.18,
    tilt: [-0.46, 0.3, -0.14],
    speed: 0.32,
    opacity: 0.24,
  },
  "blender-lfo": {
    // Rhythmic BPM-style harmonic wave sheet
    topoWeights: [0.9, 0.0, 0.1, 0.0],
    freqU: 5.0,
    freqV: 2.0,
    amp: 0.58,
    twist: 0.22,
    pinch: 0.24,
    scale: 1.16,
    tilt: [-0.52, -0.18, 0.1],
    speed: 0.35,
    opacity: 0.3,
  },
  "3d-mix": {
    // Sculptural torus-saddle compositor form
    topoWeights: [0.0, 0.45, 0.55, 0.0],
    freqU: 2.0,
    freqV: 3.0,
    amp: 0.36,
    twist: 0.52,
    pinch: 0.22,
    scale: 1.12,
    tilt: [0.32, 0.35, -0.2],
    speed: 0.24,
    opacity: 0.24,
  },
  "video-solver": {
    // Algorithmic saddle-vortex puzzle lattice
    topoWeights: [0.0, 0.15, 0.5, 0.35],
    freqU: 4.0,
    freqV: 4.0,
    amp: 0.4,
    twist: 1.1,
    pinch: 0.3,
    scale: 1.14,
    tilt: [0.22, -0.35, 0.26],
    speed: 0.26,
    opacity: 0.3,
  },
  "liquid-book": {
    // Sweeping cinematic page curve
    topoWeights: [0.75, 0.0, 0.25, 0.0],
    freqU: 2.0,
    freqV: 1.0,
    amp: 0.62,
    twist: 0.72,
    pinch: 0.08,
    scale: 1.18,
    tilt: [-0.28, 0.42, 0.14],
    speed: 0.2,
    opacity: 0.24,
  },
  "time-shift": {
    // Seamless cyclic toroidal tiling lattice
    topoWeights: [0.2, 0.65, 0.15, 0.0],
    freqU: 6.0,
    freqV: 3.0,
    amp: 0.28,
    twist: 0.9,
    pinch: 0.16,
    scale: 1.15,
    tilt: [0.55, 0.12, -0.28],
    speed: 0.28,
    opacity: 0.3,
  },
  "vid-remix": {
    // Waveform ribbon flowing into a rhythmic corridor
    topoWeights: [0.6, 0.0, 0.0, 0.4],
    freqU: 5.0,
    freqV: 1.5,
    amp: 0.48,
    twist: 0.36,
    pinch: 0.32,
    scale: 1.14,
    tilt: [-0.34, -0.38, 0.12],
    speed: 0.3,
    opacity: 0.24,
  },
  "neo-art": {
    // Monumental hyperbolic generative canopy
    topoWeights: [0.0, 0.25, 0.75, 0.0],
    freqU: 3.0,
    freqV: 3.0,
    amp: 0.54,
    twist: 0.85,
    pinch: 0.2,
    scale: 1.16,
    tilt: [0.36, -0.28, -0.18],
    speed: 0.22,
    opacity: 0.28,
  },
  "abstract-flight": {
    // Procedural terrain-vortex horizon flight corridor
    topoWeights: [0.45, 0.0, 0.0, 0.55],
    freqU: 3.0,
    freqV: 4.0,
    amp: 0.52,
    twist: 0.6,
    pinch: 0.28,
    scale: 1.2,
    tilt: [-0.18, 0.15, 0.06],
    speed: 0.34,
    opacity: 0.24,
  },
  "ninja-viz": {
    // Sweeping helical audio-reactive vortex
    topoWeights: [0.0, 0.35, 0.0, 0.65],
    freqU: 4.0,
    freqV: 3.0,
    amp: 0.42,
    twist: 1.25,
    pinch: 0.34,
    scale: 1.15,
    tilt: [0.16, -0.22, 0.24],
    speed: 0.32,
    opacity: 0.3,
  },
  represent: {
    // Crisp architectural presentation plane
    topoWeights: [0.85, 0.0, 0.15, 0.0],
    freqU: 1.5,
    freqV: 2.0,
    amp: 0.3,
    twist: 0.22,
    pinch: 0.06,
    scale: 1.15,
    tilt: [-0.42, 0.24, -0.06],
    speed: 0.18,
    opacity: 0.24,
  },
  diffuser: {
    // Kinetic toroidal-tunnel video synthesis stream
    topoWeights: [0.0, 0.4, 0.0, 0.6],
    freqU: 5.0,
    freqV: 2.5,
    amp: 0.44,
    twist: 1.05,
    pinch: 0.26,
    scale: 1.16,
    tilt: [-0.2, 0.28, -0.22],
    speed: 0.3,
    opacity: 0.3,
  },
};

export function getWireframePreset(
  slug: string | null | undefined
): WireframePreset {
  if (!slug) return GALLERY_WIREFRAME_PRESET;
  return PROJECT_WIREFRAME_PRESETS[slug] ?? GALLERY_WIREFRAME_PRESET;
}
