import React, { useCallback, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import ManifestoWebglStage from "./ManifestoWebglStage";

/**
 * Scene 01: Rust Wasm + WebGL 3D Lens Zoom-Out Manifesto Stage
 * - 100% WebGL Instanced Typography + 1,400 Relativistic Vortex Sparks (zero CSS3D clipping)
 * - 60fps Rust Wasm 2nd-Order Hooke's Law Spring-Damper + Cursor Prime-Lens Field + Radial Shockwave
 */
export default function ManifestoSection() {
  const { content } = useLanguage();
  const mf = content?.scenes?.manifesto || {};
  const badges = Array.isArray(mf.vfBadges) ? mf.vfBadges : [];
  const secRef = useRef(null);

  const handleShockwave = useCallback((ev) => {
    ev.stopPropagation();
    const sec = secRef.current;
    if (sec?.__mfAnim) {
      sec.__mfAnim.shockReq = true;
    }
  }, []);

  const handleReplay = useCallback((ev) => {
    ev.stopPropagation();
    const sec = secRef.current;
    if (sec?.__mfAnim) {
      sec.__mfAnim.seqTime = 0;
      sec.__mfAnim.exitP = 0;
      sec.__mfAnim.running = true;
      sec.__mfAnim.resetReq = true;
    }
    window.dispatchEvent(
      new CustomEvent("kiro:replay-scene", { detail: { sceneIndex: 1 } })
    );
  }, []);

  return (
    <section
      ref={secRef}
      data-scene-index="1"
      className="usta-section stage-scene manifesto-section"
      aria-label={mf.ariaLabel || mf.statement}
    >
      <ManifestoWebglStage sectionRef={secRef} mf={mf} />

      <div className="usta-container mf-container">
        <div className="manifesto-stage-frame" data-cursor="WASM">
          <p className="mf-sr-only">{mf.statement}</p>

          <i className="mf-vf-corner is-tl" aria-hidden="true" />
          <i className="mf-vf-corner is-tr" aria-hidden="true" />
          <i className="mf-vf-corner is-bl" aria-hidden="true" />
          <i className="mf-vf-corner is-br" aria-hidden="true" />

          <div className="mf-vf-top" aria-hidden="true">
            <span className="mf-vf-rec">
              <i className="mf-rec-dot" />
              {mf.vfLeft}
            </span>

            <div className="mf-vf-ruler">
              {badges.map((b, idx) => (
                <React.Fragment key={idx}>
                  <span className="mf-vf-badge" data-badge={idx}>
                    {b}
                  </span>
                  {idx < badges.length - 1 && <i className="mf-vf-tick" />}
                </React.Fragment>
              ))}
            </div>

            <span className="mf-vf-scope">{mf.vfRight}</span>
          </div>

          <div className="mf-vf-bottom">
            <span className="mf-interactive-hint">{mf.interactiveHint}</span>

            <div className="mf-action-cluster">
              {mf.shockBtn && (
                <button
                  type="button"
                  className="mf-shock-pill"
                  onClick={handleShockwave}
                >
                  {mf.shockBtn}
                </button>
              )}
              {mf.replayBtn && (
                <button
                  type="button"
                  className="mf-replay-pill"
                  onClick={handleReplay}
                >
                  {mf.replayBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
