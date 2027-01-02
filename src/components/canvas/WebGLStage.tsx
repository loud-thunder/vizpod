"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { GALLERY_BG_COLOR, PAGES } from "@/config/pages";
import { useSceneStore } from "@/store/useSceneStore";
import { isMobileViewport, useIsMobileViewport } from "./deviceProfile";
import { MorphCardMesh, computeCardMorph } from "./MorphCardMesh";
import { WireframeBackdrop } from "./WireframeBackdrop";
import { CrtPostEffect } from "./CrtPostEffect";
import { cardLabelRefs } from "./cardLabelRegistry";

// @react-three/fiber v9.8.2 still instantiates THREE.Clock internally, which
// three@0.183+ logs as deprecated. Filter only that internal warning until R3F
// migrates to THREE.Timer.
const DEPRECATED_CLOCK_WARNING =
  "THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.";

type ThreeConsoleFn = ((
  type: "log" | "warn" | "error",
  message: string,
  ...params: unknown[]
) => void) & { __isClockFilter?: boolean };

const prevThreeConsoleFn = THREE.getConsoleFunction() as ThreeConsoleFn | null;
if (!prevThreeConsoleFn?.__isClockFilter) {
  const filteredThreeConsoleFn: ThreeConsoleFn = Object.assign(
    (type: "log" | "warn" | "error", message: string, ...params: unknown[]) => {
      if (type === "warn" && message === DEPRECATED_CLOCK_WARNING) return;
      if (prevThreeConsoleFn) {
        prevThreeConsoleFn(type, message, ...params);
      } else {
        console[type](message, ...params);
      }
    },
    { __isClockFilter: true }
  );
  THREE.setConsoleFunction(filteredThreeConsoleFn);
}

function SceneBackgroundSync() {
  const bgRef = useRef<THREE.Color>(null);
  const targetColor = useRef(new THREE.Color(GALLERY_BG_COLOR));
  const galleryColor = useMemo(() => new THREE.Color(GALLERY_BG_COLOR), []);
  const pageColors = useMemo(
    () => PAGES.map((p) => new THREE.Color(p.bgColor)),
    []
  );

  useFrame((_, delta) => {
    if (!bgRef.current) return;
    const { scrollProgress, directTransition } = useSceneStore.getState();

    if (directTransition) {
      const getSlideColor = (slide: number) =>
        slide >= 2 ? (pageColors[slide - 2] ?? galleryColor) : galleryColor;

      const fromColor = getSlideColor(directTransition.fromSlide);
      const toColor = getSlideColor(directTransition.toSlide);
      targetColor.current
        .copy(fromColor)
        .lerp(toColor, directTransition.progress);
    } else {
      // Find the dominant morphed card and blend WebGL clear color toward its bgColor
      let maxMorph = 0;
      let dominantColor = galleryColor;

      for (let i = 0; i < PAGES.length; i++) {
        const m = computeCardMorph(scrollProgress, i);
        if (m > maxMorph) {
          maxMorph = m;
          dominantColor = pageColors[i];
        }
      }

      targetColor.current.copy(galleryColor).lerp(dominantColor, maxMorph);
    }

    const alpha = 1 - Math.exp(-8 * delta);
    bgRef.current.lerp(targetColor.current, alpha);
  });

  return <color attach="background" args={[GALLERY_BG_COLOR]} ref={bgRef} />;
}

export function WebGLStage() {
  const activeSlug = useSceneStore((s) => s.activeSlug);
  const setCarouselPan = useSceneStore((s) => s.setCarouselPan);
  const nudgeCarouselPan = useSceneStore((s) => s.nudgeCarouselPan);
  const [mounted, setMounted] = useState(false);

  const isMobile = useIsMobileViewport();

  useEffect(() => {
    const rafId = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (useSceneStore.getState().activeSlug) return;
      if (e.key === "ArrowLeft") {
        nudgeCarouselPan(-0.22);
      } else if (e.key === "ArrowRight") {
        nudgeCarouselPan(0.22);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nudgeCarouselPan]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeSlug || isMobile || isMobileViewport() || e.pointerType === "touch") {
      return;
    }
    const normX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    // Slight overdrive (1.15x) so edge cards center comfortably before cursor hits screen edge
    setCarouselPan(normX * 1.15);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className={`fixed inset-0 z-0 transition-opacity duration-500 ${
        mounted ? "opacity-100" : "opacity-0"
      } ${activeSlug ? "pointer-events-none" : "pointer-events-auto"}`}
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 8], fov: 45, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <SceneBackgroundSync />
        <WireframeBackdrop />
        <group>
          {PAGES.map((page, index) => (
            <MorphCardMesh key={page.id} page={page} index={index} />
          ))}
        </group>
        <CrtPostEffect />
      </Canvas>

      {/* Projected 2D Gallery Card Labels (no React root portals, zero bleed-through) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        {PAGES.map((page) => (
          <div
            key={page.id}
            ref={(el) => {
              cardLabelRefs[page.slug] = el;
            }}
            className="absolute top-0 left-0 flex flex-col items-start justify-between w-[180px] h-[240px] p-4 will-change-transform"
            style={{ color: page.textColor, opacity: 0 }}
          >
            <div className="flex w-full items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] opacity-75">
              <span>{page.number}</span>
              <span>{page.category}</span>
            </div>

            <div className="space-y-1.5">
              <div
                className="h-[2px] w-6 rounded-full"
                style={{ backgroundColor: page.accentColor }}
              />
              <h2 className="text-base font-semibold leading-tight tracking-tight">
                {page.title}
              </h2>
              <p className="text-[11px] leading-snug opacity-75 line-clamp-2">
                {page.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
