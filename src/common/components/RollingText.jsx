import React from "react";

/**
 * Dual-layer 3D slot-machine rolling label on parent hover.
 * Uses pure GPU transforms with zero layout-bounds shift.
 */
export default function RollingText({ text, className = "" }) {
  if (!text) return null;

  return (
    <span className={`roll-wrap ${className}`}>
      <span className="roll-layer roll-primary">{text}</span>
      <span className="roll-layer roll-clone" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
