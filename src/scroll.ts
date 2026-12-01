/**
 * Single shared scroll driver. Everything scroll-reactive (background, HUD,
 * 3D text panels) subscribes here so there is one scroll listener and one
 * rAF loop. Progress `s` is measured in viewport heights (scrollY / innerHeight)
 * and eased, so motion feels weighty rather than jittery.
 */
export type Listener = (s: number) => void;

export interface Chapter {
  id: string;
  label: string;
  vh: number;
}

export const CHAPTERS: Chapter[] = [
  { id: "arrival", label: "Arrival", vh: 100 },
  { id: "destination", label: "Destination", vh: 200 },
  { id: "science", label: "Science", vh: 300 },
  { id: "objectives", label: "Objectives", vh: 360 },
  { id: "journey", label: "Journey", vh: 210 },
];

export const TOTAL_VH = CHAPTERS.reduce((n, c) => n + c.vh, 0);
/** Chapter start positions in viewport heights. */
export const CHAPTER_START: number[] = (() => {
  let acc = 0;
  return CHAPTERS.map((c) => {
    const start = acc;
    acc += c.vh / 100;
    return start;
  });
})();
export const MAX_S = TOTAL_VH / 100 - 1;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd] for a panel. */
export type At = [number, number, number, number];
export const beat = (start: number, hold = 0.25): At => [
  start,
  start + 0.3,
  start + 0.3 + hold,
  start + 0.6 + hold,
];

export function chapterIndex(s: number): number {
  let idx = 0;
  CHAPTER_START.forEach((start, i) => {
    if (s + 0.5 >= start) idx = i;
  });
  return idx;
}

const listeners = new Set<Listener>();
let target = 0;
let current = 0;
let frame = 0;
let attached = false;
let instant = false;

function read() {
  target = Math.min(MAX_S, Math.max(0, window.scrollY / window.innerHeight));
  if (instant) current = target;
  if (!frame) frame = requestAnimationFrame(tick);
}

function tick() {
  current = instant ? target : current + (target - current) * 0.09;
  if (Math.abs(target - current) < 0.0004) current = target;
  listeners.forEach((fn) => fn(current));
  frame = current === target ? 0 : requestAnimationFrame(tick);
}

function attach() {
  if (attached) return;
  attached = true;
  window.addEventListener("scroll", read, { passive: true });
  window.addEventListener("resize", read);
  read();
}

function detach() {
  if (!attached) return;
  attached = false;
  window.removeEventListener("scroll", read);
  window.removeEventListener("resize", read);
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
}

export function setInstant(value: boolean) {
  instant = value;
  if (attached) read();
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  attach();
  fn(current);
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0) detach();
  };
}
