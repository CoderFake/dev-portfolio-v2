import React, { useMemo } from "react";
import { Sparkles } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import RichText from "../common/components/RichText";
import SplitHeading from "../common/components/SplitHeading";
import ScrambleEyebrow from "../common/components/ScrambleEyebrow";
import FireworkBadge from "../common/components/FireworkBadge";

export default function AboutSection({ active }) {
  const { content } = useLanguage();
  const about = content?.scenes?.about || {};
  const metrics = about.metrics || [];
  const aiStack = about.aiStack || [];

  const headingSegments = useMemo(
    () => [
      { text: about.titleOutline, outline: true },
      { text: about.titleSolid, outline: false },
    ],
    [about.titleOutline, about.titleSolid]
  );

  return (
    <section
      data-scene-index="2"
      className="usta-section stage-scene about-section"
    >
      <div className="usta-container">
        <div className="two-col-grid">
          <div className="right-col">
            <ScrambleEyebrow text={about.eyebrow} active={active} />

            <SplitHeading
              variant="split-slice"
              active={active}
              segments={headingSegments}
              cursorSize={140}
            />

            {about.subtitle && (
              <p className="usta-subtitle">
                <RichText text={about.subtitle} animate />
              </p>
            )}

            {metrics.length > 0 && (
              <div
                className="metrics-grid fx-card-stage card-deck-3d"
                data-card-fx="oblique-slam"
              >
                {metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="metric-cell fx-card card-3d-slam"
                    data-cursor="70"
                  >
                    <span className="card-slam-flash" aria-hidden="true" />
                    <strong>{m.value}</strong>
                    <span>{m.prefix}</span>
                  </div>
                ))}
              </div>
            )}

            {aiStack.length > 0 && (
              <div className="ai-stack-pills">
                {aiStack.map((tool) => (
                  <FireworkBadge
                    key={tool}
                    className="stack-pill"
                    data-cursor="60"
                  >
                    <Sparkles size={12} />
                    {tool}
                  </FireworkBadge>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
