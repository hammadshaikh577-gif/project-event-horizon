import { useEffect, useRef, useState } from "react";
import { createRenderer } from "../optimized-black-hole/renderer";

export type VisualState = "loading" | "ready" | "unsupported";
export type BlackHoleRenderer = ReturnType<typeof createRenderer>;

/**
 * Hosts the vgpu optimized-black-hole renderer.
 * Lifecycle mirrors the example: create on mount, dispose on unmount.
 * Adds a WebGPU feature check, load/failure state, and hands the live
 * renderer to the parent so scroll can drive its cheap per-frame settings.
 */
export function BlackHoleCanvas({
  onState,
  onRenderer,
}: {
  onState: (s: VisualState) => void;
  onRenderer?: (r: BlackHoleRenderer | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!("gpu" in navigator)) {
      onState("unsupported");
      return;
    }
    let cancelled = false;
    const renderer = createRenderer({ canvas });
    onRenderer?.(renderer);
    renderer.ready.then(
      () => {
        if (cancelled) return;
        setReady(true);
        onState("ready");
      },
      () => {
        // The renderer disposes itself on failure.
        if (!cancelled) onState("unsupported");
      }
    );
    return () => {
      cancelled = true;
      onRenderer?.(null);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`bh-canvas${ready ? " is-ready" : ""}`}
    />
  );
}
