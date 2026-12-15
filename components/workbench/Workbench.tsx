"use client";

import Image from "next/image";
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import ArrowUpRight from "../ArrowUpRight";
import { exhibits, type ExhibitId } from "./exhibits";
import styles from "./workbench.module.css";

const Scene = lazy(() => import("./WorkbenchScene"));
const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeToMotion = (onChange: () => void) => {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
};
const motionPreference = () => window.matchMedia(motionQuery).matches;
const serverMotionPreference = () => true;

type Mode = "still" | "loading" | "active" | "failed";

class SceneBoundary extends Component<{ onFailure: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Workbench() {
  const [selected, setSelected] = useState<ExhibitId>("device");
  const [mode, setMode] = useState<Mode>("still");
  const action = useRef<HTMLButtonElement>(null);
  const exhibitControls = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, motionPreference, serverMotionPreference);
  const showScene = !reducedMotion && (mode === "loading" || mode === "active");
  const rendered = showScene && mode === "active";
  const exhibit = exhibits.find(({ id }) => id === selected) ?? exhibits[0];
  const ready = useCallback(() => setMode((current) => current === "loading" ? "active" : current), []);
  const restoreFocus = useCallback(() => {
    if (action.current === document.activeElement) {
      exhibitControls.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus({ preventScroll: true });
    }
  }, []);
  const fail = useCallback(() => {
    restoreFocus();
    setMode((current) => current === "still" ? current : "failed");
  }, [restoreFocus]);

  useEffect(() => subscribeToMotion(() => {
    if (motionPreference()) {
      restoreFocus();
      setMode("still");
    }
  }), [restoreFocus]);

  useEffect(() => {
    if (mode !== "loading") return;
    const timeout = window.setTimeout(fail, 10_000);
    return () => window.clearTimeout(timeout);
  }, [mode, fail]);

  const message = reducedMotion ? "Still view · reduced motion" : mode === "failed" ? "3D is unavailable. You can still explore below." : mode === "loading" ? "Loading the workbench…" : rendered ? "Drag to rotate · Tap a part" : "Select a part below";

  return (
    <section className={styles.bench} aria-labelledby="workbench-title">
      <div className={styles.stage} data-workbench-stage>
        <Image src="/workbench/poster.webp" alt="An electronics workbench with an ESP32, a radio gateway and an energy dashboard" fill unoptimized loading="eager" fetchPriority="high" className={styles.poster} />
        {showScene && (
          <div className={styles.scene} data-rendered={rendered} aria-hidden="true">
            <SceneBoundary onFailure={fail}>
              <Suspense fallback={null}>
                <Scene selected={selected} select={setSelected} onReady={ready} onFailure={fail} />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
        <div className={styles.masthead}>
          <p className={styles.kicker}><span /> FIELD NOTES / 01</p>
          <h2 id="workbench-title">Firefly Workbench<span>.</span></h2>
          <p>Power Monitoring · From sensor to screen</p>
        </div>
        <div className={styles.actions}>
          <p role="status">{message}</p>
          {(!reducedMotion && mode !== "failed") && (
            <button ref={action} type="button" onClick={() => setMode(showScene ? "still" : "loading")}>
              {rendered ? "Return to still" : showScene ? "Cancel loading" : "Explore in 3D"}
            </button>
          )}
        </div>
      </div>
      <div ref={exhibitControls} className={styles.exhibits} role="group" aria-label="Workbench exhibits">
        {exhibits.map((item) => (
          <button type="button" key={item.id} aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
            <span aria-hidden="true">{item.number}</span>{item.title}
          </button>
        ))}
      </div>
      <div className={styles.details} role="region" aria-labelledby="workbench-exhibit-title">
        <div aria-live="polite" aria-atomic="true">
          <p className={styles.signal}>{exhibit.signal}</p>
          <h3 id="workbench-exhibit-title">{exhibit.title}</h3>
          <p>{exhibit.description}</p>
        </div>
        <a href={exhibit.href}>
          View project repository <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>
    </section>
  );
}
