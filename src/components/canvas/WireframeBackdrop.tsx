"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { damp, damp3, dampE } from "maath/easing";
import {
  GALLERY_ACCENT_COLOR,
  PAGES,
  getPageBySlug,
} from "@/config/pages";
import {
  GALLERY_WIREFRAME_PRESET,
  WireframePreset,
  getWireframePreset,
} from "@/config/wireframes";
import { useSceneStore } from "@/store/useSceneStore";
import {
  wireframeBackdropFragmentShader,
  wireframeBackdropVertexShader,
} from "@/shaders/wireframeBackdropShader";
import { sampleAudioAnalysis } from "@/audio/toneEngine";
import { computeCardMorph } from "./MorphCardMesh";

const LINES_U = 40;
const LINES_V = 28;
const SAMPLES_U = 64;
const SAMPLES_V = 44;
const MAJOR_STEP = 4;

/**
 * Builds a clean quad-grid LineSegments geometry where vertex positions store
 * normalized parametric coordinates (u, v, 0) in [0, 1] and `aLineWeight`
 * distinguishes major vs. minor isoparametric curves (zero triangle diagonals).
 * Line counts (40 x 28) are decoupled from curve sampling (64 x 44) so curves
 * stay silky smooth while keeping generous spacing between fibers.
 */
function createParametricGridGeometry(): THREE.BufferGeometry {
  const horizCount = (LINES_V + 1) * SAMPLES_U;
  const vertCount = (LINES_U + 1) * SAMPLES_V;
  const totalSegments = horizCount + vertCount;

  const positions = new Float32Array(totalSegments * 2 * 3);
  const weights = new Float32Array(totalSegments * 2);

  let posOffset = 0;
  let weightOffset = 0;

  const pushSegment = (
    u0: number,
    v0: number,
    u1: number,
    v1: number,
    weight: number
  ) => {
    positions[posOffset++] = u0;
    positions[posOffset++] = v0;
    positions[posOffset++] = 0;
    positions[posOffset++] = u1;
    positions[posOffset++] = v1;
    positions[posOffset++] = 0;

    weights[weightOffset++] = weight;
    weights[weightOffset++] = weight;
  };

  // Horizontal (U) curves
  for (let j = 0; j <= LINES_V; j++) {
    const v = j / LINES_V;
    const isMajor = j % MAJOR_STEP === 0;
    const weight = isMajor ? 1.0 : 0.45;
    for (let i = 0; i < SAMPLES_U; i++) {
      pushSegment(i / SAMPLES_U, v, (i + 1) / SAMPLES_U, v, weight);
    }
  }

  // Vertical (V) curves
  for (let i = 0; i <= LINES_U; i++) {
    const u = i / LINES_U;
    const isMajor = i % MAJOR_STEP === 0;
    const weight = isMajor ? 1.0 : 0.45;
    for (let j = 0; j < SAMPLES_V; j++) {
      pushSegment(u, j / SAMPLES_V, u, (j + 1) / SAMPLES_V, weight);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aLineWeight", new THREE.BufferAttribute(weights, 1));
  // Large bounding sphere prevents frustum culling during vertex shader morphs
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 30);

  return geometry;
}

function getHexLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Ensures hover-preview wireframes stay high-contrast against the #FACC15
 * yellow gallery backdrop even when a dark-theme project has a bright/yellow accent.
 */
function getGalleryHoverInkHex(slug: string): string {
  const page = getPageBySlug(slug);
  if (!page) return GALLERY_ACCENT_COLOR;
  if (getHexLuminance(page.accentColor) < 0.28) {
    return page.accentColor;
  }
  if (getHexLuminance(page.bgColor) < 0.28) {
    return page.bgColor;
  }
  return GALLERY_ACCENT_COLOR;
}

function createWireframeUniforms() {
  return {
    uTopoWeights: {
      value: new THREE.Vector4(...GALLERY_WIREFRAME_PRESET.topoWeights),
    },
    uFreqU: { value: GALLERY_WIREFRAME_PRESET.freqU },
    uFreqV: { value: GALLERY_WIREFRAME_PRESET.freqV },
    uAmp: { value: GALLERY_WIREFRAME_PRESET.amp },
    uTwist: { value: GALLERY_WIREFRAME_PRESET.twist },
    uPinch: { value: GALLERY_WIREFRAME_PRESET.pinch },
    uTime: { value: 0 },
    uAudioHigh: { value: 0 },
    uColor: { value: new THREE.Color(GALLERY_ACCENT_COLOR) },
    uOpacity: { value: GALLERY_WIREFRAME_PRESET.opacity },
    uPassOpacity: { value: 1 },
  };
}

export function WireframeBackdrop() {
  const groupRef = useRef<THREE.Group>(null);
  const backLinesRef = useRef<THREE.LineSegments>(null);
  const frontLinesRef = useRef<THREE.LineSegments>(null);

  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerSmoothRef = useRef({ x: 0, y: 0 });
  const reducedMotionRef = useRef(false);
  const phaseTimeRef = useRef(0);
  const speedRef = useRef(GALLERY_WIREFRAME_PRESET.speed);
  const scaleRef = useRef(GALLERY_WIREFRAME_PRESET.scale);

  const currentColor = useMemo(() => new THREE.Color(GALLERY_ACCENT_COLOR), []);
  const targetColor = useMemo(() => new THREE.Color(GALLERY_ACCENT_COLOR), []);
  const galleryInkColor = useMemo(
    () => new THREE.Color(GALLERY_ACCENT_COLOR),
    []
  );
  const pageAccentColors = useMemo(
    () => PAGES.map((p) => new THREE.Color(p.accentColor)),
    []
  );
  const pageHoverInkColors = useMemo(() => {
    const map = new Map<string, THREE.Color>();
    for (const p of PAGES) {
      map.set(p.slug, new THREE.Color(getGalleryHoverInkHex(p.slug)));
    }
    return map;
  }, []);

  const geometry = useMemo(() => createParametricGridGeometry(), []);

  const backMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: wireframeBackdropVertexShader,
        fragmentShader: wireframeBackdropFragmentShader,
        uniforms: createWireframeUniforms(),
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    []
  );

  const frontMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: wireframeBackdropVertexShader,
        fragmentShader: wireframeBackdropFragmentShader,
        uniforms: createWireframeUniforms(),
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    []
  );

  // Dispose GPU resources on unmount
  useEffect(() => {
    return () => {
      geometry.dispose();
      backMaterial.dispose();
      frontMaterial.dispose();
    };
  }, [geometry, backMaterial, frontMaterial]);

  // Global passive pointer tracking + prefers-reduced-motion support
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mediaQuery.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mediaQuery.addEventListener("change", onMotionChange);

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      mediaQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  useFrame((_, rawDelta) => {
    const group = groupRef.current;
    const backLines = backLinesRef.current;
    const frontLines = frontLinesRef.current;
    if (!group || !backLines || !frontLines) return;

    const delta = Math.min(rawDelta, 0.05);
    const { scrollProgress, directTransition, hoveredSlug, crtEnabled } =
      useSceneStore.getState();

    // Compute dominant card morph factor [0..1] (mirrors MorphCardMesh & SceneBackgroundSync)
    let maxAnyMorph = 0;
    let dominantPageIdx = -1;

    if (directTransition) {
      const fromAny = directTransition.fromSlide >= 2 ? 1 : 0;
      const toAny = directTransition.toSlide >= 2 ? 1 : 0;
      maxAnyMorph = THREE.MathUtils.lerp(
        fromAny,
        toAny,
        directTransition.progress
      );
      if (directTransition.toSlide >= 2) {
        dominantPageIdx = directTransition.toSlide - 2;
      } else if (directTransition.fromSlide >= 2 && directTransition.progress < 0.5) {
        dominantPageIdx = directTransition.fromSlide - 2;
      }
    } else {
      for (let i = 0; i < PAGES.length; i++) {
        const m = computeCardMorph(scrollProgress, i);
        if (m > maxAnyMorph) {
          maxAnyMorph = m;
          dominantPageIdx = i;
        }
      }
    }

    // Resolve target wireframe preset & line color
    let targetPreset: WireframePreset = GALLERY_WIREFRAME_PRESET;
    if (directTransition && directTransition.toSlide >= 2) {
      const page = PAGES[directTransition.toSlide - 2];
      targetPreset = getWireframePreset(page?.slug);
      targetColor.copy(
        pageAccentColors[directTransition.toSlide - 2] ?? galleryInkColor
      );
    } else if (maxAnyMorph > 0.35 && dominantPageIdx >= 0) {
      const page = PAGES[dominantPageIdx];
      targetPreset = getWireframePreset(page?.slug);
      targetColor.copy(pageAccentColors[dominantPageIdx] ?? galleryInkColor);
    } else if (hoveredSlug && scrollProgress > 0.35) {
      // Gallery card hover preview: morph live to hovered project's 3D shape
      targetPreset = getWireframePreset(hoveredSlug);
      targetColor.copy(
        pageHoverInkColors.get(hoveredSlug) ?? galleryInkColor
      );
    } else {
      targetPreset = GALLERY_WIREFRAME_PRESET;
      targetColor.copy(galleryInkColor);
    }

    // Smoothly damp scalar & vector uniforms via refs (satisfies react-hooks/immutability)
    const isReduced = reducedMotionRef.current;
    const audio = sampleAudioAnalysis(delta);
    const audioLow = isReduced ? 0 : audio.low;
    const audioMid = isReduced ? 0 : audio.mid;
    const audioHigh = isReduced ? 0 : audio.high;
    const audioBeat = isReduced ? 0 : audio.beat;

    const morphSmooth = 0.24;
    const bu = (backLines.material as THREE.ShaderMaterial).uniforms;
    const fu = (frontLines.material as THREE.ShaderMaterial).uniforms;

    bu.uTopoWeights.value.x = THREE.MathUtils.damp(
      bu.uTopoWeights.value.x,
      targetPreset.topoWeights[0],
      5.5,
      delta
    );
    bu.uTopoWeights.value.y = THREE.MathUtils.damp(
      bu.uTopoWeights.value.y,
      targetPreset.topoWeights[1],
      5.5,
      delta
    );
    bu.uTopoWeights.value.z = THREE.MathUtils.damp(
      bu.uTopoWeights.value.z,
      targetPreset.topoWeights[2],
      5.5,
      delta
    );
    bu.uTopoWeights.value.w = THREE.MathUtils.damp(
      bu.uTopoWeights.value.w,
      targetPreset.topoWeights[3],
      5.5,
      delta
    );

    bu.uFreqU.value = THREE.MathUtils.damp(
      bu.uFreqU.value,
      targetPreset.freqU,
      5.5,
      delta
    );
    bu.uFreqV.value = THREE.MathUtils.damp(
      bu.uFreqV.value,
      targetPreset.freqV,
      5.5,
      delta
    );
    bu.uAmp.value = THREE.MathUtils.damp(
      bu.uAmp.value,
      targetPreset.amp + audioMid * 0.26 + audioBeat * 0.14,
      8.0,
      delta
    );
    bu.uTwist.value = THREE.MathUtils.damp(
      bu.uTwist.value,
      targetPreset.twist + audioMid * 0.22,
      7.5,
      delta
    );
    bu.uPinch.value = THREE.MathUtils.damp(
      bu.uPinch.value,
      targetPreset.pinch + audioLow * 0.28 + audioBeat * 0.16,
      8.0,
      delta
    );
    bu.uAudioHigh.value = audioHigh;

    // Slightly softer opacity on Intro/Gallery hover vs full-frame project
    let baseOpacity =
      maxAnyMorph <= 0.35 && hoveredSlug
        ? GALLERY_WIREFRAME_PRESET.opacity * 1.08
        : targetPreset.opacity;
    if (crtEnabled && maxAnyMorph <= 0.35) {
      baseOpacity *= 1.25;
    }
    const targetOpacity =
      baseOpacity + Math.min(0.08, audioHigh * 0.05 + audioBeat * 0.04);
    bu.uOpacity.value = THREE.MathUtils.damp(
      bu.uOpacity.value,
      targetOpacity,
      7.0,
      delta
    );

    const colorAlpha = 1 - Math.exp(-7 * delta);
    currentColor.lerp(targetColor, colorAlpha);
    bu.uColor.value.copy(currentColor);

    // Ambient phase time & pointer parallax (respecting prefers-reduced-motion)
    damp(speedRef, "current", targetPreset.speed, morphSmooth, delta);
    if (!isReduced) {
      phaseTimeRef.current += delta * speedRef.current;
    }
    bu.uTime.value = phaseTimeRef.current;

    damp(
      pointerSmoothRef.current,
      "x",
      isReduced ? 0 : pointerTargetRef.current.x,
      0.22,
      delta
    );
    damp(
      pointerSmoothRef.current,
      "y",
      isReduced ? 0 : pointerTargetRef.current.y,
      0.22,
      delta
    );

    // Group scale & framing orientation with subtle ambient drift + pointer parallax
    damp(scaleRef, "current", targetPreset.scale, morphSmooth, delta);
    const reactiveScale =
      scaleRef.current * (1 + audioBeat * 0.032 + audioLow * 0.018);
    damp3(
      group.scale,
      [reactiveScale, reactiveScale, reactiveScale],
      0.14,
      delta
    );

    const driftX = isReduced ? 0 : Math.sin(phaseTimeRef.current * 0.45) * 0.06;
    const driftY = isReduced ? 0 : Math.cos(phaseTimeRef.current * 0.35) * 0.08;
    const parallaxRotY = pointerSmoothRef.current.x * 0.14;
    const parallaxRotX = pointerSmoothRef.current.y * 0.09;

    dampE(
      group.rotation,
      [
        targetPreset.tilt[0] + driftX + parallaxRotX,
        targetPreset.tilt[1] + driftY + parallaxRotY,
        targetPreset.tilt[2],
      ],
      0.22,
      delta
    );

    // Sync front pass uniforms with back pass
    fu.uTopoWeights.value.copy(bu.uTopoWeights.value);
    fu.uFreqU.value = bu.uFreqU.value;
    fu.uFreqV.value = bu.uFreqV.value;
    fu.uAmp.value = bu.uAmp.value;
    fu.uTwist.value = bu.uTwist.value;
    fu.uPinch.value = bu.uPinch.value;
    fu.uTime.value = bu.uTime.value;
    fu.uAudioHigh.value = bu.uAudioHigh.value;
    fu.uColor.value.copy(bu.uColor.value);
    fu.uOpacity.value = bu.uOpacity.value;

    // Seamless two-layer renderOrder handoff:
    // Behind gallery cards (renderOrder = -10) when maxAnyMorph <= 0.55;
    // Above full-frame morphed card (renderOrder = 350) when maxAnyMorph >= 0.98.
    const frontFactor = THREE.MathUtils.smoothstep(maxAnyMorph, 0.55, 0.98);
    const backFactor = 1 - frontFactor;

    bu.uPassOpacity.value = backFactor;
    fu.uPassOpacity.value = frontFactor;

    backLines.visible = backFactor > 0.005;
    frontLines.visible = frontFactor > 0.005;
  });

  return (
    <group ref={groupRef} position={[0, 0, -2.2]}>
      <lineSegments
        ref={backLinesRef}
        geometry={geometry}
        material={backMaterial}
        renderOrder={-10}
        frustumCulled={false}
      />
      <lineSegments
        ref={frontLinesRef}
        geometry={geometry}
        material={frontMaterial}
        renderOrder={350}
        frustumCulled={false}
      />
    </group>
  );
}
