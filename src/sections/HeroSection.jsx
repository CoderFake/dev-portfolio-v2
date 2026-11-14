import React, { useMemo } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import RichText from "../common/components/RichText";
import SplitHeading from "../common/components/SplitHeading";
import ScrambleEyebrow from "../common/components/ScrambleEyebrow";
import RollingText from "../common/components/RollingText";
import StarshipAvatarPod from "./StarshipAvatarPod";

export default function HeroSection({ active, onNavigate }) {
  const { content } = useLanguage();
  const meta = content?.meta || {};
  const opening = content?.scenes?.opening || {};
  const projectCount = content?.scenes?.works?.items?.length || 0;

  const primaryLabel = (opening.ctaPrimary || "").replace(
    "{count}",
    String(projectCount)
  );
  const primaryTarget = opening.ctaPrimaryTarget || "#solutions";

  const headingSegments = useMemo(() => {
    const solidCombined = [opening.titleSolid, opening.titleLine2]
      .filter(Boolean)
      .join(" ");
    return [
      { text: opening.titleOutline, outline: true },
      { text: solidCombined, outline: false },
    ];
  }, [opening.titleOutline, opening.titleSolid, opening.titleLine2]);

  return (
    <section
      data-scene-index="0"
      className="usta-section stage-scene hero-section"
    >
      <div className="usta-container hero-stage-container">
        <div className="hero-layout-shell">
          {opening.avatarCard && (
            <div className="hero-starship-zone">
              <StarshipAvatarPod avatarCard={opening.avatarCard} />
            </div>
          )}

          <div className="hero-content hero-copy-zone">
            <ScrambleEyebrow text={opening.eyebrow} active={active} />

            <SplitHeading
              as="h1"
              variant="shutter-block"
              active={active}
              segments={headingSegments}
              cursorSize={160}
            />

            {opening.subtitle && (
              <p className="usta-subtitle hero-sub">
                <RichText text={opening.subtitle} animate />
              </p>
            )}

            <div className="hero-cta-row">
              {primaryLabel && (
                <button
                  type="button"
                  className="usta-btn-primary roll-trigger stage-block"
                  data-cursor="100"
                  onClick={() => onNavigate(primaryTarget)}
                >
                  <RollingText text={primaryLabel} />
                  <ArrowUpRight size={17} className="btn-icon-shift" />
                </button>
              )}

              {meta.cvUrl && opening.ctaSecondary && (
                <a
                  href={meta.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="usta-btn-ghost roll-trigger stage-block"
                  data-cursor="100"
                >
                  <Download size={15} />
                  <RollingText text={opening.ctaSecondary} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
