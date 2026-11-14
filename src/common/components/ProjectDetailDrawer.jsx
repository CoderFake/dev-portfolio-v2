import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Activity, ArrowUpRight, Cpu, Layers, RotateCw } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { scrollTelemetry } from "../motion/scrollVelocityStore";
import RollingText from "./RollingText";
import ScrambleEyebrow from "./ScrambleEyebrow";

function prepareBootState(root) {
  const dialog = root.querySelector(".project-dialog");
  const scanRunner = root.querySelector(".dossier-scan-runner");
  const brackets = root.querySelectorAll(".hud-bracket");
  const horizon = root.querySelector(".dossier-horizon-beam");
  const topbar = root.querySelector(".dossier-topbar");
  const tags = root.querySelectorAll(".dossier-tag-item");
  const words = root.querySelectorAll(".dossier-word");
  const curtains = root.querySelectorAll(".dossier-word-curtain");
  const roleRow = root.querySelector(".dossier-role-row");
  const desc = root.querySelector(".dossier-description");
  const impactCard = root.querySelector(".dossier-impact-card");
  const impactBar = root.querySelector(".impact-accent-bar");
  const secHeads = root.querySelectorAll(".dossier-section-head");
  const specsRail = root.querySelector(".dossier-specs-rail");
  const specRows = root.querySelectorAll(".dossier-spec-row");
  const chips = root.querySelectorAll(".dossier-tech-chip");
  const actionBar = root.querySelector(".dossier-action-bar");

  if (dialog) gsap.set(dialog, { clipPath: "inset(0% 0% 100% 0%)" });
  if (scanRunner) gsap.set(scanRunner, { yPercent: 0, autoAlpha: 0 });
  if (brackets.length) gsap.set(brackets, { autoAlpha: 0, scale: 1.32 });
  if (horizon) gsap.set(horizon, { scaleX: 0, transformOrigin: "left center" });
  if (topbar) gsap.set(topbar, { autoAlpha: 0, y: -10 });
  if (tags.length) gsap.set(tags, { autoAlpha: 0, x: -10 });
  if (words.length) gsap.set(words, { autoAlpha: 0, xPercent: -24, skewX: 10 });
  if (curtains.length) {
    gsap.set(curtains, { scaleX: 0, transformOrigin: "left center" });
  }
  if (roleRow) gsap.set(roleRow, { autoAlpha: 0, x: -8 });
  if (desc) gsap.set(desc, { autoAlpha: 0, y: 10 });
  if (impactCard) {
    gsap.set(impactCard, {
      autoAlpha: 0,
      x: -14,
      clipPath: "inset(0% 100% 0% 0%)",
    });
  }
  if (impactBar) gsap.set(impactBar, { scaleY: 0, transformOrigin: "top center" });
  if (secHeads.length) gsap.set(secHeads, { autoAlpha: 0, x: -8 });
  if (specsRail) gsap.set(specsRail, { scaleY: 0, transformOrigin: "top center" });
  if (specRows.length) gsap.set(specRows, { autoAlpha: 0, x: -12, y: 6 });
  if (chips.length) gsap.set(chips, { autoAlpha: 0, y: 8, scale: 0.92 });
  if (actionBar) gsap.set(actionBar, { autoAlpha: 0, y: 10 });
}

function buildBootTimeline(root) {
  const dialog = root.querySelector(".project-dialog");
  const scanRunner = root.querySelector(".dossier-scan-runner");
  const brackets = root.querySelectorAll(".hud-bracket");
  const horizon = root.querySelector(".dossier-horizon-beam");
  const topbar = root.querySelector(".dossier-topbar");
  const tags = root.querySelectorAll(".dossier-tag-item");
  const words = root.querySelectorAll(".dossier-word");
  const curtains = root.querySelectorAll(".dossier-word-curtain");
  const roleRow = root.querySelector(".dossier-role-row");
  const desc = root.querySelector(".dossier-description");
  const impactCard = root.querySelector(".dossier-impact-card");
  const impactBar = root.querySelector(".impact-accent-bar");
  const secHeads = root.querySelectorAll(".dossier-section-head");
  const specsRail = root.querySelector(".dossier-specs-rail");
  const specRows = root.querySelectorAll(".dossier-spec-row");
  const chips = root.querySelectorAll(".dossier-tech-chip");
  const actionBar = root.querySelector(".dossier-action-bar");

  const tl = gsap.timeline({ defaults: { overwrite: "auto" } });

  // 1. Laser Scanline Unfold & Viewfinder Corner Lock
  if (dialog) {
    tl.to(
      dialog,
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.52,
        ease: "expo.out",
        onComplete: () => gsap.set(dialog, { clearProps: "clipPath" }),
      },
      0
    );
  }

  if (scanRunner) {
    tl.fromTo(
      scanRunner,
      { yPercent: 0, autoAlpha: 1 },
      { yPercent: 102, duration: 0.54, ease: "expo.out" },
      0
    ).to(scanRunner, { autoAlpha: 0, duration: 0.18, ease: "power2.out" }, 0.38);
  }

  if (brackets.length) {
    tl.to(
      brackets,
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.38,
        stagger: 0.03,
        ease: "back.out(2.2)",
      },
      0.02
    );
  }

  if (horizon) {
    tl.to(horizon, { scaleX: 1, duration: 0.54, ease: "expo.out" }, 0.04);
  }

  // 2. Telemetry Topbar & Taxonomy Tags
  if (topbar) {
    tl.to(topbar, { autoAlpha: 1, y: 0, duration: 0.34, ease: "power3.out" }, 0.07);
  }

  if (tags.length) {
    tl.to(
      tags,
      { autoAlpha: 1, x: 0, duration: 0.32, stagger: 0.045, ease: "power3.out" },
      0.11
    );
  }

  // 3. Shutter-Wipe Kinetic Title & Role Cipher Row
  words.forEach((wordEl, idx) => {
    const curtainEl = curtains[idx];
    const t0 = 0.13 + idx * 0.042;
    if (curtainEl) {
      tl.to(
        curtainEl,
        { scaleX: 1, duration: 0.14, ease: "power3.in" },
        t0
      )
        .set(curtainEl, { transformOrigin: "right center" }, t0 + 0.14)
        .to(
          curtainEl,
          { scaleX: 0, duration: 0.24, ease: "expo.out" },
          t0 + 0.145
        );
    }
    tl.to(
      wordEl,
      {
        autoAlpha: 1,
        xPercent: 0,
        skewX: 0,
        duration: 0.36,
        ease: "expo.out",
      },
      t0 + 0.11
    );
  });

  if (roleRow) {
    tl.to(roleRow, { autoAlpha: 1, x: 0, duration: 0.32, ease: "power2.out" }, 0.2);
  }

  // 4. Summary & Impact Telemetry Module
  if (desc) {
    tl.to(desc, { autoAlpha: 1, y: 0, duration: 0.38, ease: "power3.out" }, 0.24);
  }

  if (impactCard) {
    tl.to(
      impactCard,
      {
        autoAlpha: 1,
        x: 0,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.44,
        ease: "expo.out",
        onComplete: () => gsap.set(impactCard, { clearProps: "clipPath" }),
      },
      0.28
    );
  }

  if (impactBar) {
    tl.to(impactBar, { scaleY: 1, duration: 0.36, ease: "expo.out" }, 0.34);
  }

  // 5. Architecture Specs & Core Stack Stagger Cascade
  if (secHeads.length) {
    tl.to(
      secHeads,
      { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.08, ease: "power2.out" },
      0.32
    );
  }

  if (specsRail) {
    tl.to(specsRail, { scaleY: 1, duration: 0.44, ease: "power3.out" }, 0.35);
  }

  if (specRows.length) {
    tl.to(
      specRows,
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: 0.36,
        stagger: 0.055,
        ease: "power3.out",
      },
      0.36
    );
  }

  if (chips.length) {
    tl.to(
      chips,
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.28,
        stagger: 0.024,
        ease: "back.out(1.6)",
      },
      0.44
    );
  }

  if (actionBar) {
    tl.to(
      actionBar,
      { autoAlpha: 1, y: 0, duration: 0.36, ease: "expo.out" },
      0.48
    );
  }

  return tl;
}

export default function ProjectDetailDrawer({ project, closing = false, onClose }) {
  const { content } = useLanguage();
  const ui = content?.ui || {};
  const meta = content?.meta || {};
  const hud = ui.hud || {};
  const titleId = useId();

  const backdropRef = useRef(null);
  const shellRef = useRef(null);
  const beaconRef = useRef(null);
  const closeBtnRef = useRef(null);
  const bootTlRef = useRef(null);
  const bootedProjectIdRef = useRef(null);
  const triggerBootRef = useRef(null);

  const [roleDecodeActive, setRoleDecodeActive] = useState(false);

  // Resolve live localized project & serial index from works.items
  const { activeProject, serialLabel } = useMemo(() => {
    if (!project) return { activeProject: null, serialLabel: "" };
    const allItems = content?.scenes?.works?.items || [];
    const idx = project.id ? allItems.findIndex((it) => it.id === project.id) : -1;
    const resolved = idx >= 0 ? allItems[idx] : project;
    const prefix = ui.dossierSysPrefix ? `${ui.dossierSysPrefix}.` : "";
    const serial =
      idx >= 0
        ? `${prefix}${String(idx + 1).padStart(2, "0")}/${String(
            allItems.length
          ).padStart(2, "0")}`
        : `${prefix}01`;
    return { activeProject: resolved, serialLabel: serial };
  }, [content, project, ui.dossierSysPrefix]);

  const projectKey = activeProject?.id || activeProject?.title || "";

  // Deduplicate tags, stack chips, and trailing arrow glyph
  const { domainTag, secondaryBadge, techList, cleanCtaLabel, titleWords, roleLine } =
    useMemo(() => {
      if (!activeProject) {
        return {
          domainTag: "",
          secondaryBadge: "",
          techList: [],
          cleanCtaLabel: "",
          titleWords: [],
          roleLine: "",
        };
      }
      const primary = (activeProject.en || activeProject.badge || "").trim();
      const rawBadge = (activeProject.badge || "").trim();
      const extraBadge =
        rawBadge && rawBadge.toLowerCase() !== primary.toLowerCase() ? rawBadge : "";

      const stackArr =
        activeProject.stack?.length > 0
          ? activeProject.stack
          : activeProject.category
          ? String(activeProject.category)
              .split("·")
              .map((s) => s.trim())
              .filter(Boolean)
          : [];

      const rawCta = activeProject.ctaLabel || ui.viewProjectLabel || "";
      const strippedCta = String(rawCta).replace(/\s*[↗→]\s*$/u, "").trim();

      const words = String(activeProject.title || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);

      const fullRole = activeProject.role
        ? `${ui.rolePrefix ? `${ui.rolePrefix} ` : ""}${activeProject.role}`
        : "";

      return {
        domainTag: primary,
        secondaryBadge: extraBadge,
        techList: stackArr,
        cleanCtaLabel: strippedCta,
        titleWords: words,
        roleLine: fullRole,
      };
    }, [activeProject, ui.rolePrefix, ui.viewProjectLabel]);

  // Escape key listener
  useEffect(() => {
    if (!activeProject || closing) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeProject, closing, onClose]);

  // Prepare HUD boot timeline per project selection
  useEffect(() => {
    const shell = shellRef.current;
    if (!activeProject || !shell) {
      bootedProjectIdRef.current = null;
      triggerBootRef.current = null;
      setRoleDecodeActive(false);
      return undefined;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // If user switched language while same dossier is already booted, keep open & re-pulse scan
    if (bootedProjectIdRef.current === projectKey) {
      if (!reduced) {
        setRoleDecodeActive(false);
        requestAnimationFrame(() => setRoleDecodeActive(true));
      }
      return undefined;
    }

    bootTlRef.current?.kill();
    setRoleDecodeActive(false);

    if (reduced) {
      bootedProjectIdRef.current = projectKey;
      setRoleDecodeActive(true);
      triggerBootRef.current = null;
      return undefined;
    }

    prepareBootState(shell);

    triggerBootRef.current = () => {
      if (bootedProjectIdRef.current === projectKey) return;
      bootedProjectIdRef.current = projectKey;
      setRoleDecodeActive(true);
      bootTlRef.current = buildBootTimeline(shell);
      closeBtnRef.current?.focus?.({ preventScroll: true });
    };

    // Trigger immediately if hemisphere is already rotated open
    const curYaw = scrollTelemetry.inspectYaw || 0;
    if (Math.max(0, -Math.cos(curYaw)) >= 0.16) {
      triggerBootRef.current();
    }

    return () => {
      bootTlRef.current?.kill();
      bootTlRef.current = null;
    };
  }, [activeProject, projectKey]);

  // Power-down HUD collapse when closing
  useEffect(() => {
    const shell = shellRef.current;
    if (!closing || !shell) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    bootTlRef.current?.kill();
    const dialog = shell.querySelector(".project-dialog");
    const scanRunner = shell.querySelector(".dossier-scan-runner");
    const brackets = shell.querySelectorAll(".hud-bracket");

    const exitTl = gsap.timeline();
    if (scanRunner) {
      exitTl.fromTo(
        scanRunner,
        { yPercent: 100, autoAlpha: 0.9 },
        { yPercent: 8, autoAlpha: 0, duration: 0.34, ease: "power2.in" },
        0
      );
    }
    if (dialog) {
      exitTl.to(
        dialog,
        {
          clipPath: "inset(0% 0% 82% 0%)",
          duration: 0.36,
          ease: "power2.in",
        },
        0.02
      );
    }
    if (brackets.length) {
      exitTl.to(
        brackets,
        { autoAlpha: 0, scale: 1.24, duration: 0.26, ease: "power2.in" },
        0
      );
    }

    return () => exitTl.kill();
  }, [closing]);

  // 180-degree Neutron Star orbit sync loop
  useEffect(() => {
    if (!activeProject) return undefined;
    let rafId = 0;

    const syncOrbitTransform = () => {
      rafId = requestAnimationFrame(syncOrbitTransform);
      const yaw = scrollTelemetry.inspectYaw || 0;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      const vis = Math.max(0, -cosY);

      if (vis >= 0.16 && triggerBootRef.current) {
        triggerBootRef.current();
      }

      if (backdropRef.current) {
        backdropRef.current.style.opacity = Math.min(1, vis * 1.25).toFixed(3);
      }

      if (shellRef.current) {
        const panVw = sinY * 46;
        const rotY = -sinY * 36;
        const zPx = -(1 - vis) * 190;
        const sc = 0.9 + vis * 0.1;
        shellRef.current.style.opacity = vis.toFixed(3);
        shellRef.current.style.transform = `translate3d(${panVw.toFixed(
          2
        )}vw, 0px, ${zPx.toFixed(1)}px) rotateY(${rotY.toFixed(
          2
        )}deg) scale(${sc.toFixed(4)})`;
      }

      if (beaconRef.current) {
        const bPan = sinY * 32;
        beaconRef.current.style.opacity = Math.max(0, (vis - 0.25) / 0.75).toFixed(3);
        beaconRef.current.style.transform = `translate3d(${bPan.toFixed(2)}vw, 0px, 0px)`;
      }
    };

    syncOrbitTransform();
    return () => cancelAnimationFrame(rafId);
  }, [activeProject]);

  if (!activeProject) return null;

  const headerTag =
    ui.neutronSectorTag ||
    [meta.wordmark, ui.selectedWorkTag].filter(Boolean).join(" // ");
  const backLabel = ui.orbitBackLabel || ui.backToStageLabel || ui.closeModalLabel;

  return (
    <div
      ref={backdropRef}
      className={`project-dialog-backdrop${closing ? " is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={closing ? undefined : onClose}
    >
      {ui.neutronSectorTag && (
        <div ref={beaconRef} className="neutron-stage-beacon" aria-hidden="true">
          <span className="pulsar-live-dot" />
          <span>{ui.neutronSectorTag}</span>
        </div>
      )}

      <div
        ref={shellRef}
        className="project-dialog-shell"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 4 KIRO Viewfinder L-Corner Brackets */}
        <span className="hud-bracket is-tl" aria-hidden="true" />
        <span className="hud-bracket is-tr" aria-hidden="true" />
        <span className="hud-bracket is-bl" aria-hidden="true" />
        <span className="hud-bracket is-br" aria-hidden="true" />

        {/* Laser Scanline Unfold Overlay */}
        <div className="dossier-scan-track" aria-hidden="true">
          <div className="dossier-scan-runner">
            <span className="dossier-scan-line" />
            <span className="dossier-scan-trail" />
          </div>
        </div>

        <div className="project-dialog" data-lenis-prevent>
          <span className="dossier-horizon-beam" aria-hidden="true" />

          {/* 1. Top Telemetry Command Bar */}
          <div className="dossier-topbar">
            <div className="dossier-sector-group">
              <span className="pulsar-live-dot" aria-hidden="true" />
              {serialLabel && (
                <span className="dossier-serial-pill">{serialLabel}</span>
              )}
              <span className="dossier-sector-label">{headerTag}</span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              data-cursor="72"
              className="dossier-close-btn roll-trigger"
              onClick={onClose}
              disabled={closing}
              aria-label={backLabel}
            >
              {ui.dossierEscHint && (
                <span className="dossier-keycap" aria-hidden="true">
                  {ui.dossierEscHint}
                </span>
              )}
              {backLabel && <RollingText text={backLabel} />}
              <RotateCw size={13} className="dossier-close-icon" aria-hidden="true" />
            </button>
          </div>

          <div className="dossier-body">
            {/* 2. Hero Identity Block */}
            <header className="dossier-hero">
              {(domainTag || secondaryBadge) && (
                <div className="dossier-kicker-row">
                  {domainTag && (
                    <span className="dossier-tag-item dossier-domain-tag">
                      <span className="domain-pip" aria-hidden="true" />
                      {domainTag}
                    </span>
                  )}
                  {secondaryBadge && (
                    <span className="dossier-tag-item dossier-award-tag">
                      {secondaryBadge}
                    </span>
                  )}
                </div>
              )}

              <h2 id={titleId} className="dossier-title">
                {titleWords.map((word, idx) => (
                  <React.Fragment key={`${word}-${idx}`}>
                    <span className="dossier-word-wrap">
                      <span className="dossier-word">{word}</span>
                      <span
                        className={`dossier-word-curtain ${
                          idx % 2 === 0 ? "is-cyan" : "is-gold"
                        }`}
                        aria-hidden="true"
                      />
                    </span>{" "}
                  </React.Fragment>
                ))}
              </h2>

              {roleLine && (
                <div className="dossier-role-row">
                  <ScrambleEyebrow
                    text={roleLine}
                    active={roleDecodeActive}
                    className="dossier-role-eyebrow"
                  />
                </div>
              )}

              {activeProject.description && (
                <p className="dossier-description">{activeProject.description}</p>
              )}
            </header>

            {/* 3. Impact Telemetry Readout */}
            {activeProject.metrics && (
              <div className="dossier-impact-card">
                <span className="impact-accent-bar" aria-hidden="true" />
                <div className="impact-inner">
                  {ui.dossierImpactLabel && (
                    <div className="impact-kicker">
                      <Activity size={12} aria-hidden="true" />
                      <span>{ui.dossierImpactLabel}</span>
                      <span className="impact-ticks" aria-hidden="true">
                        ///
                      </span>
                    </div>
                  )}
                  <strong className="impact-value">{activeProject.metrics}</strong>
                </div>
              </div>
            )}

            {/* 4. System Architecture Specifications */}
            {activeProject.highlights?.length > 0 && (
              <div className="dossier-specs-block">
                {ui.dossierSpecsLabel && (
                  <div className="dossier-section-head">
                    <Layers size={12} aria-hidden="true" />
                    <span>{ui.dossierSpecsLabel}</span>
                    <span className="section-head-rule" aria-hidden="true" />
                  </div>
                )}
                <div className="dossier-specs-list">
                  <span className="dossier-specs-rail" aria-hidden="true" />
                  {activeProject.highlights.map((item, idx) => (
                    <div key={idx} className="dossier-spec-row">
                      <span className="spec-index" aria-hidden="true">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <p className="spec-text">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Core Stack Matrix */}
            {techList.length > 0 && (
              <div className="dossier-stack-section">
                {ui.dossierStackLabel && (
                  <div className="dossier-section-head">
                    <Cpu size={12} aria-hidden="true" />
                    <span>{ui.dossierStackLabel}</span>
                    <span className="section-head-rule" aria-hidden="true" />
                  </div>
                )}
                <div className="dossier-stack-grid">
                  {techList.map((tech) => (
                    <span key={tech} className="dossier-tech-chip">
                      <span className="chip-slash" aria-hidden="true">
                        /
                      </span>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 6. Launch Action Bar */}
            {(activeProject.link || hud.lockActive) && (
              <footer className="dossier-action-bar">
                <div className="dossier-cta-slot">
                  {activeProject.link && (
                    <a
                      href={activeProject.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="84"
                      className="dossier-cta-btn roll-trigger"
                    >
                      <RollingText text={cleanCtaLabel} />
                      <ArrowUpRight
                        size={16}
                        className="dossier-cta-arrow"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                </div>

                <div className="dossier-telemetry-stamp" aria-hidden="true">
                  {activeProject.id && (
                    <span className="stamp-id">
                      {String(activeProject.id).toUpperCase()}
                    </span>
                  )}
                  {hud.lockActive && (
                    <span className="stamp-lock">{hud.lockActive}</span>
                  )}
                </div>
              </footer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
