import React, { useMemo } from "react";
import { useLanguage } from "../context/LanguageContext";
import RichText from "../common/components/RichText";
import SplitHeading from "../common/components/SplitHeading";
import ScrambleEyebrow from "../common/components/ScrambleEyebrow";
import SurfboardMorphShell from "./SurfboardMorphShell";
import ChronoStackDeck from "./ChronoStackDeck";
import HoloTrophyVault from "./HoloTrophyVault";

export default function JourneySection({ active }) {
  const { content } = useLanguage();
  const exp = content?.scenes?.experience || {};
  const cred = content?.scenes?.credentials || {};

  const careerItems = exp.items || [];
  const education = cred.education || null;
  const awards = cred.awards || [];
  const deckUi = exp.deckUi || {};
  const vaultUi = cred.vaultUi || {};

  const headingSegments = useMemo(
    () => [
      { text: exp.titleSolid, outline: false },
      { text: exp.titleOutline, outline: true },
    ],
    [exp.titleSolid, exp.titleOutline]
  );

  return (
    <section
      data-scene-index="5"
      className="usta-section stage-scene journey-section"
    >
      <div
        className="usta-container journey-stage-top card-deck-3d fx-card-stage"
        data-card-fx="chrono-vault"
      >
        {/* Center Singularity Square-Frame Convergence Nexus ("Trong Tam Hoi Tu") */}
        <div className="journey-core-nexus" aria-hidden="true">
          <span className="nexus-sq-outer" />
          <span className="nexus-sq-inner" />
          <span className="nexus-flare-line" />
        </div>

        <div className="journey-header-grid">
          <SurfboardMorphShell
            dir="left"
            tone="gold"
            variant="slim"
            className="fx-card surf-stage-card journey-heading-shell"
            bodyClassName="journey-heading-col"
          >
            <ScrambleEyebrow text={exp.eyebrow} active={active} />
            <SplitHeading
              variant="shape-morph"
              active={active}
              segments={headingSegments}
              cursorSize={130}
            />
          </SurfboardMorphShell>

          {exp.subtitle && (
            <SurfboardMorphShell
              dir="right"
              tone="cyan"
              variant="slim"
              className="fx-card surf-stage-card journey-sub-shell"
              bodyClassName="journey-sub-box"
            >
              <p className="usta-subtitle journey-sub">
                <RichText text={exp.subtitle} animate />
              </p>
            </SurfboardMorphShell>
          )}
        </div>

        <div className="journey-vault-grid">
          <ChronoStackDeck
            careerItems={careerItems}
            education={education}
            deckUi={deckUi}
          />
          <HoloTrophyVault awards={awards} vaultUi={vaultUi} />
        </div>
      </div>
    </section>
  );
}
