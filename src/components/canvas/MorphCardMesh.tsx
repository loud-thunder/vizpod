"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { damp, damp3, dampE } from "maath/easing";
import { PageConfig, PAGES } from "@/config/pages";
import { useSceneStore } from "@/store/useSceneStore";
import { scrollToProgress } from "@/components/ScrollSyncManager";
import {
  cardMorphVertexShader,
  cardMorphFragmentShader,
} from "@/shaders/cardMorphShader";
import { updateCardLabelDOM } from "./cardLabelRegistry";
import { isMobileViewport } from "./deviceProfile";

interface MorphCardMeshProps {
  page: PageConfig;
  index: number;
}

let sharedDesktopCardGeo: THREE.PlaneGeometry | null = null;
let sharedMobileCardGeo: THREE.PlaneGeometry | null = null;

function getSharedCardGeometry(isMobile: boolean): THREE.PlaneGeometry {
  if (isMobile) {
    if (!sharedMobileCardGeo) {
      sharedMobileCardGeo = new THREE.PlaneGeometry(1, 1, 16, 16);
    }
    return sharedMobileCardGeo;
  }
  if (!sharedDesktopCardGeo) {
    sharedDesktopCardGeo = new THREE.PlaneGeometry(1, 1, 24, 24);
  }
  return sharedDesktopCardGeo;
}

/**
 * Computes the morph factor [0..1] for card `index` given normalized scrollProgress [0..N+1].
 * 0 = Intro, 1 = Gallery Arc, index + 2 = Card `index` morphed to full-frame.
 */
export function computeCardMorph(scrollProgress: number, index: number): number {
  const target = index + 2;
  const dist = Math.abs(scrollProgress - target);
  if (dist >= 0.65) return 0;
  // Smoothstep falloff across [0..0.65]
  const t = 1 - dist / 0.65;
  return t * t * (3 - 2 * t);
}

export function MorphCardMesh({ page, index }: MorphCardMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const projVec = useMemo(() => new THREE.Vector3(), []);
  const fullVpVec = useMemo(() => new THREE.Vector3(), []);
  const morphRef = useRef(0);
  const hoverRef = useRef(0);
  const panRef = useRef(0);

  const sharedGeometry = useMemo(
    () => getSharedCardGeometry(isMobileViewport()),
    []
  );

  const { viewport, camera, size } = useThree();

  const hoveredSlug = useSceneStore((s) => s.hoveredSlug);
  const setHoveredSlug = useSceneStore((s) => s.setHoveredSlug);

  const isHovered = hoveredSlug === page.slug;

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(page.bgColor) },
      uSecondaryColor: { value: new THREE.Color(page.secondaryColor) },
      uAccentColor: { value: new THREE.Color(page.accentColor) },
      uMorph: { value: 0 },
      uHover: { value: 0 },
      uRadius: { value: 0.06 },
      uAspect: { value: 0.72 },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    }),
    [page.bgColor, page.secondaryColor, page.accentColor]
  );

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const {
      scrollProgress,
      directTransition,
      carouselPan,
      mobileCardIndex,
      contentOpacity,
    } = useSceneStore.getState();

    const isIncoming = directTransition?.toSlide === index + 2;
    const isOutgoing = directTransition?.fromSlide === index + 2;
    const isSlideToSlideDirect = Boolean(
      directTransition &&
        directTransition.fromSlide >= 2 &&
        directTransition.toSlide >= 2
    );

    const targetMorph = directTransition
      ? isSlideToSlideDirect
        ? isIncoming || isOutgoing
          ? 1
          : 0
        : THREE.MathUtils.lerp(
            computeCardMorph(directTransition.fromSlide, index),
            computeCardMorph(directTransition.toSlide, index),
            directTransition.progress
          )
      : computeCardMorph(scrollProgress, index);

    // Smoothly damp morph, hover, and horizontal carousel pan
    if (isSlideToSlideDirect && (isIncoming || isOutgoing)) {
      morphRef.current = 1;
    } else {
      morphRef.current = THREE.MathUtils.damp(
        morphRef.current,
        targetMorph,
        7,
        delta
      );
    }
    const m = morphRef.current;

    const isCompact = viewport.width < 7 || isMobileViewport();
    const total = PAGES.length;
    const halfSpan = (total - 1) / 2;

    damp(hoverRef, "current", isHovered ? 1 : 0, 0.15, delta);
    damp(
      panRef,
      "current",
      isCompact ? mobileCardIndex : carouselPan,
      0.16,
      delta
    );

    // Determine card dimensions in gallery carousel (responsive to viewport)
    const centerIndex = isCompact
      ? panRef.current
      : halfSpan + panRef.current * Math.max(0, halfSpan - 0.5);
    const relOffset = index - centerIndex;

    const cardW = isCompact ? Math.min(2.35, viewport.width * 0.62) : 1.78;
    const cardH = cardW * 1.38;
    const spacing = isCompact
      ? Math.max(viewport.width * 1.15, cardW * 1.75)
      : 2.12;

    // Intro-to-Gallery reveal [0..1]: at 0 cards are hidden below; as scrolling starts they slide up and fade in
    const galleryReveal = directTransition
      ? THREE.MathUtils.lerp(
          directTransition.fromSlide === 0 ? 0 : 1,
          directTransition.toSlide === 0 ? 0 : 1,
          directTransition.progress
        )
      : THREE.MathUtils.smoothstep(scrollProgress, 0, 1);
    const mobileFocusFade = isCompact
      ? THREE.MathUtils.lerp(
          THREE.MathUtils.clamp(1 - Math.abs(relOffset) * 1.15, 0, 1),
          1,
          m
        )
      : 1;
    const cardOpacity =
      (isSlideToSlideDirect
        ? isIncoming
          ? directTransition!.progress
          : isOutgoing
            ? 1
            : 0
        : THREE.MathUtils.smoothstep(galleryReveal, 0.15, 0.75)) *
      mobileFocusFade;
    const introOffsetY = THREE.MathUtils.lerp(-viewport.height * 0.72, 0, galleryReveal);
    const introOffsetZ = THREE.MathUtils.lerp(-0.9, 0, galleryReveal);

    let maxAnyMorph = m;
    if (directTransition) {
      const fromAny = directTransition.fromSlide >= 2 ? 1 : 0;
      const toAny = directTransition.toSlide >= 2 ? 1 : 0;
      maxAnyMorph = Math.max(
        m,
        THREE.MathUtils.lerp(fromAny, toAny, directTransition.progress)
      );
    } else {
      for (let i = 0; i < PAGES.length; i++) {
        const otherM = computeCardMorph(scrollProgress, i);
        if (otherM > maxAnyMorph) maxAnyMorph = otherM;
      }
    }

    const recedeOffset = directTransition
      ? maxAnyMorph * 0.8 * (1 - m)
      : scrollProgress > 1.2
        ? 0.8 * (1 - m)
        : 0;

    // Gallery arc transform relative to current carousel center
    const arcX = relOffset * spacing;
    const arcY =
      Math.sin(relOffset * 0.35) * 0.1 +
      hoverRef.current * 0.16 * (1 - m) +
      introOffsetY;
    const arcZ = -Math.abs(relOffset) * 0.42 + introOffsetZ - recedeOffset;
    const arcRotY = THREE.MathUtils.clamp(-relOffset * 0.13, -0.75, 0.75);
    const arcRotX = hoverRef.current * -0.06 * (1 - m);

    // Full-frame transform at z = 0.5
    const fullZ = 0.5;
    fullVpVec.set(0, 0, fullZ);
    const fullVp = viewport.getCurrentViewport(camera, fullVpVec);
    const fullW = fullVp.width * 1.03;
    const fullH = fullVp.height * 1.03;

    // Interpolate position, rotation, and scale
    const targetX = THREE.MathUtils.lerp(arcX, 0, m);
    const targetY = THREE.MathUtils.lerp(arcY, 0, m);
    const targetZ = THREE.MathUtils.lerp(arcZ, fullZ, m);

    const targetScaleX = THREE.MathUtils.lerp(cardW, fullW, m);
    const targetScaleY = THREE.MathUtils.lerp(cardH, fullH, m);

    const targetRotX = THREE.MathUtils.lerp(arcRotX, 0, m);
    const targetRotY = THREE.MathUtils.lerp(arcRotY, 0, m);

    damp3(mesh.position, [targetX, targetY, targetZ], 0.12, delta);
    damp3(mesh.scale, [targetScaleX, targetScaleY, 1], 0.12, delta);
    dampE(mesh.rotation, [targetRotX, targetRotY, 0], 0.12, delta);

    // Render priority: incoming card renders cleanly above outgoing card during cross-morph
    if (isIncoming) {
      mesh.renderOrder = 200 + Math.round(m * 100);
    } else if (isOutgoing) {
      mesh.renderOrder = 100 + Math.round(m * 100);
    } else {
      mesh.renderOrder = Math.round(m * 100 + hoverRef.current * 10);
    }

    // Update shader uniforms and visibility
    mesh.visible = cardOpacity > 0.005;
    const mat = mesh.material as THREE.ShaderMaterial;
    mat.uniforms.uMorph.value = m;
    mat.uniforms.uHover.value = hoverRef.current;
    mat.uniforms.uRadius.value = THREE.MathUtils.lerp(0.055, 0.0, m);
    mat.uniforms.uAspect.value = targetScaleX / Math.max(0.001, targetScaleY);
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uOpacity.value = cardOpacity;

    // Project 3D card center to 2D screen coordinates for crisp DOM label
    // Fade ALL gallery labels out whenever any card is morphing into full-frame
    const introLabelFade = directTransition
      ? THREE.MathUtils.smoothstep(galleryReveal, 0.35, 0.9)
      : THREE.MathUtils.smoothstep(scrollProgress, 0.35, 0.9);
    const labelOpacity =
      Math.max(0, 1 - maxAnyMorph * 3.5) *
      introLabelFade *
      contentOpacity *
      mobileFocusFade;
    if (labelOpacity > 0.01) {
      projVec.copy(mesh.position).project(camera);
      const screenX = (projVec.x * 0.5 + 0.5) * size.width;
      const screenY = (-projVec.y * 0.5 + 0.5) * size.height;
      const labelScale = 1.0;
      updateCardLabelDOM(page.slug, screenX, screenY, labelScale, labelOpacity);
    } else {
      updateCardLabelDOM(page.slug, 0, 0, 1, 0);
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    useSceneStore.getState().setMobileCardIndex(index);
    scrollToProgress(index + 2);
  };

  return (
    <mesh
      ref={meshRef}
      geometry={sharedGeometry}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredSlug(page.slug);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (useSceneStore.getState().hoveredSlug === page.slug) {
          setHoveredSlug(null);
        }
        document.body.style.cursor = "auto";
      }}
      onClick={handleClick}
    >
      <shaderMaterial
        vertexShader={cardMorphVertexShader}
        fragmentShader={cardMorphFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
