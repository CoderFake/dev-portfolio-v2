import React from "react";
import { useLanguage } from "../context/LanguageContext";
import KineticStrip from "../common/components/KineticStrip";
import ScrambleEyebrow from "../common/components/ScrambleEyebrow";
import FireworkBadge from "../common/components/FireworkBadge";

/**
 * Scene 4: KIRO 3-Layer Wireframe Echo Stack Slam + 3D Card Deck + Firework Badges
 */
export default function ExpertiseSection({ active }) {
  const { content } = useLanguage();
  const arch = content?.scenes?.architecture || {};
  const pillars = arch.pillars || [];

  return (
    <section
      data-scene-index="4"
      className="usta-section stage-scene expertise-section"
    >
      <div className="usta-container expertise-eyebrow-row">
        <ScrambleEyebrow text={arch.eyebrow} active={active} />
      </div>

      {arch.marqueeLabel && (
        <div className="tx-echo-stage">
          <div className="tx-echo-ghost echo-top" aria-hidden="true">
            <span>{arch.marqueeLabel}</span>
            <span>{arch.marqueeLabel}</span>
          </div>
          <div className="tx-echo-ghost echo-bot" aria-hidden="true">
            <span>{arch.marqueeLabel}</span>
            <span>{arch.marqueeLabel}</span>
          </div>
          <div className="tx-echo-main">
            <KineticStrip duration={24} className="expertise-marquee">
              <span className="strip-item" data-cursor="140">
                <span className="text-filled">{arch.marqueeLabel}</span>
                <span className="strip-dot" />
                <span
                  className="text-outline km-outline-hover"
                  data-word={arch.marqueeLabel}
                >
                  {arch.marqueeLabel}
                </span>
                <span className="strip-dot" />
              </span>
            </KineticStrip>
          </div>
        </div>
      )}

      {pillars.length > 0 && (
        <div className="usta-container">
          <div
            className="expertise-columns fx-card-stage"
            data-card-fx="monolith-shutter"
          >
            {pillars.map((pillar, idx) => {
              const tools = Array.isArray(pillar.stack)
                ? pillar.stack
                : (pillar.stack || "")
                    .split("·")
                    .map((s) => s.trim())
                    .filter(Boolean);

              return (
                <div
                  key={pillar.code || idx}
                  className="expertise-col fx-card card-monolith"
                  data-polarity={idx % 2 === 0 ? "up" : "down"}
                  data-cursor="75"
                >
                  {pillar.code && (
                    <div>
                      <FireworkBadge className="col-code">
                        {pillar.code}
                      </FireworkBadge>
                    </div>
                  )}
                  <h3 className="col-heading">
                    <span className="tx-col-wipe">
                      <span className="tx-col-text">{pillar.title}</span>
                      <span className="tx-col-curtain" aria-hidden="true" />
                    </span>
                  </h3>
                  {pillar.desc && <p className="col-desc">{pillar.desc}</p>}
                  {tools.length > 0 && (
                    <ul className="col-tool-list">
                      {tools.map((t) => (
                        <FireworkBadge as="li" key={t}>
                          {t}
                        </FireworkBadge>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
