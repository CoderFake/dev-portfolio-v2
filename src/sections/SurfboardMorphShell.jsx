import React, { forwardRef, useId } from "react";
import { SURF_MORPH_PATHS } from "./surfboardMorphPaths";

/**
 * Square-Framed Cyber Hoverboard ("Van Luot Khung Vuong") -> UI Element Morph Shell:
 * Converges at the Center Core ("Trong Tam"), shoots radially outward to Left / Right
 * with double square wireframe rails, 90-deg corner brackets & straight thruster wakes,
 * then expands its square hoverboard frame cleanly into ANY UI block (header, dock, card, rack).
 */
const SurfboardMorphShell = forwardRef(function SurfboardMorphShell(
  {
    dir = "left",
    tone = "gold",
    variant = "tall",
    className = "",
    bodyClassName = "",
    children,
    ...rest
  },
  ref
) {
  const rawId = useId().replace(/:/g, "");
  const clipId = `surf-clip-${rawId}`;
  const gradFillId = `surf-fill-${rawId}`;
  const gradStrokeId = `surf-stroke-${rawId}`;

  const isSlim = variant === "slim";
  const paths = SURF_MORPH_PATHS[isSlim ? "slim" : "tall"];
  const shootsLeft = dir === "left";
  const isGold = tone === "gold";

  const wakeFromX = shootsLeft ? 992 : 8;
  const wakeToX = shootsLeft ? 1360 : -360;
  const wakeMidX = shootsLeft ? 1240 : -240;

  const boxTop = isSlim ? 114 : 212;
  const boxH = isSlim ? 332 : 136;
  const boxBot = boxTop + boxH;
  const rail1Y = isSlim ? 228 : 262;
  const rail2Y = isSlim ? 332 : 298;
  const brkTop = isSlim ? 96 : 198;
  const brkBot = isSlim ? 464 : 362;
  const brkArmY = isSlim ? 76 : 46;

  return (
    <div
      ref={ref}
      data-surf-dir={dir}
      data-surf-variant={isSlim ? "slim" : "tall"}
      data-surf-clip-id={clipId}
      className={`surf-morph-shell is-${tone} ${className}`.trim()}
      {...rest}
    >
      <svg
        className="surf-morph-svg"
        viewBox="0 0 1000 560"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path className="surf-clip-path" d={paths.cardClip} />
          </clipPath>

          <linearGradient
            id={gradFillId}
            x1={shootsLeft ? "100%" : "0%"}
            y1="50%"
            x2={shootsLeft ? "0%" : "100%"}
            y2="50%"
          >
            <stop offset="0%" stopColor="rgba(10, 18, 38, 0.95)" />
            <stop
              offset="54%"
              stopColor={
                isGold ? "rgba(244, 140, 24, 0.82)" : "rgba(56, 189, 248, 0.82)"
              }
            />
            <stop offset="100%" stopColor="#fff8eb" />
          </linearGradient>

          <linearGradient id={gradStrokeId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f48c18" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#56b4ff" />
          </linearGradient>
        </defs>

        {/* Straight Geometric Thruster Wake Trails connecting back to the Center Core */}
        <g className="surf-wake-group" opacity="0">
          <line
            x1={wakeFromX}
            y1="280"
            x2={wakeToX}
            y2="280"
            stroke="#ffffff"
            strokeWidth="5"
            opacity="0.92"
          />
          <line
            x1={wakeFromX}
            y1={boxTop + 8}
            x2={wakeMidX}
            y2={boxTop + 8}
            stroke="#f48c18"
            strokeWidth="3.5"
            opacity="0.88"
          />
          <line
            x1={wakeFromX}
            y1={boxBot - 8}
            x2={wakeMidX}
            y2={boxBot - 8}
            stroke="#56b4ff"
            strokeWidth="3.5"
            opacity="0.88"
          />
          <rect
            x={shootsLeft ? 1008 : -64}
            y={boxTop + 18}
            width="56"
            height={Math.max(40, boxH - 36)}
            fill="none"
            stroke="#ffd48a"
            strokeWidth="2.5"
            opacity="0.74"
          />
        </g>

        {/* Morphing Square-Frame Hoverboard Hull & Neon Wireframe Rim */}
        <path
          className="surf-hull-fill"
          d={paths.cardSvg}
          fill={`url(#${gradFillId})`}
          opacity="0"
        />
        <path
          className="surf-hull-stroke"
          d={paths.cardSvg}
          fill="none"
          stroke={`url(#${gradStrokeId})`}
          strokeWidth="3.2"
          vectorEffect="non-scaling-stroke"
          opacity="0"
        />

        {/* Square-Frame ("Khung Vuong") Inner Deck Grid, Power Rails & 90-Deg Corner Brackets */}
        <g className="surf-deck-details" opacity="0">
          <rect
            x="32"
            y={boxTop}
            width="936"
            height={boxH}
            fill="none"
            stroke="#fff4dc"
            strokeWidth="2.2"
            opacity="0.88"
          />
          <line
            x1="56"
            y1={rail1Y}
            x2="944"
            y2={rail1Y}
            stroke="#56b4ff"
            strokeWidth="2.4"
            opacity="0.9"
          />
          <line
            x1="56"
            y1={rail2Y}
            x2="944"
            y2={rail2Y}
            stroke="#f48c18"
            strokeWidth="2.4"
            opacity="0.9"
          />

          {[220, 360, 500, 640, 780].map((rx) => (
            <line
              key={rx}
              x1={rx}
              y1={boxTop}
              x2={rx}
              y2={boxBot}
              stroke="rgba(255,255,255,0.48)"
              strokeWidth="2"
            />
          ))}

          <polyline
            points={`16,${brkTop + brkArmY} 16,${brkTop} 74,${brkTop}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="4.5"
          />
          <polyline
            points={`926,${brkTop} 984,${brkTop} 984,${brkTop + brkArmY}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="4.5"
          />
          <polyline
            points={`16,${brkBot - brkArmY} 16,${brkBot} 74,${brkBot}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="4.5"
          />
          <polyline
            points={`926,${brkBot} 984,${brkBot} 984,${brkBot - brkArmY}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="4.5"
          />
        </g>
      </svg>

      <div className={`surf-card-body ${bodyClassName}`.trim()}>{children}</div>
    </div>
  );
});

export default SurfboardMorphShell;
