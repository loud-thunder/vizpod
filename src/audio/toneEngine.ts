import type * as ToneType from "tone";
import { PAGES } from "@/config/pages";
import { useSceneStore } from "@/store/useSceneStore";

export interface AudioAnalysis {
  active: boolean;
  /** Sub-bass & kick energy [0..1] */
  low: number;
  /** FM percussion & bassline energy [0..1] */
  mid: number;
  /** Micro-glitch clicks & hi-hats [0..1] */
  high: number;
  /** Fast-attack / exponential-decay kick pulse [0..1] */
  beat: number;
}

/**
 * Shared 60fps mutable analysis state read inside R3F's useFrame loop
 * with zero React re-renders.
 */
export const audioAnalysis: AudioAnalysis = {
  active: false,
  low: 0,
  mid: 0,
  high: 0,
  beat: 0,
};

interface ProjectSonicTint {
  /** Semitone offset from C minor root */
  rootShift: number;
  /** Master melodic filter cutoff in Hz */
  filterHz: number;
  /** Ping-pong delay wet amount [0..1] */
  delayWet: number;
}

const DEFAULT_SONIC_TINT: ProjectSonicTint = {
  rootShift: 0,
  filterHz: 950,
  delayWet: 0.22,
};

// Deterministic subtle harmonic & filter shifts per project
const PROJECT_SONIC_TINTS: Record<string, ProjectSonicTint> = {
  frameshot: { rootShift: 0, filterHz: 1150, delayWet: 0.24 },
  "ninja-shader": { rootShift: 2, filterHz: 1750, delayWet: 0.28 },
  "blender-lfo": { rootShift: 5, filterHz: 1300, delayWet: 0.3 },
  "3d-mix": { rootShift: 7, filterHz: 1500, delayWet: 0.25 },
  "video-solver": { rootShift: 3, filterHz: 1900, delayWet: 0.34 },
  "liquid-book": { rootShift: -2, filterHz: 1050, delayWet: 0.32 },
  "time-shift": { rootShift: 10, filterHz: 2100, delayWet: 0.36 },
  "vid-remix": { rootShift: 4, filterHz: 1450, delayWet: 0.26 },
  "neo-art": { rootShift: -4, filterHz: 1200, delayWet: 0.3 },
  "abstract-flight": { rootShift: 7, filterHz: 1650, delayWet: 0.35 },
  "ninja-viz": { rootShift: 5, filterHz: 2050, delayWet: 0.32 },
  represent: { rootShift: 0, filterHz: 1250, delayWet: 0.2 },
  diffuser: { rootShift: 3, filterHz: 2250, delayWet: 0.34 },
};

const MINOR_SCALE_OFFSETS = [0, 3, 5, 7, 10, 12, 15];
const KICK_PATTERN = [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0];
const FM_PATTERN = [0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0];
const GLITCH_PATTERN = [1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1];
const BASS_STEPS = [0, -1, 0, -1, 3, -1, 2, -1, 0, -1, 4, -1, 1, -1, 2, -1];
const PLUCK_STEPS = [0, -1, -1, 4, -1, -1, 2, -1, -1, 5, -1, -1, 3, -1, -1, -1];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface EngineGraph {
  Tone: typeof ToneType;
  masterGain: ToneType.Gain;
  melodicFilter: ToneType.Filter;
  delay: ToneType.PingPongDelay;
  fft: ToneType.FFT;
  kick: ToneType.MembraneSynth;
  fmPerc: ToneType.FMSynth;
  glitch: ToneType.NoiseSynth;
  bass: ToneType.MonoSynth;
  pluck: ToneType.PolySynth;
  sequence: ToneType.Sequence;
  unsubscribeStore: () => void;
}

let graph: EngineGraph | null = null;
let startPromise: Promise<void> | null = null;
let currentTint: ProjectSonicTint = { ...DEFAULT_SONIC_TINT };
let beatImpulse = 0;

function getActiveTint(): ProjectSonicTint {
  const { activeSlug, hoveredSlug, scrollProgress, directTransition } =
    useSceneStore.getState();

  if (directTransition && directTransition.toSlide >= 2) {
    const slug = PAGES[directTransition.toSlide - 2]?.slug;
    if (slug && PROJECT_SONIC_TINTS[slug]) return PROJECT_SONIC_TINTS[slug];
  }
  if (activeSlug && PROJECT_SONIC_TINTS[activeSlug]) {
    return PROJECT_SONIC_TINTS[activeSlug];
  }
  if (hoveredSlug && scrollProgress > 0.35 && PROJECT_SONIC_TINTS[hoveredSlug]) {
    return PROJECT_SONIC_TINTS[hoveredSlug];
  }
  return DEFAULT_SONIC_TINT;
}

function applySonicTint(g: EngineGraph, tint: ProjectSonicTint) {
  currentTint = tint;
  g.melodicFilter.frequency.rampTo(tint.filterHz, 0.45);
  g.delay.wet.rampTo(tint.delayWet, 0.45);
}

async function ensureGraph(): Promise<EngineGraph> {
  if (graph) return graph;

  const Tone = await import("tone");

  const limiter = new Tone.Limiter(-2).toDestination();
  const fft = new Tone.FFT(64);
  const masterGain = new Tone.Gain(0).connect(limiter);
  masterGain.connect(fft);

  const delay = new Tone.PingPongDelay({
    delayTime: "8n.",
    feedback: 0.34,
    wet: DEFAULT_SONIC_TINT.delayWet,
  }).connect(masterGain);

  const melodicFilter = new Tone.Filter({
    type: "lowpass",
    frequency: DEFAULT_SONIC_TINT.filterHz,
    Q: 2.4,
  }).connect(delay);
  melodicFilter.connect(masterGain);

  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.032,
    octaves: 5.5,
    oscillator: { type: "sine" },
    envelope: {
      attack: 0.002,
      decay: 0.24,
      sustain: 0.0,
      release: 0.12,
    },
    volume: -4,
  }).connect(masterGain);

  const fmPerc = new Tone.FMSynth({
    harmonicity: 3.5,
    modulationIndex: 14,
    oscillator: { type: "triangle" },
    envelope: { attack: 0.001, decay: 0.075, sustain: 0, release: 0.05 },
    modulation: { type: "square" },
    modulationEnvelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.03 },
    volume: -12,
  }).connect(delay);

  const glitchFilter = new Tone.Filter({
    type: "bandpass",
    frequency: 4200,
    Q: 2.0,
  }).connect(delay);
  glitchFilter.connect(masterGain);

  const glitch = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: {
      attack: 0.001,
      decay: 0.022,
      sustain: 0,
      release: 0.015,
    },
    volume: -16,
  }).connect(glitchFilter);

  const bass = new Tone.MonoSynth({
    oscillator: { type: "sawtooth" },
    filter: { Q: 2.5, type: "lowpass", rolloff: -24 },
    envelope: { attack: 0.005, decay: 0.18, sustain: 0.15, release: 0.14 },
    filterEnvelope: {
      attack: 0.005,
      decay: 0.14,
      sustain: 0.1,
      release: 0.12,
      baseFrequency: 95,
      octaves: 2.4,
    },
    volume: -9,
  }).connect(melodicFilter);

  const pluck = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 0.004, decay: 0.24, sustain: 0.05, release: 0.32 },
    volume: -14,
  }).connect(melodicFilter);

  Tone.getTransport().bpm.value = 118;

  let barCount = 0;
  const steps = Array.from({ length: 16 }, (_, i) => i);

  const sequence = new Tone.Sequence(
    (time, step) => {
      if (step === 0) barCount++;
      const rootMidi = 36 + currentTint.rootShift; // C2 +/- project shift

      // Sub-kick
      if (KICK_PATTERN[step]) {
        kick.triggerAttackRelease("C1", "16n", time, 0.92);
        Tone.getDraw().schedule(() => {
          beatImpulse = 1;
        }, time);
      }

      // Tight FM percussion & micro-variations every 4th bar
      if (FM_PATTERN[step] || (barCount % 4 === 3 && step === 15)) {
        const fmNote = midiToFreq(60 + currentTint.rootShift + ((step * 5) % 12));
        fmPerc.harmonicity.setValueAtTime(step % 3 === 0 ? 3.5 : 5.2, time);
        fmPerc.triggerAttackRelease(fmNote, "32n", time, 0.55);
      }

      // Micro-glitch clicks
      if (GLITCH_PATTERN[step] && (step % 2 === 0 || barCount % 2 === 1)) {
        glitchFilter.frequency.setValueAtTime(2800 + ((step * 673) % 4200), time);
        glitch.triggerAttackRelease("64n", time, step % 4 === 0 ? 0.65 : 0.35);
      }

      // Minimal bassline
      const bassIdx = BASS_STEPS[step];
      if (bassIdx >= 0) {
        const freq = midiToFreq(rootMidi + MINOR_SCALE_OFFSETS[bassIdx]);
        bass.triggerAttackRelease(freq, "16n", time, 0.78);
      }

      // Sparse harmonic plucks
      const pluckIdx = PLUCK_STEPS[step];
      if (pluckIdx >= 0) {
        const note1 = midiToFreq(rootMidi + 24 + MINOR_SCALE_OFFSETS[pluckIdx]);
        const note2 = midiToFreq(rootMidi + 24 + MINOR_SCALE_OFFSETS[(pluckIdx + 2) % 7]);
        pluck.triggerAttackRelease([note1, note2], "16n", time, 0.45);
      }
    },
    steps,
    "16n"
  );

  sequence.start(0);

  const built: EngineGraph = {
    Tone,
    masterGain,
    melodicFilter,
    delay,
    fft,
    kick,
    fmPerc,
    glitch,
    bass,
    pluck,
    sequence,
    unsubscribeStore: () => {},
  };

  built.unsubscribeStore = useSceneStore.subscribe((state, prev) => {
    if (
      state.activeSlug !== prev.activeSlug ||
      state.hoveredSlug !== prev.hoveredSlug ||
      state.directTransition !== prev.directTransition
    ) {
      applySonicTint(built, getActiveTint());
    }
  });

  applySonicTint(built, getActiveTint());
  graph = built;
  return built;
}

export async function startAudio(): Promise<void> {
  if (startPromise) return startPromise;

  startPromise = (async () => {
    const g = await ensureGraph();
    await g.Tone.start();
    applySonicTint(g, getActiveTint());

    const transport = g.Tone.getTransport();
    if (transport.state !== "started") {
      transport.start("+0.02");
    }
    g.masterGain.gain.rampTo(0.85, 0.18);
    audioAnalysis.active = true;
    useSceneStore.getState().setAudioEnabled(true);
  })();

  try {
    await startPromise;
  } finally {
    startPromise = null;
  }
}

export function stopAudio(): void {
  audioAnalysis.active = false;
  useSceneStore.getState().setAudioEnabled(false);

  if (!graph) return;
  const g = graph;
  g.masterGain.gain.rampTo(0, 0.12);
  setTimeout(() => {
    if (!useSceneStore.getState().audioEnabled) {
      g.Tone.getTransport().pause();
    }
  }, 150);
}

export async function toggleAudio(): Promise<void> {
  if (useSceneStore.getState().audioEnabled) {
    stopAudio();
  } else {
    await startAudio();
  }
}

function dbToNorm(db: number, floorDb: number, ceilDb: number): number {
  if (!Number.isFinite(db)) return 0;
  return Math.max(0, Math.min(1, (db - floorDb) / (ceilDb - floorDb)));
}

/**
 * Samples live FFT bands & kick transient envelope into `audioAnalysis`.
 * Smoothly decays to 0 when muted so sculptures settle cleanly.
 */
export function sampleAudioAnalysis(delta: number): AudioAnalysis {
  if (!audioAnalysis.active || !graph) {
    const decay = Math.exp(-8 * delta);
    audioAnalysis.low *= decay;
    audioAnalysis.mid *= decay;
    audioAnalysis.high *= decay;
    audioAnalysis.beat *= decay;
    return audioAnalysis;
  }

  const bins = graph.fft.getValue();
  const len = bins.length;
  if (len >= 32) {
    let lowSum = 0;
    for (let i = 0; i < 4; i++) lowSum += dbToNorm(bins[i], -78, -22);
    const targetLow = lowSum / 4;

    let midSum = 0;
    for (let i = 4; i < 16; i++) midSum += dbToNorm(bins[i], -84, -30);
    const targetMid = midSum / 12;

    let highSum = 0;
    for (let i = 16; i < 36; i++) highSum += dbToNorm(bins[i], -92, -38);
    const targetHigh = highSum / 20;

    const smooth = 1 - Math.exp(-16 * delta);
    audioAnalysis.low += (targetLow - audioAnalysis.low) * smooth;
    audioAnalysis.mid += (targetMid - audioAnalysis.mid) * smooth;
    audioAnalysis.high += (targetHigh - audioAnalysis.high) * smooth;
  }

  if (beatImpulse > audioAnalysis.beat) {
    audioAnalysis.beat = beatImpulse;
  }
  beatImpulse = 0;
  audioAnalysis.beat *= Math.exp(-7.5 * delta);

  return audioAnalysis;
}
