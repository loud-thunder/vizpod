"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { audioAnalysis } from "@/audio/toneEngine";
import { isMobileViewport } from "./deviceProfile";
import { useSceneStore } from "@/store/useSceneStore";
import {
  crtPostFragmentShader,
  crtPostVertexShader,
} from "@/shaders/crtPostShader";

/**
 * Fullscreen WebGL CRT post-processing pass.
 * When `crtEnabled` is true, renders the main scene into an offscreen
 * HalfFloat render target and composites it through `crtPostShader`
 * (edge fisheye, scanlines, subtle waves, and audio/scroll-reactive wave glitches).
 * When disabled, renders the scene directly with zero overhead.
 */
export function CrtPostEffect() {
  const { gl, scene, camera, size } = useThree();

  const reducedMotionRef = useRef(false);
  const lastScrollRef = useRef(useSceneStore.getState().scrollProgress);
  const scrollVelRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const renderTarget = useMemo(() => {
    const isMobile = isMobileViewport();
    return new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      type: THREE.HalfFloatType,
      depthBuffer: true,
      stencilBuffer: false,
      samples: !isMobile && gl.capabilities.isWebGL2 ? 2 : 0,
    });
  }, [gl]);

  useEffect(() => {
    const dpr = gl.getPixelRatio();
    const width = Math.max(1, Math.floor(size.width * dpr));
    const height = Math.max(1, Math.floor(size.height * dpr));
    renderTarget.setSize(width, height);
  }, [gl, renderTarget, size.width, size.height]);

  useEffect(() => {
    return () => {
      renderTarget.dispose();
    };
  }, [renderTarget]);

  const postPassRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    material: THREE.ShaderMaterial;
  } | null>(null);

  useEffect(() => {
    const pScene = new THREE.Scene();
    const pCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const pMaterial = new THREE.ShaderMaterial({
      vertexShader: crtPostVertexShader,
      fragmentShader: crtPostFragmentShader,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tDiffuse: { value: null },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uAudioHigh: { value: 0 },
        uAudioBeat: { value: 0 },
        uScrollVelocity: { value: 0 },
        uReducedMotion: { value: 0 },
      },
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pMaterial);
    quad.frustumCulled = false;
    pScene.add(quad);

    postPassRef.current = {
      scene: pScene,
      camera: pCamera,
      material: pMaterial,
    };

    return () => {
      postPassRef.current = null;
      pMaterial.dispose();
      quad.geometry.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const { crtEnabled, scrollProgress, directTransition } =
      useSceneStore.getState();
    const postPass = postPassRef.current;

    if (!crtEnabled || !postPass) {
      gl.setRenderTarget(null);
      gl.render(scene, camera);
      return;
    }

    const dpr = gl.getPixelRatio();
    const { uniforms } = postPass.material;
    uniforms.uResolution.value.set(
      Math.max(1, size.width * dpr),
      Math.max(1, size.height * dpr)
    );
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uReducedMotion.value = reducedMotionRef.current ? 1 : 0;

    // Track smoothed scroll / transition velocity for glitch reactivity
    const dt = Math.max(delta, 0.001);
    const rawVel = Math.abs(scrollProgress - lastScrollRef.current) / dt;
    lastScrollRef.current = scrollProgress;
    const transitionBoost = directTransition ? 0.55 : 0;
    const targetVel = Math.min(1, rawVel * 0.25 + transitionBoost);
    scrollVelRef.current = THREE.MathUtils.damp(
      scrollVelRef.current,
      targetVel,
      6,
      delta
    );
    uniforms.uScrollVelocity.value = scrollVelRef.current;

    // Read live audio analysis (sampled by WireframeBackdrop in this frame)
    uniforms.uAudioHigh.value = audioAnalysis.active ? audioAnalysis.high : 0;
    uniforms.uAudioBeat.value = audioAnalysis.active ? audioAnalysis.beat : 0;

    gl.setRenderTarget(renderTarget);
    gl.clear();
    gl.render(scene, camera);

    uniforms.tDiffuse.value = renderTarget.texture;
    gl.setRenderTarget(null);
    gl.render(postPass.scene, postPass.camera);
  }, 1);

  return null;
}
