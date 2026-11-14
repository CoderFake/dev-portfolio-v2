import React, { useEffect, useMemo, useState } from "react";
import gsap from "gsap";

const CIPHER_GLYPHS = "01/_X#Δ+·=*";

function splitGraphemes(str) {
  if (!str) return [];
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(seg.segment(str), (s) => s.segment);
  }
  return Array.from(str);
}

/**
 * Telemetry eyebrow that runs a Unicode-safe glyph-decode sweep whenever `active` turns true.
 */
export default function ScrambleEyebrow({ text, active = false, className = "" }) {
  const graphemes = useMemo(() => splitGraphemes(text || ""), [text]);
  const [displayText, setDisplayText] = useState(text || "");

  useEffect(() => {
    setDisplayText(text || "");
  }, [text]);

  useEffect(() => {
    if (!active || !graphemes.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayText(text || "");
      return;
    }

    const state = { p: 0 };
    const tween = gsap.to(state, {
      p: 1,
      duration: 0.96,
      ease: "power2.out",
      onUpdate: () => {
        const revealCount = Math.floor(state.p * graphemes.length);
        const next = graphemes
          .map((ch, idx) => {
            if (ch === " " || idx < revealCount) return ch;
            if (idx > revealCount + 5) return "·";
            const gIdx =
              (idx * 7 + Math.floor(state.p * 42)) % CIPHER_GLYPHS.length;
            return CIPHER_GLYPHS[gIdx];
          })
          .join("");
        setDisplayText(next);
      },
      onComplete: () => setDisplayText(text || ""),
    });

    return () => tween.kill();
  }, [active, graphemes, text]);

  if (!text) return null;

  return (
    <p className={`mono-eyebrow eyebrow-kinetic ${className}`}>
      <span className="eyebrow-dot" aria-hidden="true" />
      <span>{displayText}</span>
    </p>
  );
}
