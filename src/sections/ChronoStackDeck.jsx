import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, Briefcase, ChevronLeft, GraduationCap, Layers } from "lucide-react";
import FireworkBadge from "../common/components/FireworkBadge";
import SurfboardMorphShell from "./SurfboardMorphShell";
import { animateSurfboardToCard, pulseCoreNexus } from "./surfboardMorphPaths";

function extractYearStamp(periodText, fallbackIdx) {
  const match = String(periodText || "").match(/\d{4}/);
  return match ? match[0] : String(fallbackIdx + 1).padStart(2, "0");
}

function extractShortOrg(companyText, fallbackTag) {
  if (!companyText) return fallbackTag;
  const cleaned = String(companyText).trim().split(/\s+/)[0];
  return cleaned.length > 10 ? cleaned.slice(0, 10) : cleaned;
}

export default function ChronoStackDeck({
  careerItems = [],
  education = null,
  deckUi = {},
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [morphTick, setMorphTick] = useState(0);

  const shellRef = useRef(null);
  const swapTlRef = useRef(null);
  const touchStartRef = useRef({ x: 0, y: 0 });

  const chapters = useMemo(() => {
    const workChapters = careerItems.map((job, idx) => {
      const yearStamp = extractYearStamp(job.period, idx);
      const shortOrg = extractShortOrg(job.company, yearStamp);
      const chips = job.project
        ? String(job.project)
            .split("·")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      return {
        id: `work-${idx}`,
        indexLabel: String(idx + 1).padStart(2, "0"),
        yearStamp,
        railTag: `${yearStamp} · ${shortOrg}`,
        mobileTag: yearStamp,
        period: job.period,
        title: job.role,
        org: job.company ? `@ ${job.company}` : "",
        chips,
        summary: job.summary,
        isEducation: false,
      };
    });

    if (education) {
      const eduIdx = workChapters.length;
      const eduTag = deckUi.eduShortTag || "PTIT";
      const eduYear = extractYearStamp(education.period, eduIdx);
      const eduChips = [deckUi.academicRoleTag, deckUi.eduFocusTag].filter(Boolean);
      workChapters.push({
        id: "edu-ptit",
        indexLabel: String(eduIdx + 1).padStart(2, "0"),
        yearStamp: eduYear,
        railTag: `${eduTag} · ${eduYear}`,
        mobileTag: eduTag,
        period: education.period,
        title: education.school,
        org: education.degree || "",
        chips: eduChips,
        summary: education.detail,
        isEducation: true,
      });
    }

    return workChapters;
  }, [careerItems, education, deckUi.eduShortTag, deckUi.academicRoleTag, deckUi.eduFocusTag]);

  const total = chapters.length;
  const safeActive = total > 0 ? activeIdx % total : 0;
  const activeChapter = chapters[safeActive] || null;

  const selectChapter = useCallback(
    (nextIdx) => {
      if (total <= 1) return;
      const wrapped = ((nextIdx % total) + total) % total;
      if (wrapped === safeActive) return;
      setActiveIdx(wrapped);
      setMorphTick((t) => t + 1);
    },
    [safeActive, total]
  );

  const stepPrev = useCallback(() => {
    selectChapter(safeActive - 1);
  }, [safeActive, selectChapter]);

  const stepNext = useCallback(() => {
    selectChapter(safeActive + 1);
  }, [safeActive, selectChapter]);

  // Converge at Center Core -> Shoot Square-Framed Hoverboard OUTWARD to Left -> Morph into Card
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
      outDir: "left",
      startTime: 0,
      compact: true,
    });
    swapTlRef.current = tl;
    return () => tl.kill();
  }, [morphTick]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepPrev();
      }
    },
    [stepNext, stepPrev]
  );

  const handleTouchStart = useCallback((e) => {
    const t = e.touches?.[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      const t = e.changedTouches?.[0];
      if (!t) return;
      const dx = t.clientX - touchStartRef.current.x;
      const dy = t.clientY - touchStartRef.current.y;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        if (dx < 0) stepNext();
        else stepPrev();
      }
    },
    [stepNext, stepPrev]
  );

  if (!activeChapter) return null;

  const titleWords = String(activeChapter.title || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return (
    <div
      className="chrono-deck-zone"
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <SurfboardMorphShell
        dir="left"
        tone="gold"
        variant="slim"
        className="fx-card surf-stage-card chrono-dock-shell"
        bodyClassName="chrono-rail-dock cyber-sq-frame"
      >
        <div className="chrono-rail-header">
          <div className="chrono-rail-meta">
            <Layers size={13} aria-hidden="true" />
            <span>{deckUi.railLabel}</span>
          </div>

          <div className="chrono-step-controls">
            <span className="chrono-step-counter">
              {deckUi.stepLabel} {activeChapter.indexLabel} /{" "}
              {String(total).padStart(2, "0")}
            </span>
            <button
              type="button"
              className="chrono-nav-icon-btn"
              onClick={stepPrev}
              aria-label={deckUi.prevAria}
              data-cursor="54"
            >
              <ChevronLeft size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="chrono-nav-next-btn"
              onClick={stepNext}
              aria-label={deckUi.nextAria}
              data-cursor="68"
            >
              <span>{deckUi.nextLabel}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="chrono-rail-tabs" role="tablist">
          {chapters.map((ch, idx) => {
            const isCurrent = idx === safeActive;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                className={`chrono-rail-pill ${isCurrent ? "is-active" : ""}`}
                onClick={() => selectChapter(idx)}
                data-cursor="60"
              >
                <span className="chrono-pill-idx">{ch.indexLabel}</span>
                <span className="chrono-pill-desktop">{ch.railTag}</span>
                <span className="chrono-pill-mobile">{ch.mobileTag}</span>
              </button>
            );
          })}
        </div>
      </SurfboardMorphShell>

      <SurfboardMorphShell
        ref={shellRef}
        dir="left"
        tone={activeChapter.isEducation ? "cyan" : "gold"}
        className="fx-card surf-stage-card chrono-surf-shell"
        bodyClassName={`chrono-morphed-card cyber-sq-frame ${
          activeChapter.isEducation ? "is-edu" : ""
        }`}
        data-cursor="84"
      >
        <span className="chrono-watermark-year" aria-hidden="true">
          {activeChapter.yearStamp}
        </span>

        <div className="chrono-card-topline">
          {activeChapter.period && (
            <FireworkBadge className="chrono-period-badge">
              {activeChapter.isEducation ? (
                <GraduationCap size={12} aria-hidden="true" />
              ) : (
                <Briefcase size={12} aria-hidden="true" />
              )}
              <span>{activeChapter.period}</span>
            </FireworkBadge>
          )}
          <span className="chrono-card-slot-id">
            #{activeChapter.indexLabel}
          </span>
        </div>

        <div className="chrono-card-title-group">
          <h3 className="chrono-card-role">
            {titleWords.map((w, wIdx) => (
              <React.Fragment key={`${w}-${wIdx}`}>
                <span className="surf-kin-mask">
                  <span className="surf-kin-word">{w}</span>
                </span>{" "}
              </React.Fragment>
            ))}
          </h3>

          {activeChapter.org && (
            <p
              className="chrono-card-org surf-kin-decode"
              data-text={activeChapter.org}
            >
              {activeChapter.org}
            </p>
          )}
        </div>

        {activeChapter.chips.length > 0 && (
          <ul className="chrono-chip-list">
            {activeChapter.chips.map((chip) => (
              <li key={chip} className="chrono-chip surf-kin-chip">
                {chip}
              </li>
            ))}
          </ul>
        )}

        {activeChapter.summary && (
          <p className="chrono-card-summary surf-kin-wipe">
            {activeChapter.summary}
          </p>
        )}
      </SurfboardMorphShell>
    </div>
  );
}
