"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const WebGLStage = dynamic(
  () => import("./WebGLStage").then((m) => m.WebGLStage),
  { ssr: false }
);

export function DeferredWebGLStage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const activate = () => {
      if (!cancelled) setReady(true);
    };

    const rafId = requestAnimationFrame(() => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(activate, { timeout: 250 });
      } else {
        timerId = setTimeout(activate, 120);
      }
    });

    const onInteract = () => activate();
    window.addEventListener("pointerdown", onInteract, {
      once: true,
      passive: true,
    });
    window.addEventListener("wheel", onInteract, { once: true, passive: true });
    window.addEventListener("keydown", onInteract, { once: true });
    window.addEventListener("touchstart", onInteract, {
      once: true,
      passive: true,
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (idleId !== undefined && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) clearTimeout(timerId);
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("wheel", onInteract);
      window.removeEventListener("keydown", onInteract);
      window.removeEventListener("touchstart", onInteract);
    };
  }, []);

  if (!ready) return null;
  return <WebGLStage />;
}
