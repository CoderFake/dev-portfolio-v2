import React, { useCallback, useRef } from "react";
import gsap from "gsap";
import { triggerStarshipManualSpin } from "../common/motion/heroStarshipCardFx";

const CX = 260;
const CY = 180;

// ONLY 2 Diagonal Point-Symmetric Opposite Corners:
// Front: Top-Left [1, 1] & Bottom-Right [-1, -1] (Top-Right & Bottom-Left stay 100% bare!)
// Back (rotated 180deg around Y): [-1, 1] & [1, -1] so 3D world corners match seamlessly!
const DIAG_FRONT = [
  [1, 1],
  [-1, -1],
];
const DIAG_BACK = [
  [-1, 1],
  [1, -1],
];

const mx = (x, sx) => CX + sx * (x - CX);
const my = (y, sy) => CY + sy * (y - CY);
const ptsToPath = (pts, sx, sy) =>
  pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"} ${mx(x, sx)} ${my(y, sy)}`)
    .join(" ");

const BUS_PRIMARY = [
  [196, 12],
  [142, 12],
  [134, 6],
  [36, 6],
  [6, 36],
  [6, 118],
  [12, 124],
  [12, 158],
];
const BUS_OUTER_SEG = [
  [112, 0],
  [31, 0],
  [0, 31],
  [0, 92],
];
const BUS_INNER_SEG = [
  [158, 19],
  [43, 19],
  [19, 43],
  [19, 110],
];
const BUS_FLOAT_HORIZ = [
  [244, 12],
  [212, 12],
];
const BUS_FLOAT_VERT = [
  [12, 174],
  [12, 200],
  [6, 206],
  [6, 222],
];
const CORNER_JUMPER = [
  [34, 34],
  [17, 17],
];

const PCB_VIAS = [
  [196, 12, 3.4, "gold"],
  [12, 158, 3.4, "cyan"],
  [112, 0, 2.5, "cyan"],
  [0, 92, 2.5, "gold"],
  [158, 19, 2.3, "cyan"],
  [19, 110, 2.3, "cyan"],
  [244, 12, 2.5, "cyan"],
  [212, 12, 2.5, "gold"],
  [12, 174, 2.4, "gold"],
  [6, 222, 2.5, "cyan"],
  [17, 17, 2.8, "gold"],
];

function PcbDiagonalSvg({ isBack = false }) {
  const pairs = isBack ? DIAG_BACK : DIAG_FRONT;
  const gradId = isBack ? "pcbDiagGradBack" : "pcbDiagGradFront";

  return (
    <svg
      className="starship-pcb-svg is-rect"
      viewBox="0 0 520 360"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#56b4ff" />
          <stop offset="50%" stopColor="#eaf6ff" />
          <stop offset="100%" stopColor="#f48c18" />
        </linearGradient>
      </defs>

      {isBack && (
        <polygon
          className="pcb-back-armor"
          points="16,14 484,14 506,36 506,346 36,346 14,324"
        />
      )}

      {pairs.map(([sx, sy], qi) => (
        <g key={qi} className="pcb-quad-group">
          <path
            className="pcb-trace-main"
            d={ptsToPath(BUS_PRIMARY, sx, sy)}
            stroke={`url(#${gradId})`}
          />
          <path className="pcb-trace-outer" d={ptsToPath(BUS_OUTER_SEG, sx, sy)} />
          <path className="pcb-trace-inner" d={ptsToPath(BUS_INNER_SEG, sx, sy)} />
          <path className="pcb-trace-float" d={ptsToPath(BUS_FLOAT_HORIZ, sx, sy)} />
          <path className="pcb-trace-float is-gold" d={ptsToPath(BUS_FLOAT_VERT, sx, sy)} />
          <path className="pcb-trace-jumper" d={ptsToPath(CORNER_JUMPER, sx, sy)} />

          {[56, 68, 80, 92].map((px) => (
            <line
              key={`hp-${px}`}
              x1={mx(px, sx)}
              y1={my(1, sy)}
              x2={mx(px, sx)}
              y2={my(6, sy)}
              className="pcb-ic-pin"
            />
          ))}
          {[54, 66, 78].map((py) => (
            <line
              key={`vp-${py}`}
              x1={mx(1, sx)}
              y1={my(py, sy)}
              x2={mx(6, sx)}
              y2={my(py, sy)}
              className="pcb-ic-pin is-gold"
            />
          ))}

          {PCB_VIAS.map(([vx, vy, r, tone], vi) => (
            <circle
              key={vi}
              cx={mx(vx, sx)}
              cy={my(vy, sy)}
              r={r}
              className={`pcb-via is-${tone}`}
            />
          ))}
        </g>
      ))}

      {isBack && (
        <g className="pcb-reactor-core">
          <circle cx="260" cy="180" r="66" className="reactor-ring-outer" />
          <circle cx="260" cy="180" r="40" className="reactor-ring-inner" />
          <polygon
            points="260,128 312,180 260,232 208,180"
            className="reactor-diamond"
          />
          <path
            className="reactor-traces"
            d="M 74 180 L 180 180 M 340 180 L 446 180 M 260 60 L 260 102 M 260 258 L 260 300"
          />
        </g>
      )}
    </svg>
  );
}

/* ==========================================================================
   MOBILE (< 768px): COMPACT CIRCULAR 2-ARC DISCONNECTED PCB ORBITAL RING
   Top-Left (188°..262°) & Bottom-Right (8°..82°) ONLY; other 2 quadrants open
   ========================================================================== */
const OC = 110;
const polar = (r, deg) => {
  const rad = (deg * Math.PI) / 180;
  return [
    +(OC + r * Math.cos(rad)).toFixed(2),
    +(OC + r * Math.sin(rad)).toFixed(2),
  ];
};

const arcSeg = (r, a0, a1) => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
};

const steppedOrbitalBus = (off) => {
  const [p0x, p0y] = polar(97, 188 + off);
  const [p1x, p1y] = polar(97, 204 + off);
  const [p2x, p2y] = polar(103, 210 + off);
  const [p3x, p3y] = polar(103, 240 + off);
  const [p4x, p4y] = polar(97, 246 + off);
  const [p5x, p5y] = polar(97, 262 + off);
  return [
    `M ${p0x} ${p0y}`,
    `A 97 97 0 0 1 ${p1x} ${p1y}`,
    `L ${p2x} ${p2y}`,
    `A 103 103 0 0 1 ${p3x} ${p3y}`,
    `L ${p4x} ${p4y}`,
    `A 97 97 0 0 1 ${p5x} ${p5y}`,
  ].join(" ");
};

const ORB_OFFSETS = [0, 180];
const ORB_VIAS = [
  [97, 188, 3.1, "gold"],
  [97, 262, 3.1, "cyan"],
  [92, 198, 2.3, "cyan"],
  [92, 252, 2.3, "gold"],
  [108, 215, 2.4, "cyan"],
  [108, 235, 2.4, "gold"],
  [97, 172, 2.3, "cyan"],
  [97, 180, 2.3, "gold"],
  [97, 270, 2.3, "gold"],
  [97, 278, 2.3, "cyan"],
];

function PcbOrbitalSvg({ isBack = false }) {
  const gradId = isBack ? "pcbOrbGradBack" : "pcbOrbGradFront";

  return (
    <svg
      className="starship-pcb-svg is-orbital"
      viewBox="0 0 220 220"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#56b4ff" />
          <stop offset="50%" stopColor="#eaf6ff" />
          <stop offset="100%" stopColor="#f48c18" />
        </linearGradient>
      </defs>

      {isBack && <circle cx="110" cy="110" r="91" className="pcb-back-armor" />}

      <g transform={isBack ? "translate(220 0) scale(-1 1)" : undefined}>
        {ORB_OFFSETS.map((off) => (
          <g key={off} className="pcb-orb-quad">
            <path
              className="pcb-trace-main"
              d={steppedOrbitalBus(off)}
              stroke={`url(#${gradId})`}
            />
            <path className="pcb-trace-inner" d={arcSeg(92, 198 + off, 252 + off)} />
            <path className="pcb-trace-outer" d={arcSeg(108, 215 + off, 235 + off)} />
            <path className="pcb-trace-float" d={arcSeg(97, 172 + off, 180 + off)} />
            <path className="pcb-trace-float is-gold" d={arcSeg(97, 270 + off, 278 + off)} />

            {[219, 224, 229, 233].map((deg) => {
              const [x1, y1] = polar(103, deg + off);
              const [x2, y2] = polar(107.5, deg + off);
              return (
                <line
                  key={deg}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className="pcb-ic-pin is-gold"
                />
              );
            })}

            {ORB_VIAS.map(([vr, vdeg, r, tone], vi) => {
              const [cx, cy] = polar(vr, vdeg + off);
              return (
                <circle
                  key={vi}
                  cx={cx}
                  cy={cy}
                  r={r}
                  className={`pcb-via is-${tone}`}
                />
              );
            })}
          </g>
        ))}
      </g>

      {isBack && (
        <g className="pcb-reactor-core">
          <circle cx="110" cy="110" r="46" className="reactor-ring-outer" />
          <circle cx="110" cy="110" r="27" className="reactor-ring-inner" />
          <polygon
            points="110,88 132,110 110,132 88,110"
            className="reactor-diamond"
          />
          <path
            className="reactor-traces"
            d="M 42 110 L 62 110 M 158 110 L 178 110 M 110 42 L 110 62 M 110 158 L 110 178"
          />
        </g>
      )}
    </svg>
  );
}

export default function StarshipAvatarPod({ avatarCard }) {
  const stageRef = useRef(null);
  const liftRef = useRef(null);

  const handlePointerMove = useCallback((e) => {
    const stage = stageRef.current;
    const lift = liftRef.current;
    if (!stage || !lift || stage.dataset.readyTilt !== "1") return;
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    gsap.to(lift, {
      rotationY: nx * 15,
      rotationX: -ny * 11,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    const lift = liftRef.current;
    if (!lift) return;
    gsap.to(lift, {
      rotationY: 0,
      rotationX: 0,
      duration: 0.5,
      ease: "expo.out",
      overwrite: "auto",
    });
  }, []);

  const handleSpinClick = useCallback(() => {
    if (stageRef.current) {
      triggerStarshipManualSpin(stageRef.current);
    }
  }, []);

  if (!avatarCard?.src) return null;

  return (
    <div
      ref={stageRef}
      className="starship-pod-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <button
        type="button"
        ref={liftRef}
        className="starship-pod-lift"
        onClick={handleSpinClick}
        aria-label={avatarCard.replaySpinAria || avatarCard.alt}
        data-cursor="115"
      >
        <span className="starship-thruster-plume" aria-hidden="true" />

        <div className="starship-pod-rotor">
          {/* FRONT FACE: Desktop 2-Corner Rect PCB / Mobile Circular 2-Arc Orbital PCB */}
          <div className="starship-face is-front">
            <PcbDiagonalSvg />
            <PcbOrbitalSvg />

            <div className="starship-screen-viewport">
              <div className="starship-standby-layer" aria-hidden="true">
                <div className="standby-radar-ring is-outer" />
                <div className="standby-radar-ring is-inner" />
                <span className="standby-crosshair" />
                <span className="standby-text">{avatarCard.standbyLabel}</span>
              </div>

              <div className="starship-photo-wrap">
                <img
                  src={avatarCard.src}
                  alt={avatarCard.alt || ""}
                  className="starship-avatar-img"
                  loading="eager"
                  decoding="async"
                />
                <span className="starship-holo-tint" aria-hidden="true" />
              </div>

              <span className="starship-scan-beam is-top" aria-hidden="true" />
              <span className="starship-scan-beam is-bot" aria-hidden="true" />
              <span className="starship-ignition-flash" aria-hidden="true" />

              <div className="starship-hud-bar starship-top-bar">
                <span className="starship-live-code">
                  <i className="starship-led" aria-hidden="true" />
                  {avatarCard.hudCode}
                </span>
              </div>

              <div className="starship-hud-bar starship-bot-bar">
                <span className="starship-pilot-id">{avatarCard.pilotLabel}</span>
                <span className="starship-lock-pill">{avatarCard.statusBadge}</span>
              </div>

              <div className="starship-glass-overlay" aria-hidden="true">
                <span className="starship-scanlines" />
                <span className="starship-glare" />
              </div>
            </div>
          </div>

          {/* BACK FACE: Matching 3D Reactor Core */}
          <div className="starship-face is-back" aria-hidden="true">
            <PcbDiagonalSvg isBack />
            <PcbOrbitalSvg isBack />
            <span className="starship-back-tag">{avatarCard.backCoreTag}</span>
          </div>
        </div>
      </button>
    </div>
  );
}
