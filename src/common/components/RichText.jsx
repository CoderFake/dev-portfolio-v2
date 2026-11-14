import React, { useMemo } from "react";

/**
 * Parses inline `**bold**` segments from JSON strings.
 * When `animate` is true, wraps words in `.km-copy-mask > .km-copy-word`
 * for stage-choreographed optical blur-fade reveals.
 */
export default function RichText({ text, animate = false }) {
  const tokens = useMemo(() => {
    if (!text || typeof text !== "string") return [];
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    const out = [];
    let currentSegments = [];

    const flushWord = () => {
      if (currentSegments.length > 0) {
        out.push({ type: "word", segments: currentSegments });
        currentSegments = [];
      }
    };

    parts.forEach((part) => {
      if (!part) return;
      const isBold =
        part.startsWith("**") && part.endsWith("**") && part.length > 4;
      const raw = isBold ? part.slice(2, -2) : part;
      const chunks = raw.split(/(\s+)/);
      chunks.forEach((chunk) => {
        if (!chunk) return;
        if (/^\s+$/.test(chunk)) {
          flushWord();
          out.push({ type: "space", value: chunk });
        } else {
          currentSegments.push({ text: chunk, bold: isBold });
        }
      });
    });
    flushWord();
    return out;
  }, [text]);

  if (!tokens.length) return null;

  if (!animate) {
    return (
      <>
        {tokens.map((tok, i) =>
          tok.type === "space" ? (
            <React.Fragment key={i}>{tok.value}</React.Fragment>
          ) : (
            <React.Fragment key={i}>
              {tok.segments.map((seg, j) =>
                seg.bold ? (
                  <strong key={j}>{seg.text}</strong>
                ) : (
                  <React.Fragment key={j}>{seg.text}</React.Fragment>
                )
              )}
            </React.Fragment>
          )
        )}
      </>
    );
  }

  return (
    <span className="km-copy-root">
      {tokens.map((tok, i) => {
        if (tok.type === "space") {
          return <React.Fragment key={i}>{tok.value}</React.Fragment>;
        }
        return (
          <span key={i} className="km-copy-mask">
            <span className="km-copy-word">
              {tok.segments.map((seg, j) =>
                seg.bold ? (
                  <strong key={j} className="km-kw-pill">
                    {seg.text}
                  </strong>
                ) : (
                  <React.Fragment key={j}>{seg.text}</React.Fragment>
                )
              )}
            </span>
          </span>
        );
      })}
    </span>
  );
}
