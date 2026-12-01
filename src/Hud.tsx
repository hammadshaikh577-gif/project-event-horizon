import { useEffect, useRef, useState } from "react";
import type { VisualState } from "./BlackHoleCanvas";
import { createAmbient, type Ambient } from "./audio";
import { CHAPTERS, MAX_S, chapterIndex, subscribe } from "./scroll";

// Which top-nav item each chapter belongs to.
const NAV_FOR = [null, "mission", "science", "mission", "journey"] as const;

function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none">
      <ellipse cx="16" cy="16" rx="13" ry="4.2" stroke="currentColor" strokeOpacity=".6" transform="rotate(-18 16 16)" />
      <circle cx="16" cy="16" r="5" fill="currentColor" />
    </svg>
  );
}

export function Hud({ visual, reduced }: { visual: VisualState; reduced: boolean }) {
  const [chapter, setChapter] = useState(0);
  const barRef = useRef<HTMLSpanElement>(null);
  const [soundOn, setSoundOn] = useState(false);
  const ambient = useRef<Ambient | null>(null);

  // Audio is created lazily and only ever started by the click below.
  useEffect(() => {
    const onVis = () => ambient.current?.setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      ambient.current?.dispose();
      ambient.current = null;
    };
  }, []);

  const toggleSound = () => {
    const a = (ambient.current ??= createAmbient());
    if (a.playing) {
      a.stop();
      setSoundOn(false);
    } else {
      setSoundOn(true);
      a.start().catch(() => setSoundOn(false)); // graceful if playback is blocked
    }
  };

  useEffect(() => {
    if (reduced) return;
    return subscribe((s) => {
      setChapter(chapterIndex(s));
      if (barRef.current)
        barRef.current.style.transform = `scaleY(${Math.min(1, s / MAX_S).toFixed(4)})`;
    });
  }, [reduced]);

  const active = NAV_FOR[chapter];
  const num = String(chapter + 1).padStart(2, "0");

  return (
    <>
      <header className="hud-top">
        <a className="logo" href="#arrival" aria-label="Project Event Horizon, back to the start">
          <Mark className="logo-mark" />
          <span className="label logo-name">EVENT HORIZON</span>
          <i aria-hidden="true" />
          <span className="label">EH-01</span>
        </a>
        <nav aria-label="Mission chapters" className="pill">
          <a href="#mission" aria-current={active === "mission" ? "true" : undefined}>THE MISSION</a>
          <a href="#science" aria-current={active === "science" ? "true" : undefined}>THE SCIENCE</a>
          <a href="#journey" aria-current={active === "journey" ? "true" : undefined}>THE JOURNEY</a>
          <span className="pill-sep" aria-hidden="true" />
          <button
            type="button"
            className={`sound${soundOn ? " on" : ""}`}
            aria-pressed={soundOn}
            aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
            onClick={toggleSound}
          >
            <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
            <span className="sound-text">{soundOn ? "SOUND ON" : "SOUND OFF"}</span>
          </button>
        </nav>
      </header>

      {!reduced && (
        <aside className="rail" aria-hidden="true">
          <span className="rail-line"><span ref={barRef} /></span>
          <ol>
            {CHAPTERS.map((c, i) => (
              <li key={c.id} className={i === chapter ? "on" : ""}>
                <span>{String(i + 1).padStart(2, "0")}</span> {c.label}
              </li>
            ))}
          </ol>
        </aside>
      )}

      <footer className="hud-bottom">
        <p className="label status" role="status">
          {visual === "loading" && "INITIALISING VISUAL SYSTEM"}
          {visual === "unsupported" &&
            "YOUR BROWSER DOESN'T SUPPORT THE LIVE VISUAL. SHOWING AN ALTERNATE VIEW."}
        </p>
        {!reduced && (
          <p className="label counter" aria-hidden="true">
            {num} / {String(CHAPTERS.length).padStart(2, "0")} · {CHAPTERS[chapter].label.toUpperCase()}
          </p>
        )}
        <p className="legal">A fictional mission concept. Not affiliated with or endorsed by NASA.</p>
      </footer>
    </>
  );
}
