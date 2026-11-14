import React from "react";

const SPARK_ANGLES = [
  0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330,
];

/**
 * Status / Stack Badge with a 100% GPU-Composited 360-degree Mini-Firework Boom Burst (.fx-burst).
 * Animates ONLY transform (scale) + opacity on .fx-burst and .badge-boom-glow so zero CSS variable
 * recalculations or box-shadow repaints ever stall the main thread.
 */
export default function FireworkBadge({
  as = "span",
  className = "",
  children,
  ...rest
}) {
  const Tag = as;

  return (
    <Tag className={`fx-badge ${className}`.trim()} {...rest}>
      <span className="badge-boom-glow" aria-hidden="true" />
      <span className="fx-burst" aria-hidden="true">
        <span className="fx-burst-core" />
        <span className="fx-burst-ring" />
        {SPARK_ANGLES.map((deg, idx) => (
          <i
            key={deg}
            className={`fx-spark ${idx % 2 === 0 ? "is-gold" : "is-blue"}`}
            style={{ "--spark-angle": `${deg}deg` }}
          />
        ))}
      </span>
      <span className="fx-badge-content">{children}</span>
    </Tag>
  );
}
