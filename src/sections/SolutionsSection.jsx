import React, { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import RichText from "../common/components/RichText";
import SplitHeading from "../common/components/SplitHeading";
import ScrambleEyebrow from "../common/components/ScrambleEyebrow";
import RollingText from "../common/components/RollingText";
import CurvedProjectRibbon from "./CurvedProjectRibbon";

/**
 * Scene 03 (Selected Systems):
 * TRIONN "DESIGN IN MOTION" Staggered Editorial Centerpiece + 3D Helical-to-Arch Ribbon
 */
export default function SolutionsSection({ active, onSelectProject }) {
  const { content } = useLanguage();
  const ui = content?.ui || {};
  const works = content?.scenes?.works || {};

  const filters = works.filters || [];
  const allProjects = works.items || [];
  const allFilterId = works.allFilterId || filters[0]?.id || "all";

  const [selectedFilter, setSelectedFilter] = useState(allFilterId);
  const [stepSignal, setStepSignal] = useState(0);
  const [activeSerial, setActiveSerial] = useState(1);

  const sectionRef = useRef(null);

  const activeFilter = filters.some((f) => f.id === selectedFilter)
    ? selectedFilter
    : allFilterId;

  const topLineSegments = useMemo(
    () => [{ text: works.titleSolid, outline: false }],
    [works.titleSolid]
  );

  const botLineSegments = useMemo(
    () => [{ text: works.titleOutline, outline: true }],
    [works.titleOutline]
  );

  const filterCounts = useMemo(() => {
    const counts = { [allFilterId]: allProjects.length };
    for (const item of allProjects) {
      if (item.group) {
        counts[item.group] = (counts[item.group] || 0) + 1;
      }
    }
    return counts;
  }, [allProjects, allFilterId]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === allFilterId) return allProjects;
    return allProjects.filter((item) => item.group === activeFilter);
  }, [allProjects, activeFilter, allFilterId]);

  const totalCount = Math.max(1, filteredProjects.length);
  const safeSerial = Math.min(Math.max(1, activeSerial), totalCount);

  return (
    <section
      ref={sectionRef}
      data-scene-index="3"
      className="usta-section stage-scene solutions-section solutions-ribbon-section"
    >
      <div className="usta-container trionn-stage-shell">
        {/* Top Filter & Orbit Stepper Bar */}
        <div className="trionn-top-bar stage-block">
          {filters.length > 1 && (
            <div className="filter-pills">
              {filters.map((f) => {
                const count = filterCounts[f.id] ?? 0;
                return (
                  <button
                    key={f.id}
                    type="button"
                    data-cursor="75"
                    className={`filter-btn roll-trigger ${
                      activeFilter === f.id ? "active" : ""
                    }`}
                    onClick={() => {
                      setSelectedFilter(f.id);
                      setActiveSerial(1);
                    }}
                  >
                    <RollingText text={`${f.label} (${count})`} />
                  </button>
                );
              })}
            </div>
          )}

          <div className="trionn-orbit-controls">
            {works.orbitHint && (
              <span className="trionn-orbit-hint">{works.orbitHint}</span>
            )}
            <div className="solutions-pager">
              <button
                type="button"
                className="pager-arrow"
                data-cursor="70"
                onClick={() => setStepSignal((s) => s - 1)}
                aria-label={ui.prevPageAria}
              >
                <ChevronLeft size={16} />
              </button>
              <span className="pager-counter">
                {String(safeSerial).padStart(2, "0")} /{" "}
                {String(totalCount).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="pager-arrow"
                data-cursor="70"
                onClick={() => setStepSignal((s) => s + 1)}
                aria-label={ui.nextPageAria}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Centerpiece Staggered 2-Line Title ("DESIGN IN / MOTION" Layout) */}
        <div className="trionn-centerpiece">
          <div className="trionn-title-line trionn-line-left">
            <SplitHeading
              as="h2"
              variant="cipher-decode"
              active={active}
              segments={topLineSegments}
              cursorSize={140}
            />
          </div>

          <div className="trionn-micro-bridge">
            <ScrambleEyebrow text={works.eyebrow} active={active} />
          </div>

          <div className="trionn-title-line trionn-line-right">
            <SplitHeading
              as="div"
              variant="cipher-decode"
              active={active}
              segments={botLineSegments}
              cursorSize={140}
            />
          </div>

          {works.subtitle && (
            <p className="trionn-sub-compact">
              <RichText text={works.subtitle} animate />
            </p>
          )}
        </div>
      </div>

      {/* 3D Helical Cylinder (0-4s) -> Panoramic Curved Arch (4-10s+) */}
      <CurvedProjectRibbon
        sectionRef={sectionRef}
        items={filteredProjects}
        stepSignal={stepSignal}
        filterKey={activeFilter}
        onSelectProject={onSelectProject}
        onActiveSlotChange={setActiveSerial}
      />
    </section>
  );
}
