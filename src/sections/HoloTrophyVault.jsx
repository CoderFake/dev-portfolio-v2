import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Award, ShieldCheck, Sparkles } from "lucide-react";
import FireworkBadge from "../common/components/FireworkBadge";
import SurfboardMorphShell from "./SurfboardMorphShell";
import { animateSurfboardToCard, pulseCoreNexus } from "./surfboardMorphPaths";

export default function HoloTrophyVault({ awards = [], vaultUi = {} }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [morphTick, setMorphTick] = useState(0);

  const shellRef = useRef(null);
  const swapTlRef = useRef(null);

  const total = awards.length;
  const safeIdx = total > 0 ? activeIdx % total : 0;
  const activeAward = awards[safeIdx] || awards[0];

  const selectAward = useCallback(
    (idx) => {
      if (idx === safeIdx) return;
      setActiveIdx(idx);
      setMorphTick((t) => t + 1);
    },
    [safeIdx]
  );

  // Converge at Center Core -> Shoot Square-Framed Hoverboard OUTWARD to Right -> Morph into Plaque
  useLayoutEffect(() => {
    if (morphTick === 0 || !shellRef.current) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    swapTlRef.current?.kill();
    const tl = gsap.timeline();
    const stageEl = shellRef.current.closest(".fx-card-stage");
    pulseCoreNexus(stageEl, tl, 0, true);
    animateSurfboardToCard(tl, shellRef.current, {
      outDir: "right",
      startTime: 0,
      compact: true,
    });
    swapTlRef.current = tl;
    return () => tl.kill();
  }, [morphTick]);

  if (!total || !activeAward) return null;

  const titleWords = String(activeAward.title || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return (
    <div className="holo-vault-zone">
      <SurfboardMorphShell
        dir="right"
        tone="gold"
        variant="slim"
        className="fx-card surf-stage-card holo-topbar-shell"
        bodyClassName="holo-vault-topbar cyber-sq-frame"
      >
        <div className="holo-vault-kicker">
          <Award size={13} aria-hidden="true" />
          <span>{vaultUi.vaultTag}</span>
        </div>

        {activeAward.serial && (
          <div className="holo-serial-readout">
            <span className="holo-live-dot" aria-hidden="true" />
            <span>
              {vaultUi.serialPrefix}: {activeAward.serial}
            </span>
          </div>
        )}
      </SurfboardMorphShell>

      <SurfboardMorphShell
        ref={shellRef}
        dir="right"
        tone="gold"
        className="fx-card surf-stage-card holo-surf-shell"
        bodyClassName="holo-spotlight-plaque cyber-sq-frame"
        data-cursor="90"
      >
        <span
          key={activeAward.serial || safeIdx}
          className="holo-foil-sheen"
          aria-hidden="true"
        />
        <span className="holo-plaque-watermark" aria-hidden="true">
          {String(safeIdx + 1).padStart(2, "0")}
        </span>

        <div className="holo-plaque-head">
          {activeAward.badge && (
            <FireworkBadge className="holo-rank-badge">
              <Sparkles size={11} aria-hidden="true" />
              <span>{activeAward.badge}</span>
            </FireworkBadge>
          )}
          <span className="holo-plaque-year">{activeAward.year}</span>
        </div>

        <h3 className="holo-plaque-title">
          {titleWords.map((w, wIdx) => (
            <React.Fragment key={`${w}-${wIdx}`}>
              <span className="surf-kin-mask">
                <span className="surf-kin-word">{w}</span>
              </span>{" "}
            </React.Fragment>
          ))}
        </h3>

        <div className="holo-plaque-footer">
          <span
            className="holo-plaque-issuer surf-kin-decode"
            data-text={activeAward.issuer || ""}
          >
            {activeAward.issuer}
          </span>
          <span className="holo-verified-pill surf-kin-wipe">
            <ShieldCheck size={12} aria-hidden="true" />
            <span>{vaultUi.verifiedStamp}</span>
          </span>
        </div>
      </SurfboardMorphShell>

      <SurfboardMorphShell
        dir="right"
        tone="cyan"
        className="fx-card surf-stage-card holo-slots-shell"
        bodyClassName="holo-vault-slots cyber-sq-frame"
      >
        <div
          className="holo-vault-slots-grid"
          role="tablist"
          aria-label={vaultUi.inspectHint}
        >
          {awards.map((aw, idx) => {
            const isSelected = idx === safeIdx;
            const slotCode = String(idx + 1).padStart(2, "0");
            const shortYear = String(aw.year || "").split(/[–/-]/)[0].trim();

            return (
              <button
                key={aw.serial || idx}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`holo-slot-btn ${isSelected ? "is-active" : ""}`}
                onClick={() => selectAward(idx)}
                data-cursor="64"
              >
                <span className="holo-slot-index">{slotCode}</span>
                <span className="holo-slot-title">{aw.title}</span>
                <span className="holo-slot-year-full">{aw.year}</span>
                <span className="holo-slot-year-compact">{shortYear}</span>
              </button>
            );
          })}
        </div>
      </SurfboardMorphShell>
    </div>
  );
}
