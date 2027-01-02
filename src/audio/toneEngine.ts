import type * as ToneType from "tone";
import { PAGES } from "@/config/pages";
import { useSceneStore } from "@/store/useSceneStore";

export interface AudioAnalysis {
  active: boolean;
  /** Sub-bass & kick energy [0..1] */
  low: number;
  /** Piano, strings, horns & bassline energy [0..1] */
  mid: number;
  /** Piano upper harmonics & soft muted tick [0..1] */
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
  /** Reverb wet mix [0..1] */
  reverbWet: number;
}

const DEFAULT_SONIC_TINT: ProjectSonicTint = {
  rootShift: 0,
  filterHz: 1250,
  reverbWet: 0.34,
};

// Deterministic subtle harmonic & warmth shifts per project
const PROJECT_SONIC_TINTS: Record<string, ProjectSonicTint> = {
  frameshot: { rootShift: 0, filterHz: 1350, reverbWet: 0.36 },
  "ninja-shader": { rootShift: 2, filterHz: 1700, reverbWet: 0.32 },
  "blender-lfo": { rootShift: 5, filterHz: 1450, reverbWet: 0.35 },
  "3d-mix": { rootShift: -5, filterHz: 1550, reverbWet: 0.36 },
  "video-solver": { rootShift: 3, filterHz: 1850, reverbWet: 0.38 },
  "liquid-book": { rootShift: -2, filterHz: 1200, reverbWet: 0.42 },
  "time-shift": { rootShift: -4, filterHz: 1750, reverbWet: 0.38 },
  "vid-remix": { rootShift: 4, filterHz: 1500, reverbWet: 0.34 },
  "neo-art": { rootShift: -4, filterHz: 1300, reverbWet: 0.4 },
  "abstract-flight": { rootShift: -5, filterHz: 1650, reverbWet: 0.42 },
  "ninja-viz": { rootShift: 5, filterHz: 1800, reverbWet: 0.34 },
  represent: { rootShift: 0, filterHz: 1400, reverbWet: 0.32 },
  diffuser: { rootShift: 3, filterHz: 1900, reverbWet: 0.36 },
};

// 4-bar minor progression (i -> VI -> III -> VII) in semitones above root
const CHORD_PROGRESSION = [
  { bass: 0, notes: [0, 3, 7, 10] }, // i (Cm7)
  { bass: 8, notes: [8, 12, 15, 19] }, // VI (Abmaj7)
  { bass: 3, notes: [3, 7, 10, 14] }, // III (Ebmaj7)
  { bass: 10, notes: [10, 14, 17, 22] }, // VII (Bb6/9)
];

// Gentle 108 BPM electronic hybrid rhythm
const KICK_PATTERN = [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0];
const TICK_PATTERN = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0];
const PIANO_ARP_STEPS = [0, -1, 1, -1, 2, -1, 3, -1, 1, -1, 2, -1, 0, -1, 3, -1];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface EngineGraph {
  Tone: typeof ToneType;
  masterGain: ToneType.Gain;
  melodicFilter: ToneType.Filter;
  reverb: ToneType.Reverb;
  fft: ToneType.FFT;
  kick: ToneType.MembraneSynth;
  mutedTick: ToneType.NoiseSynth;
  bass: ToneType.MonoSynth;
  piano: ToneType.PolySynth;
  strings: ToneType.PolySynth;
  horns: ToneType.PolySynth;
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
  g.melodicFilter.frequency.rampTo(tint.filterHz, 0.55);
  g.reverb.wet.rampTo(tint.reverbWet, 0.55);
}

async function ensureGraph(): Promise<EngineGraph> {
  if (graph) return graph;

  const Tone = await import("tone");

  const limiter = new Tone.Limiter(-2).toDestination();
  const fft = new Tone.FFT(64);
  const masterGain = new Tone.Gain(0).connect(limiter);
  masterGain.connect(fft);

  // Lush warm reverb replacing ping-pong delay
  const reverb = new Tone.Reverb({
    decay: 3.4,
    preDelay: 0.03,
    wet: DEFAULT_SONIC_TINT.reverbWet,
  }).connect(masterGain);

  const melodicFilter = new Tone.Filter({
    type: "lowpass",
    frequency: DEFAULT_SONIC_TINT.filterHz,
    Q: 0.9,
  }).connect(reverb);
  melodicFilter.connect(masterGain);

  // Soft, deep electronic sub-kick
  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.03,
    octaves: 4.5,
    oscillator: { type: "sine" },
    envelope: {
      attack: 0.004,
      decay: 0.26,
      sustain: 0.0,
      release: 0.14,
    },
    volume: -6,
  }).connect(masterGain);

  // Quiet, low-passed muted rhythmic tick for hybrid texture
  const tickFilter = new Tone.Filter({
    type: "lowpass",
    frequency: 1550,
    Q: 1.1,
  }).connect(reverb);
  tickFilter.connect(masterGain);

  const mutedTick = new Tone.NoiseSynth({
    noise: { type: "pink" },
    envelope: {
      attack: 0.002,
      decay: 0.025,
      sustain: 0,
      release: 0.015,
    },
    volume: -24,
  }).connect(tickFilter);

  // Warm rounded sub-bass
  const bass = new Tone.MonoSynth({
    oscillator: { type: "triangle" },
    filter: { Q: 1.2, type: "lowpass", rolloff: -24 },
    envelope: { attack: 0.015, decay: 0.35, sustain: 0.4, release: 0.35 },
    filterEnvelope: {
      attack: 0.02,
      decay: 0.25,
      sustain: 0.2,
      release: 0.3,
      baseFrequency: 85,
      octaves: 1.6,
    },
    volume: -8,
  }).connect(masterGain);

  // Warm felt piano (soft triangle/sine body, damped high end)
  const pianoFilter = new Tone.Filter({
    type: "lowpass",
    frequency: 1650,
    Q: 0.7,
  }).connect(melodicFilter);

  const piano = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: {
      attack: 0.008,
      decay: 0.85,
      sustain: 0.18,
      release: 0.9,
    },
    volume: -10,
  }).connect(pianoFilter);
  piano.maxPolyphony = 8;

  // Lush detuned strings pad with chorus
  const stringChorus = new Tone.Chorus({
    frequency: 0.8,
    delayTime: 3.5,
    depth: 0.45,
    wet: 0.38,
  })
    .start()
    .connect(melodicFilter);

  const stringFilter = new Tone.Filter({
    type: "lowpass",
    frequency: 1450,
    Q: 0.6,
  }).connect(stringChorus);

  const strings = new Tone.PolySynth(Tone.Synth, {
    oscillator: {
      type: "fatsawtooth",
      count: 3,
      spread: 24,
    },
    envelope: {
      attack: 0.48,
      decay: 0.6,
      sustain: 0.78,
      release: 1.5,
    },
    volume: -17,
  }).connect(stringFilter);
  strings.maxPolyphony = 6;

  // Warm French horn / brass swells via low-pass filter envelope
  const hornFilter = new Tone.Filter({
    type: "lowpass",
    frequency: 980,
    Q: 1.4,
  }).connect(melodicFilter);

  const horns = new Tone.PolySynth(Tone.AMSynth, {
    harmonicity: 1.0,
    oscillator: { type: "sawtooth" },
    envelope: {
      attack: 0.24,
      decay: 0.45,
      sustain: 0.65,
      release: 1.1,
    },
    modulation: { type: "triangle" },
    modulationEnvelope: {
      attack: 0.28,
      decay: 0.4,
      sustain: 0.5,
      release: 0.8,
    },
    volume: -15,
  }).connect(hornFilter);
  horns.maxPolyphony = 4;

  Tone.getTransport().bpm.value = 108;

  let barCount = -1;
  const steps = Array.from({ length: 16 }, (_, i) => i);

  const sequence = new Tone.Sequence(
    (time, step) => {
      if (step === 0) barCount++;
      const chordIdx = ((barCount % CHORD_PROGRESSION.length) + CHORD_PROGRESSION.length) % CHORD_PROGRESSION.length;
      const chord = CHORD_PROGRESSION[chordIdx];
      const rootMidi = 36 + currentTint.rootShift; // C2 +/- project shift

      // Gentle sub-kick pulse
      if (KICK_PATTERN[step]) {
        kick.triggerAttackRelease("C1", "8n", time, 0.82);
        Tone.getDraw().schedule(() => {
          beatImpulse = 1;
        }, time);
      }

      // Very quiet low-passed rhythmic tick
      if (TICK_PATTERN[step]) {
        mutedTick.triggerAttackRelease("32n", time, step === 6 ? 0.5 : 0.32);
      }

      // Bar downbeat: sustained strings pad + warm bass + horn swells (bars 0 & 2)
      if (step === 0) {
        const bassFreq = midiToFreq(rootMidi + chord.bass);
        bass.triggerAttackRelease(bassFreq, "2n.", time, 0.78);

        const stringNotes = chord.notes.map((n) => midiToFreq(rootMidi + 24 + n));
        strings.triggerAttackRelease(stringNotes, "1m", time, 0.55);

        if (chordIdx % 2 === 0) {
          const hornNotes = [
            midiToFreq(rootMidi + 12 + chord.notes[0]),
            midiToFreq(rootMidi + 12 + chord.notes[2]),
          ];
          horns.triggerAttackRelease(hornNotes, "2n.", time, 0.62);
        }
      }

      // Secondary bass anticipation on step 10
      if (step === 10) {
        const fifthMidi = rootMidi + chord.bass + 7;
        bass.triggerAttackRelease(midiToFreq(fifthMidi), "8n", time, 0.55);
      }

      // Expressive felt-piano arpeggios in mid register
      const arpSlot = PIANO_ARP_STEPS[step];
      if (arpSlot >= 0) {
        const noteInterval = chord.notes[arpSlot % chord.notes.length];
        const octaveOffset = step === 0 ? 12 : 24;
        const pianoFreq = midiToFreq(rootMidi + octaveOffset + noteInterval);
        const velocity = step === 0 ? 0.65 : 0.44 + (step % 4 === 2 ? 0.08 : 0);
        piano.triggerAttackRelease(pianoFreq, "4n", time, velocity);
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
    reverb,
    fft,
    kick,
    mutedTick,
    bass,
    piano,
    strings,
    horns,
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
    g.masterGain.gain.rampTo(0.88, 0.22);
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
  g.masterGain.gain.rampTo(0, 0.14);
  setTimeout(() => {
    if (!useSceneStore.getState().audioEnabled) {
      g.Tone.getTransport().pause();
    }
  }, 160);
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
    for (let i = 4; i < 16; i++) midSum += dbToNorm(bins[i], -84, -32);
    const targetMid = midSum / 12;

    let highSum = 0;
    for (let i = 16; i < 36; i++) highSum += dbToNorm(bins[i], -96, -46);
    const targetHigh = highSum / 20;

    const smooth = 1 - Math.exp(-15 * delta);
    audioAnalysis.low += (targetLow - audioAnalysis.low) * smooth;
    audioAnalysis.mid += (targetMid - audioAnalysis.mid) * smooth;
    audioAnalysis.high += (targetHigh - audioAnalysis.high) * smooth;
  }

  if (beatImpulse > audioAnalysis.beat) {
    audioAnalysis.beat = beatImpulse;
  }
  beatImpulse = 0;
  audioAnalysis.beat *= Math.exp(-7.0 * delta);

  return audioAnalysis;
}
