"use client";
// FEATURE: public-board | OWNER: Deghne | STATUS: built
// The proof section's picture. A still poster (the finished repair) shows first, so the section is
// never empty and slow computers get a sharp picture. Near the section, three.js loads and the 3D
// street takes over, following the scroll. Under reduced motion, without WebGL, or on screens too
// short for the pinned scene, the poster stays: it shows the same finished state the CSS rests on.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProofScene } from "./proofScene3d";
import { proofFrame } from "./proofTimeline";

// The pinned scroll scenes only run from this height up (landing.css, "Pinned scenes").
const PINNED_MIN_HEIGHT_REM = 36;

export function ProofRoad({ label }: { label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest<HTMLElement>(".lp-proof");
    if (!canvas || !section) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const still =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.innerHeight < PINNED_MIN_HEIGHT_REM * rem ||
      !CSS.supports("animation-timeline: view()");
    if (still) return;

    let scene: ProofScene | null = null;
    let cancelled = false;
    let visible = false;
    let frameRequest = 0;
    let lastProgress = -1;

    // Scroll progress through the pinned section, measured like the CSS timeline that drives the
    // clock (view-timeline --lp-scene, contain 0% to 100%, inset by the sticky header).
    const progress = () => {
      const header = document.querySelector(".lp-header")?.getBoundingClientRect().height ?? 0;
      const box = section.getBoundingClientRect();
      const range = box.height - (window.innerHeight - header);
      return range > 0 ? (header - box.top) / range : 1;
    };

    const draw = (force = false) => {
      frameRequest = 0;
      if (!scene || !visible) return;
      const p = Math.min(1, Math.max(0, progress()));
      if (!force && Math.abs(p - lastProgress) < 0.0005) return;
      lastProgress = p;
      scene.render(proofFrame(p));
    };
    const requestDraw = () => {
      if (!frameRequest) frameRequest = requestAnimationFrame(() => draw());
    };

    const sizeToBox = () => {
      if (!scene) return;
      scene.resize(canvas.clientWidth, canvas.clientHeight);
      draw(true);
    };
    const resizer = new ResizeObserver(sizeToBox);

    // The poster stays whenever WebGL is missing or lost.
    const onLost = (event: Event) => {
      event.preventDefault();
      setReady(false);
      scene?.dispose();
      scene = null;
    };

    const start = async () => {
      try {
        const { createProofScene } = await import("./proofScene3d");
        if (cancelled) return;
        const css = getComputedStyle(document.documentElement);
        const token = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
        scene = createProofScene(canvas, { tint: token("tint"), surface: token("surface"), line: token("line"), soft: token("soft"), ink: token("ink") });
        canvas.addEventListener("webglcontextlost", onLost);
        resizer.observe(canvas);
        sizeToBox();
        setReady(true);
      } catch (error) {
        // No WebGL, or the chunk failed to load: the poster already shows the finished repair.
        console.warn("Proof scene unavailable, showing the poster", error);
      }
    };

    // Load three.js only when the section is about a screen away, and draw only while it is on screen.
    let started = false;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !started) {
          started = true;
          void start();
        }
        if (visible) requestDraw();
      },
      { rootMargin: "100% 0px" },
    );
    watcher.observe(section);
    window.addEventListener("scroll", requestDraw, { passive: true });

    return () => {
      cancelled = true;
      watcher.disconnect();
      resizer.disconnect();
      window.removeEventListener("scroll", requestDraw);
      canvas.removeEventListener("webglcontextlost", onLost);
      cancelAnimationFrame(frameRequest);
      scene?.dispose();
    };
  }, []);

  return (
    <div className="lp-road" role="img" aria-label={label}>
      {/* Rendered from the 3D scene at its finished state (see proofScene3d.ts). */}
      <Image src="/landing/proof-poster.webp" alt="" fill sizes="(min-width: 64rem) 60vw, 100vw" className="lp-road-poster" />
      <canvas ref={canvasRef} className="lp-road-canvas" data-ready={ready ? "" : undefined} aria-hidden="true" />
    </div>
  );
}
