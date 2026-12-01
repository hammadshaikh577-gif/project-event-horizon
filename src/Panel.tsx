import { useEffect, useRef, type ReactNode } from "react";
import { clamp01, ease, subscribe, type At } from "./scroll";

/**
 * A text layer that flies through 3D space as you scroll: it arrives from
 * depth (blurred, angled), settles flat, then passes the viewer and fades.
 * Styles are written straight to the element, so scrolling never re-renders React.
 */
export function Panel({
  at,
  ry = 0,
  rx = 0,
  align = "left",
  reduced,
  id,
  className = "",
  children,
}: {
  at: At;
  ry?: number;
  rx?: number;
  align?: "left" | "center" | "right";
  reduced: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const [a, b, c, d] = at;
    return subscribe((s) => {
      const inP = ease(clamp01((s - a) / (b - a)));
      const outP = ease(clamp01((s - c) / (d - c)));
      const opacity = inP * (1 - outP);
      const z = -900 * (1 - inP) + 650 * outP;
      const blur = 10 * (1 - inP) + 8 * outP;
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(0,0,${z.toFixed(1)}px) rotateY(${(
        ry * (1 - inP) -
        ry * 0.6 * outP
      ).toFixed(2)}deg) rotateX(${(rx * (1 - inP)).toFixed(2)}deg)`;
      el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
      el.style.pointerEvents = opacity > 0.6 ? "auto" : "none";
    });
  }, [at, ry, rx, reduced]);

  return (
    <div
      ref={ref}
      id={id}
      className={`panel panel-${align} ${className}`}
      style={reduced ? undefined : { opacity: 0 }}
    >
      <div className="panel-inner">{children}</div>
    </div>
  );
}
