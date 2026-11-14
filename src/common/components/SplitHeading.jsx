import React from "react";

/**
 * Multi-Mode KIRO / AE Agency Kinetic Text Transition Heading:
 * - "shutter-block": Solid Klein-blue/gold mask block wipe + kerning compression slam
 * - "split-slice":   KIRO DISORDER horizontal top/bottom 50% counter-shear + laser seam
 * - "cipher-decode": Zero-jitter sizer + per-character HUD cell + cyber glyph matrix lock
 * - "flip-3d":       3D mechanical prism drum rotateX flip per character
 */
export default function SplitHeading({
  as = "h2",
  segments = [],
  variant = "shutter-block",
  className = "",
  cursorSize = 140,
}) {
  const Tag = as;
  const validSegments = segments.filter((s) => s && s.text);

  if (!validSegments.length) return null;

  const renderWordByVariant = (word, outline, isLastInSeg, key) => {
    const toneCls = outline ? "text-outline km-outline-hover" : "text-filled";

    if (variant === "split-slice") {
      return (
        <span key={key} className="tx-slice-wrap">
          <span className={`tx-slice-sizer ${toneCls}`}>{word}</span>
          <span
            className={`tx-slice-half tx-slice-top ${toneCls}`}
            data-word={word}
            aria-hidden="true"
          >
            {word}
          </span>
          <span
            className={`tx-slice-half tx-slice-bot ${toneCls}`}
            data-word={word}
            aria-hidden="true"
          >
            {word}
          </span>
          <span className="tx-slice-laser" aria-hidden="true" />
        </span>
      );
    }

    if (variant === "cipher-decode") {
      const chars = Array.from(word);
      return (
        <span key={key} className="tx-cipher-word">
          {chars.map((ch, cIdx) => (
            <span key={cIdx} className="tx-cipher-cell">
              <span className={`tx-cipher-sizer ${toneCls}`}>{ch}</span>
              <span
                className={`tx-cipher-char ${toneCls}`}
                data-final={ch}
                data-word={ch}
                aria-hidden="true"
              >
                {ch}
              </span>
            </span>
          ))}
        </span>
      );
    }

    if (variant === "shape-morph") {
      const chars = Array.from(word);
      return (
        <span key={key} className="tx-morph-word">
          <span
            className={`tx-morph-prism ${outline ? "is-gold" : "is-cyan"}`}
            aria-hidden="true"
          />
          {chars.map((ch, cIdx) => (
            <span
              key={cIdx}
              className={`tx-morph-char ${toneCls}`}
              data-word={ch}
            >
              {ch}
            </span>
          ))}
        </span>
      );
    }

    if (variant === "flip-3d") {
      const chars = Array.from(word);
      return (
        <span key={key} className="tx-flip-word">
          {chars.map((ch, cIdx) => (
            <span key={cIdx} className="tx-flip-stage">
              <span className={`tx-flip-char ${toneCls}`} data-word={ch}>
                {ch}
              </span>
            </span>
          ))}
        </span>
      );
    }

    // Default "shutter-block": Klein-Blue/Solar-Gold Shutter Curtain Wipe + Tracking Slam
    return (
      <span key={key} className="tx-block-wrap">
        <span className={`tx-block-word ${toneCls}`} data-word={word}>
          {word}
          {!outline && isLastInSeg && (
            <span className="km-hl-sweep" aria-hidden="true" />
          )}
        </span>
        <span
          className={`tx-block-curtain ${outline ? "is-gold" : "is-blue"}`}
          aria-hidden="true"
        />
      </span>
    );
  };

  return (
    <Tag
      className={`usta-display-title km-heading tx-mode-${variant} ${className}`.trim()}
      data-cursor={cursorSize}
      data-tx-variant={variant}
    >
      {validSegments.map((seg, sIdx) => {
        const words = String(seg.text).trim().split(/\s+/).filter(Boolean);
        return (
          <React.Fragment key={sIdx}>
            {words.map((word, wIdx) => (
              <React.Fragment key={`${sIdx}-${wIdx}`}>
                {renderWordByVariant(
                  word,
                  Boolean(seg.outline),
                  wIdx === words.length - 1,
                  `${sIdx}-${wIdx}`
                )}{" "}
              </React.Fragment>
            ))}
            {seg.lineBreak && <br />}
          </React.Fragment>
        );
      })}
    </Tag>
  );
}
