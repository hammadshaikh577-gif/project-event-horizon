import { useEffect, useState } from "react";
import type { VisualState } from "./BlackHoleCanvas";
import { Hud } from "./Hud";
import { Panel } from "./Panel";
import { Stage } from "./Stage";
import { CHAPTER_START, TOTAL_VH, beat, setInstant } from "./scroll";

const science = [
  ["GRAVITY,", "magnified", "Intense gravity curves spacetime and bends the path of light travelling around a black hole."],
  ["LIGHT,", "rewritten", "A luminous accretion disk of superheated matter swirls around the black hole, shaped by the forces holding it there."],
  ["TIME,", "distorted", "Strong gravity changes how time passes, relative to an observer far away."],
] as const;

const objectives = [
  ["Observe the accretion environment", "Study the structure and behaviour of the matter surrounding the black hole."],
  ["Trace the bending of light", "Investigate gravitational lensing in an extreme gravitational environment."],
  ["Study relativistic effects", "Gather observations that help scientists model spacetime near a supermassive black hole."],
  ["Transmit the findings", "Relay observations, gathered from outside the event horizon, for analysis."],
] as const;

const timeline = [
  ["2049", "Departure"],
  ["", "Deep-space cruise"],
  ["", "Observation phase"],
  ["", "Data transmission"],
] as const;

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? "reduced" : "full";
    setInstant(reduced);
  }, [reduced]);
  return reduced;
}

export function App() {
  const [visual, setVisual] = useState<VisualState>("loading");
  const reduced = useReducedMotion();
  const [, destination, sciStart, objStart, journeyStart] = CHAPTER_START;
  const R = reduced;

  return (
    <>
      <Stage visual={visual} reduced={reduced} onState={setVisual} />
      <Hud visual={visual} reduced={reduced} />

      <main id="arrival">
        {/* Scroll space + anchor targets (full-motion mode) */}
        <div className="track" style={reduced ? undefined : { height: `${TOTAL_VH}vh` }}>
          {!reduced && (
            <>
              <span id="mission" className="anchor" style={{ top: `${(destination + 0.3) * 100}vh` }} />
              <span id="science" className="anchor" style={{ top: `${(sciStart + 0.3) * 100}vh` }} />
              <span id="journey" className="anchor" style={{ top: `${(journeyStart + 0.5) * 100}vh` }} />
            </>
          )}
        </div>

        <div className="flight">
          {/* 01 — ARRIVAL */}
          <Panel reduced={R} at={[-0.6, 0, 0.35, 0.95]} ry={-10} className="hero-panel">
            <p className="label gold">NASA DEEP SPACE EXPLORATION CONCEPT · 2049</p>
            <h1 className="display xl">
              PROJECT
              <br />
              EVENT <em>Horizon</em>
            </h1>
            <p className="kicker">THE EDGE OF EVERYTHING WE KNOW.</p>
            <p className="body">
              One mission. One extraordinary destination. An attempt to understand
              what happens at the edge of spacetime.
            </p>
            <a className="cta" href="#mission">
              EXPLORE THE MISSION <span aria-hidden="true">→</span>
            </a>
          </Panel>

          {/* 02 — DESTINATION */}
          <Panel reduced={R} id={reduced ? "mission" : undefined} at={beat(destination - 0.05, 0.5)} ry={-16}>
            <p className="label gold">01 — THE DESTINATION</p>
            <h2 className="display">
              A place where <em>space</em> and <em>time</em> reveal their strangest secrets.
            </h2>
            <p className="body">
              At the heart of a distant quasar lies one of the most extreme objects
              known to science: a supermassive black hole. Its gravity shapes the
              space around it, bends the path of light and powers a brilliant
              accretion environment.
            </p>
            <p className="note">
              TON 618 is the real astronomical object inspiring this fictional
              mission concept.
            </p>
          </Panel>

          <Panel reduced={R} at={beat(destination + 0.95, 0.5)} ry={16} align="right">
            <p className="label gold">WHERE LIGHT BENDS BACK</p>
            <h2 className="display">
              Close to the horizon, light <em>wraps</em> around the dark.
            </h2>
            <p className="body">
              Near a black hole, gravity curves light so strongly that its path can
              loop around the object itself. It is one of the effects this mission
              concept is built to study.
            </p>
          </Panel>

          {/* 03 — SCIENCE */}
          <Panel reduced={R} id={reduced ? "science" : undefined} at={beat(sciStart, 0.25)} ry={-14}>
            <p className="label gold">02 — THE SCIENCE</p>
            <h2 className="display">
              The universe doesn&apos;t play by <em>ordinary</em> rules.
            </h2>
          </Panel>
          {science.map(([a, b, text], i) => (
            <Panel
              key={a}
              reduced={R}
              at={beat(sciStart + 0.7 * (i + 1), 0.25)}
              ry={i % 2 ? 14 : -14}
              align={i % 2 ? "right" : "left"}
            >
              <h3 className="display lg">
                {a} <em>{b}</em>
              </h3>
              <p className="body">{text}</p>
            </Panel>
          ))}

          {/* 04 — OBJECTIVES + PROBE */}
          <Panel reduced={R} at={beat(objStart, 0.2)} ry={-14}>
            <p className="label gold">03 — THE OBJECTIVES</p>
            <h2 className="display">
              We&apos;re going <em>closer</em> to the unknown.
            </h2>
            <p className="body">
              An autonomous research probe. A carefully planned observational
              trajectory. Four scientific goals.
            </p>
          </Panel>
          {objectives.map(([t, d], i) => (
            <Panel
              key={t}
              reduced={R}
              at={beat(objStart + 0.6 * (i + 1), 0.2)}
              ry={i % 2 ? 14 : -14}
              align={i % 2 ? "right" : "left"}
            >
              <p className="bignum" aria-hidden="true">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="display lg">{t}</h3>
              <p className="body">{d}</p>
            </Panel>
          ))}
          <Panel reduced={R} at={beat(objStart + 3.0, 0.3)} ry={-14} align="center">
            <p className="label gold">04 — THE PROBE</p>
            <h2 className="display">
              Observing from <em>outside</em> the event horizon.
            </h2>
            <p className="body">
              The probe is an autonomous observer on a carefully planned
              trajectory that keeps it outside the boundary beyond which nothing,
              including light, can escape. It watches, measures and transmits from
              a safe distance.
            </p>
          </Panel>

          {/* 05 — JOURNEY */}
          <Panel reduced={R} id={reduced ? "journey" : undefined} at={[journeyStart - 0.05, journeyStart + 0.3, journeyStart + 0.5, journeyStart + 0.8]} ry={-10} align="center" className="wide">
            <p className="label gold">05 — THE JOURNEY</p>
            <h2 className="display">
              Every mile takes us <em>further</em> in.
            </h2>
            <ol className="timeline">
              {timeline.map(([y, t]) => (
                <li key={t}>
                  <span className="label gold">{y || "—"}</span>
                  {t}
                </li>
              ))}
            </ol>
            <p className="note">An illustrative sequence for a fictional mission.</p>
          </Panel>

          <Panel reduced={R} at={[journeyStart + 0.6, journeyStart + 0.95, 99, 100]} ry={-8} align="center" className="closing">
            <h2 className="display xl">
              The universe is <em>waiting.</em>
            </h2>
            <p className="body">
              The edge of the known is not the end of discovery. The questions are
              still out there, and so are we.
            </p>
            <a className="cta" href="#arrival">
              RETURN TO ORBIT <span aria-hidden="true">↑</span>
            </a>
          </Panel>
        </div>
      </main>
    </>
  );
}
