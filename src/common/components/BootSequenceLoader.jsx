import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { scrollTelemetry } from "../motion/scrollVelocityStore";

/**
 * KIRO Motion Studio-inspired Boot Sequence & 7-Bar Shutter Cut Loader.
 * Zero hardcoded copy: reads wordmark & HUD terminal strings from locale JSON.
 */
export default function BootSequenceLoader({
  ready,
  wordmark = "",
  hud = {},
  onRevealStart,
  onComplete,
}) {
  const rootRef = useRef(null);
  const startedRef = useRef(false);
  const [pct, setPct] = useState(0);

  const chars = Array.from(wordmark);
  const bootCmd = hud.bootCommand || "";
  const bootStatus = hud.bootStatus || "";
  const bootOnline = hud.bootOnline || "";

  useEffect(() => {
    if (!ready || startedRef.current) return;
    startedRef.current = true;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      setPct(100);
      onRevealStart?.();
      onComplete?.();
      return;
    }

    const counter = { val: 0 };
    const tl = gsap.timeline();

    tl.to(counter, {
      val: 100,
      duration: 0.72,
      ease: "power2.inOut",
      onUpdate: () => setPct(Math.round(counter.val)),
    });

    tl.call(() => {
      scrollTelemetry.cutFlash = 1.0;
      onRevealStart?.();
    });

    // Collapse boot HUD center with chromatic burst
    tl.to(
      rootRef.current?.querySelector(".boot-core"),
      {
        scale: 1.14,
        filter: "blur(10px)",
        autoAlpha: 0,
        duration: 0.22,
        ease: "power3.in",
      },
      "+=0.04"
    );

    // 7-Bar Alternating Horizontal Shutter Cut (KIRO shutter() signature)
    const bars = rootRef.current?.querySelectorAll(".boot-shutter-bar");
    if (bars?.length) {
      tl.to(
        bars,
        {
          scaleX: 0,
          duration: 0.36,
          stagger: 0.02,
          ease: "expo.inOut",
          onComplete: () => onComplete?.(),
        },
        "-=0.12"
      );
    } else {
      tl.call(() => onComplete?.());
    }

    return () => tl.kill();
  }, [ready, onRevealStart, onComplete]);

  const typedLen = Math.floor((pct / 100) * bootCmd.length);
  const visibleCmd = bootCmd.slice(0, typedLen);
  const isDone = pct >= 100;

  return (
    <div ref={rootRef} className="kiro-boot-loader portfolio-preloader">
      {/* 7 Alternating Shutter Bars */}
      <div className="boot-shutters" aria-hidden="true">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className={`boot-shutter-bar ${i % 2 === 0 ? "from-left" : "from-right"}`}
          />
        ))}
      </div>

      <div className="boot-core">
        {/* Polar Target Rings + Radial Speed Lines */}
        <svg
          className="boot-polar-svg"
          viewBox="0 0 600 600"
          aria-hidden="true"
        >
          <circle cx="300" cy="300" r="140" className="polar-ring" />
          <circle cx="300" cy="300" r="215" className="polar-ring dashed" />
          <circle cx="300" cy="300" r="275" className="polar-ring faint" />
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const x1 = 300 + Math.cos(a) * 165;
            const y1 = 300 + Math.sin(a) * 165;
            const x2 = 300 + Math.cos(a) * 290;
            const y2 = 300 + Math.sin(a) * 290;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="polar-ray"
              />
            );
          })}
        </svg>

        {/* KIRO sBoot Glyph Wireframe Boxes -> Solid Lock */}
        {chars.length > 0 && (
          <div className="boot-glyph-row">
            {chars.map((ch, idx) => {
              const threshold = ((idx + 1) / (chars.length + 1)) * 88;
              const locked = pct >= threshold;
              return (
                <div
                  key={idx}
                  className={`boot-glyph-cell ${locked ? "is-locked" : ""}`}
                >
                  <span className="glyph-index">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="glyph-char" data-char={ch}>
                    {ch}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Chromatic Terminal Command & Progress Telemetry */}
        <div className="boot-terminal">
          {bootCmd && (
            <p className="boot-cmd-line">
              <span>{visibleCmd}</span>
              <span className="boot-caret" />
            </p>
          )}

          <div className="boot-progress-track">
            <div
              className="boot-progress-fill"
              style={{ transform: `scaleX(${pct / 100})` }}
            />
          </div>

          <div className="boot-status-row">
            <span className={`boot-status-tag ${isDone ? "is-ok" : ""}`}>
              {isDone && bootOnline ? bootOnline : bootStatus}
            </span>
            <span className="boot-pct-num">
              {String(pct).padStart(3, "0")}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
