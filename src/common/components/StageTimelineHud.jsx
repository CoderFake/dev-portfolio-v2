import React, { useEffect, useRef } from "react";
import { RotateCw } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { scrollTelemetry } from "../motion/scrollVelocityStore";

/**
 * KIRO v3 Broadcast Cinema Frame & Timeline HUD:
 * - 4 Corner Viewfinder L-Brackets around the 100dvh frame
 * - Subtle sweeping telemetry scanline
 * - Active Text Transition Mode pill (click to replay current scene's text FX!)
 * - Live 60fps Timecode (00:00:SS:FF), 120 BPM 4/4 beat pulse boxes, LOCK / ACQ
 */
export default function StageTimelineHud({
  sceneIds = [],
  activeScene = 0,
  progress = 0,
  loaded = false,
  onSelectScene,
}) {
  const { content } = useLanguage();
  const hud = content?.ui?.hud || {};
  const fxModes = hud.fxModes || [];
  const activeFxLabel = fxModes[activeScene] || "";
  const total = sceneIds.length;

  const tcRef = useRef(null);
  const lockRef = useRef(null);
  const beatWrapRef = useRef(null);
  const scanRef = useRef(null);

  useEffect(() => {
    if (!loaded) return;
    let rafId = 0;
    const t0 = performance.now();

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      const elapsed = (now - t0) / 1000;

      if (tcRef.current) {
        const secs = String(Math.floor(elapsed) % 60).padStart(2, "0");
        const mins = String(Math.floor(elapsed / 60) % 60).padStart(2, "0");
        const frames = String(Math.floor((elapsed * 60) % 60)).padStart(2, "0");
        tcRef.current.textContent = `00:${mins}:${secs}:${frames}`;
      }

      if (beatWrapRef.current) {
        const beatIdx = Math.floor(elapsed * 2) % 4;
        const children = beatWrapRef.current.children;
        for (let i = 0; i < children.length; i++) {
          if (i === beatIdx) children[i].classList.add("on");
          else children[i].classList.remove("on");
        }
      }

      if (lockRef.current) {
        const seeking = (scrollTelemetry.transitionWave || 0) > 0.22;
        const txt = seeking ? hud.lockSeek || "" : hud.lockActive || "";
        if (lockRef.current.textContent !== txt) {
          lockRef.current.textContent = txt;
        }
        lockRef.current.classList.toggle("is-seeking", seeking);
      }

      if (scanRef.current) {
        const scanY = ((elapsed * 0.12) % 1) * 100;
        scanRef.current.style.transform = `translate3d(0, ${scanY}vh, 0)`;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [loaded, hud.lockActive, hud.lockSeek]);

  if (!total) return null;

  const handleReplayFx = () => {
    window.dispatchEvent(
      new CustomEvent("kiro:replay-scene", { detail: { sceneIndex: activeScene } })
    );
  };

  return (
    <>
      {/* 4-Corner Viewfinder Frame + Scanline */}
      <div
        className={`kiro-viewfinder ${loaded ? "is-visible" : ""}`}
        aria-hidden="true"
      >
        <span className="vf-corner vf-tl" />
        <span className="vf-corner vf-tr" />
        <span className="vf-corner vf-bl" />
        <span className="vf-corner vf-br" />
        <div ref={scanRef} className="vf-scanline" />
      </div>

      {/* Bottom Broadcast Showreel Bar */}
      <aside
        className={`stage-reel-hud hide-sm ${loaded ? "is-visible" : ""}`}
        aria-hidden={!loaded}
      >
        <div className="reel-hud-inner usta-container">
          <div className="reel-counter-group">
            <span className="reel-index">
              {String(activeScene + 1).padStart(2, "0")}
            </span>
            <span className="reel-sep">/</span>
            <span className="reel-total">{String(total).padStart(2, "0")}</span>

            <div className="reel-step-dots">
              {sceneIds.map((id, idx) => (
                <button
                  key={id}
                  type="button"
                  className={`reel-step-dot ${
                    activeScene === idx ? "active" : ""
                  }`}
                  data-cursor="60"
                  aria-label={`${idx + 1}`}
                  onClick={() => onSelectScene(`#${id}`)}
                />
              ))}
            </div>

            {activeFxLabel && (
              <button
                type="button"
                className="reel-fx-pill"
                data-cursor="75"
                aria-label={hud.replayAria}
                onClick={handleReplayFx}
              >
                <span>{activeFxLabel}</span>
                <RotateCw size={11} />
              </button>
            )}

            {hud.tempoLabel && (
              <span className="reel-tempo">{hud.tempoLabel}</span>
            )}
            <span ref={beatWrapRef} className="reel-beat-boxes" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>

          <div className="reel-right-telemetry">
            <span ref={lockRef} className="reel-lock-badge">
              {hud.lockActive}
            </span>
            <span ref={tcRef} className="reel-timecode">
              00:00:00:00
            </span>
            <div className="reel-progress-track" aria-hidden="true">
              <div
                className="reel-progress-fill"
                style={{
                  transform: `scaleX(${Math.min(1, Math.max(0, progress))})`,
                }}
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
