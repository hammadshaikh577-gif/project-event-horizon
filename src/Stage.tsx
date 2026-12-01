import { useEffect, useRef } from "react";
import {
  BlackHoleCanvas,
  type BlackHoleRenderer,
  type VisualState,
} from "./BlackHoleCanvas";
import { clamp01, ease, lerp, subscribe } from "./scroll";

/** Scroll-keyed camera: [s, scale, tx(vw), ty(vh), shade, diskK, starsK, yaw(rad)] */
const KEYS: number[][] = [
  [0.0, 1.0, 0, 0, 0.0, 1.0, 1.0, 0.0],
  [1.0, 1.25, -4, -2, 0.16, 1.0, 1.0, 0.0],
  [3.0, 1.7, -8, -4, 0.42, 1.15, 1.1, 0.22],
  [4.5, 1.6, -7, -3, 0.5, 0.85, 1.25, -0.3],
  [6.0, 1.55, -6, -3, 0.52, 0.8, 1.3, 0.3],
  [8.5, 1.35, -3, -1.5, 0.55, 0.95, 1.2, -0.2],
  [9.6, 1.2, -2, -1, 0.5, 0.9, 1.1, 0.0],
  [10.7, 1.0, 0, 0, 0.18, 1.2, 1.0, 0.0],
];

function sample(s: number): number[] {
  if (s <= KEYS[0][0]) return KEYS[0];
  for (let i = 1; i < KEYS.length; i++) {
    if (s <= KEYS[i][0]) {
      const a = KEYS[i - 1];
      const b = KEYS[i];
      const t = ease(clamp01((s - a[0]) / (b[0] - a[0])));
      return a.map((v, k) => (k === 0 ? s : lerp(v, b[k], t)));
    }
  }
  return KEYS[KEYS.length - 1];
}

/**
 * Fixed full-viewport background. The vgpu renderer is mounted once and never
 * re-created on scroll; scroll only (a) transforms this layer (push-in/drift),
 * (b) dims it for text contrast, and (c) nudges the renderer's cheap per-frame
 * settings (disk/star brightness, yaw). No camera re-bake happens while scrolling.
 */
export function Stage({
  visual,
  reduced,
  onState,
}: {
  visual: VisualState;
  reduced: boolean;
  onState: (s: VisualState) => void;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<BlackHoleRenderer | null>(null);
  const base = useRef<{ disk: number; stars: number } | null>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const shade = shadeRef.current;
    if (!layer || !shade) return;

    return subscribe((s) => {
      const [, scale, tx, ty, dim, diskK, starsK, yaw] = sample(s);
      if (reduced) {
        layer.style.transform = "";
        shade.style.opacity = String(Math.max(0.35, dim));
      } else {
        layer.style.transform = `translate3d(${tx}vw, ${ty}vh, 0) scale(${scale})`;
        shade.style.opacity = String(dim);
      }
      const r = rendererRef.current;
      if (r) {
        base.current ??= {
          disk: r.settings.disk.brightness,
          stars: r.settings.stars.brightness,
        };
        r.settings.disk.brightness = base.current.disk * diskK;
        r.settings.stars.brightness = base.current.stars * starsK;
        r.setYawOffset(reduced ? 0 : yaw);
      }
    });
  }, [reduced]);

  return (
    <div className="stage" aria-hidden="true">
      <div className="stage-layer" ref={layerRef}>
        {visual !== "unsupported" && (
          <BlackHoleCanvas
            onState={onState}
            onRenderer={(r) => {
              rendererRef.current = r;
              if (!r) base.current = null;
            }}
          />
        )}
        {visual === "unsupported" && <div className="bh-fallback" />}
      </div>
      <div className="vignette" />
      <div className="shade" ref={shadeRef} />
    </div>
  );
}
