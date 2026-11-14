import gsap from "gsap";
import { CIPHER_GLYPHS } from "../common/motion/stageTextTransitions";

/**
 * 8-Vertex Angular Square-Frame Hoverboard ("Van Luot Khung Vuong") -> Card Polygon:
 * Supports both "tall" cards/racks and "slim" headers/docks so ALL 7 elements in
 * Scene 05 share uniform, razor-sharp Square-Frame Hoverboard proportions in flight.
 */
const BOARD_PTS_TALL = [
  [16, 194],
  [4, 208],
  [4, 352],
  [16, 366],
  [984, 366],
  [996, 352],
  [996, 208],
  [984, 194],
];

const BOARD_PTS_SLIM = [
  [14, 88],
  [4, 110],
  [4, 450],
  [14, 472],
  [986, 472],
  [996, 450],
  [996, 110],
  [986, 88],
];

const CARD_PTS = [
  [10, 2],
  [2, 10],
  [2, 550],
  [10, 558],
  [990, 558],
  [998, 550],
  [998, 10],
  [990, 2],
];

function buildPolyPath(pts, scaleX = 1, scaleY = 1, decimals = 1) {
  const fmt = ([x, y]) =>
    `${(x * scaleX).toFixed(decimals)} ${(y * scaleY).toFixed(decimals)}`;
  let d = `M ${fmt(pts[0])}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${fmt(pts[i])}`;
  }
  return `${d} Z`;
}

export const SURF_MORPH_PATHS = {
  tall: {
    boardSvg: buildPolyPath(BOARD_PTS_TALL, 1, 1, 1),
    cardSvg: buildPolyPath(CARD_PTS, 1, 1, 1),
    boardClip: buildPolyPath(BOARD_PTS_TALL, 1 / 1000, 1 / 560, 4),
    cardClip: buildPolyPath(CARD_PTS, 1 / 1000, 1 / 560, 4),
  },
  slim: {
    boardSvg: buildPolyPath(BOARD_PTS_SLIM, 1, 1, 1),
    cardSvg: buildPolyPath(CARD_PTS, 1, 1, 1),
    boardClip: buildPolyPath(BOARD_PTS_SLIM, 1 / 1000, 1 / 560, 4),
    cardClip: buildPolyPath(CARD_PTS, 1 / 1000, 1 / 560, 4),
  },
};

/**
 * Transform-immune layout measurement using offsetLeft/offsetTop up to .fx-card-stage:
 * Places EVERY single element of Scene 05 at the exact same Center Singularity ("Trong Tam")
 * before shooting radially outward to the Left and Right sides!
 */
export function computeCenterCoreOffset(shellEl, outDir = "left", compact = false) {
  const stage = shellEl?.closest(".fx-card-stage");
  if (!shellEl || !stage) {
    return { fromX: outDir === "left" ? 280 : -280, fromY: 0 };
  }

  let left = 0;
  let top = 0;
  let cur = shellEl;
  while (cur && cur !== stage) {
    left += cur.offsetLeft || 0;
    top += cur.offsetTop || 0;
    cur = cur.offsetParent;
  }

  const elCx = left + (shellEl.offsetWidth || 320) * 0.5;
  const elCy = top + (shellEl.offsetHeight || 120) * 0.5;
  const stageCx = (stage.clientWidth || 1280) * 0.5;
  const stageCy = (stage.clientHeight || 520) * 0.52;

  const isDesktop = typeof window !== "undefined" && window.innerWidth >= 960;
  const scale = compact ? 0.76 : 1;

  if (!isDesktop) {
    const outSign = outDir === "left" ? -1 : 1;
    return {
      fromX: Math.round(-outSign * 94 * scale),
      fromY: Math.round((stageCy - elCy) * 0.65 * scale),
    };
  }

  return {
    fromX: Math.round((stageCx - elCx) * scale),
    fromY: Math.round((stageCy - elCy) * scale),
  };
}

export function querySurfShellNodes(shellEl) {
  if (!shellEl) return null;
  return {
    clipPathNode: shellEl.querySelector(".surf-clip-path"),
    hullFill: shellEl.querySelector(".surf-hull-fill"),
    hullStroke: shellEl.querySelector(".surf-hull-stroke"),
    deckDetails: shellEl.querySelector(".surf-deck-details"),
    wakeGroup: shellEl.querySelector(".surf-wake-group"),
    bodyWrap: shellEl.querySelector(".surf-card-body"),
    kinWords: shellEl.querySelectorAll(".surf-kin-word"),
    kinDecodes: shellEl.querySelectorAll(".surf-kin-decode"),
    kinChips: shellEl.querySelectorAll(".surf-kin-chip"),
    kinWipes: shellEl.querySelectorAll(".surf-kin-wipe"),
    badges: shellEl.querySelectorAll(".fx-badge"),
  };
}

export function pulseCoreNexus(stageEl, tl = null, startTime = 0, compact = false) {
  const nexus = stageEl?.querySelector(".journey-core-nexus");
  if (!nexus) return;
  const sqOuter = nexus.querySelector(".nexus-sq-outer");
  const sqInner = nexus.querySelector(".nexus-sq-inner");
  const beam = nexus.querySelector(".nexus-flare-line");
  const targetTl = tl || gsap.timeline();
  const impDur = compact ? 0.08 : 0.14;

  if (sqOuter) {
    targetTl
      .fromTo(
        sqOuter,
        { autoAlpha: 0, scale: compact ? 1.6 : 2.4, rotation: -45 },
        { autoAlpha: 1, scale: 0.32, rotation: 0, duration: impDur, ease: "power2.in" },
        startTime
      )
      .to(
        sqOuter,
        { autoAlpha: 0, scale: 2.05, rotation: 18, duration: 0.36, ease: "expo.out" },
        startTime + impDur
      );
  }

  if (sqInner) {
    targetTl
      .fromTo(
        sqInner,
        { autoAlpha: 0, scale: compact ? 1.4 : 1.95, rotation: 90 },
        { autoAlpha: 1, scale: 0.38, rotation: 45, duration: impDur, ease: "power2.in" },
        startTime
      )
      .to(
        sqInner,
        { autoAlpha: 0, scale: 1.65, rotation: 45, duration: 0.32, ease: "expo.out" },
        startTime + impDur
      );
  }

  if (beam) {
    targetTl
      .fromTo(
        beam,
        { autoAlpha: 0, scaleX: 0.04, scaleY: 1.7 },
        { autoAlpha: 1, scaleX: compact ? 0.95 : 1.42, scaleY: 1, duration: 0.22, ease: "expo.out" },
        startTime + impDur * 0.85
      )
      .to(
        beam,
        { autoAlpha: 0, scaleX: 1.6, scaleY: 0.2, duration: 0.24, ease: "power2.out" },
        startTime + impDur + 0.15
      );
  }
}

export function setSurfboardFlightPose(shellEl, outDir) {
  const n = querySurfShellNodes(shellEl);
  if (!n) return;
  const resolvedDir = outDir || shellEl.dataset.surfDir || "left";
  const variant = shellEl.dataset.surfVariant === "slim" ? "slim" : "tall";
  const paths = SURF_MORPH_PATHS[variant];
  const { fromX, fromY } = computeCenterCoreOffset(shellEl, resolvedDir, false);
  const outSign = resolvedDir === "left" ? -1 : 1;
  const clipId = shellEl.dataset.surfClipId;

  gsap.set(shellEl, {
    autoAlpha: 0,
    x: fromX - outSign * 34,
    y: fromY * 0.88,
    z: -380,
    rotationX: 56,
    rotationY: outSign * 32,
    rotationZ: outSign * 6,
    skewX: outSign * 14,
    scaleX: 0.08,
    scaleY: variant === "slim" ? 0.28 : 0.14,
    transformOrigin: "50% 50%",
  });

  if (n.clipPathNode) gsap.set(n.clipPathNode, { attr: { d: paths.boardClip } });
  if (n.hullFill) gsap.set(n.hullFill, { attr: { d: paths.boardSvg }, autoAlpha: 0.96 });
  if (n.hullStroke) gsap.set(n.hullStroke, { attr: { d: paths.boardSvg }, autoAlpha: 1 });
  if (n.deckDetails) {
    gsap.set(n.deckDetails, { autoAlpha: 1, scaleX: 1, scaleY: 1, svgOrigin: "500 280" });
  }
  if (n.wakeGroup) gsap.set(n.wakeGroup, { autoAlpha: 0, scaleX: 0.4 });
  if (n.bodyWrap) {
    gsap.set(n.bodyWrap, {
      autoAlpha: 0.03,
      clipPath: clipId ? `url(#${clipId})` : "none",
    });
  }
  const hiddenTargets = [n.kinWords, n.kinDecodes, n.kinChips, n.kinWipes, n.badges];
  hiddenTargets.forEach((list) => {
    if (list.length) gsap.set(list, { autoAlpha: 0 });
  });
}

export function animateSurfboardToCard(tl, shellEl, opts = {}) {
  const resolvedDir = opts.outDir || shellEl?.dataset?.surfDir || "left";
  const { startTime = 0, compact = false } = opts;
  const n = querySurfShellNodes(shellEl);
  if (!n) return tl;

  const variant = shellEl.dataset.surfVariant === "slim" ? "slim" : "tall";
  const paths = SURF_MORPH_PATHS[variant];
  const { fromX, fromY } = computeCenterCoreOffset(shellEl, resolvedDir, compact);
  const outSign = resolvedDir === "left" ? -1 : 1;
  const aimZ = Math.max(-14, Math.min(14, (-fromY / 180) * outSign * 8));
  const clipId = shellEl.dataset.surfClipId;

  const convergeDur = compact ? 0.08 : 0.13;
  const shootStart = startTime + convergeDur;
  const shootDur = compact ? 0.44 : 0.52;
  const morphStart = shootStart + (compact ? 0.15 : 0.22);
  const morphDur = compact ? 0.38 : 0.44;
  const midScaleY = variant === "slim" ? 0.64 : compact ? 0.42 : 0.35;

  // Beat 1: Converge ("Hoi Tu") tightly into the single Center Core ("Trong Tam")
  tl.fromTo(
    shellEl,
    {
      autoAlpha: 0,
      x: fromX - outSign * 34,
      y: fromY * 0.88,
      z: compact ? -220 : -380,
      rotationX: 56,
      rotationY: outSign * 32,
      rotationZ: aimZ * 1.15,
      skewX: outSign * 14,
      scaleX: 0.08,
      scaleY: variant === "slim" ? 0.28 : 0.14,
    },
    {
      autoAlpha: 1,
      x: fromX,
      y: fromY,
      z: compact ? -120 : -190,
      rotationX: 48,
      rotationY: outSign * 26,
      rotationZ: aimZ,
      skewX: outSign * 13,
      scaleX: compact ? 0.36 : 0.26,
      scaleY: midScaleY,
      duration: convergeDur,
      ease: "power2.in",
    },
    startTime
  );

  // Beat 2: Square-Framed Hoverboard ("Van Luot Khung Vuong") shoots OUTWARD to Left / Right
  tl.to(
    shellEl,
    {
      x: 0,
      y: 0,
      z: 0,
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      skewX: 0,
      scaleX: 1,
      scaleY: 1,
      duration: shootDur,
      ease: "expo.out",
    },
    shootStart
  );

  if (n.wakeGroup) {
    tl.fromTo(
      n.wakeGroup,
      { autoAlpha: 1, scaleX: 1.45, x: -outSign * 28 },
      { autoAlpha: 0, scaleX: 0.25, x: 0, duration: shootDur * 0.78, ease: "power2.out" },
      shootStart
    );
  }

  // Beat 3: Angular Square-Frame Hoverboard expands smoothly into its UI Element
  if (n.clipPathNode) {
    tl.fromTo(
      n.clipPathNode,
      { attr: { d: paths.boardClip } },
      { attr: { d: paths.cardClip }, duration: morphDur, ease: "expo.inOut" },
      morphStart
    );
  }

  if (n.hullFill) {
    tl.fromTo(
      n.hullFill,
      { attr: { d: paths.boardSvg }, autoAlpha: 0.95 },
      { attr: { d: paths.cardSvg }, autoAlpha: 0, duration: morphDur, ease: "expo.inOut" },
      morphStart
    );
  }

  if (n.hullStroke) {
    tl.fromTo(
      n.hullStroke,
      { attr: { d: paths.boardSvg }, autoAlpha: 1 },
      { attr: { d: paths.cardSvg }, autoAlpha: 0.92, duration: morphDur, ease: "expo.inOut" },
      morphStart
    ).to(
      n.hullStroke,
      { autoAlpha: 0, duration: 0.2, ease: "power2.out" },
      morphStart + morphDur * 0.78
    );
  }

  if (n.deckDetails) {
    tl.fromTo(
      n.deckDetails,
      { autoAlpha: 1, scaleY: 1, svgOrigin: "500 280" },
      {
        autoAlpha: 0,
        scaleY: variant === "slim" ? 1.22 : 1.75,
        svgOrigin: "500 280",
        duration: morphDur * 0.7,
        ease: "power2.inOut",
      },
      morphStart + 0.02
    );
  }

  if (n.bodyWrap) {
    tl.fromTo(
      n.bodyWrap,
      { autoAlpha: 0.04, clipPath: clipId ? `url(#${clipId})` : "none" },
      {
        autoAlpha: 1,
        duration: morphDur * 0.78,
        ease: "power2.out",
        onComplete: () => gsap.set(n.bodyWrap, { clearProps: "clipPath" }),
      },
      morphStart + 0.06
    );
  }

  // Beat 4: Kinetic Typography Reveal inside the newly formed Square-Frame Element
  const textT0 = morphStart + 0.11;
  if (n.badges.length) {
    tl.fromTo(
      n.badges,
      { autoAlpha: 0, scale: 0.3, x: -8 },
      { autoAlpha: 1, scale: 1, x: 0, duration: 0.34, ease: "back.out(2.3)" },
      textT0 - 0.03
    );
  }
  if (n.kinWords.length) {
    tl.fromTo(
      n.kinWords,
      { autoAlpha: 0, scaleY: 1.9, scaleX: 0.42, skewX: -20, yPercent: 46 },
      {
        autoAlpha: 1,
        scaleY: 1,
        scaleX: 1,
        skewX: 0,
        yPercent: 0,
        duration: 0.44,
        stagger: 0.026,
        ease: "back.out(1.75)",
      },
      textT0
    );
  }

  if (n.kinDecodes.length) {
    n.kinDecodes.forEach((node) => {
      const targetText = node.dataset.text || node.textContent || "";
      const proxy = { p: 0 };
      tl.fromTo(
        node,
        { autoAlpha: 0, x: -10 },
        { autoAlpha: 1, x: 0, duration: 0.26, ease: "power2.out" },
        textT0 + 0.03
      );
      tl.to(
        proxy,
        {
          p: 1,
          duration: 0.36,
          ease: "none",
          onUpdate: () => {
            const keep = Math.floor(proxy.p * targetText.length);
            let out = targetText.slice(0, keep);
            const tick = Math.floor(performance.now() * 0.04);
            for (let i = keep; i < targetText.length; i++) {
              const ch = targetText[i];
              out += ch === " " ? " " : CIPHER_GLYPHS[(tick + i * 7) % CIPHER_GLYPHS.length];
            }
            node.textContent = out;
          },
          onComplete: () => {
            node.textContent = targetText;
          },
        },
        textT0 + 0.03
      );
    });
  }

  if (n.kinChips.length) {
    tl.fromTo(
      n.kinChips,
      { autoAlpha: 0, scaleX: 0.25, scaleY: 1.5, skewX: -18 },
      { autoAlpha: 1, scaleX: 1, scaleY: 1, skewX: 0, duration: 0.34, stagger: 0.032, ease: "back.out(1.8)" },
      textT0 + 0.07
    );
  }

  if (n.kinWipes.length) {
    tl.fromTo(
      n.kinWipes,
      { autoAlpha: 0, clipPath: "polygon(0% 0%, 0% 0%, -14% 100%, 0% 100%)", x: -10 },
      {
        autoAlpha: 1,
        clipPath: "polygon(0% 0%, 114% 0%, 100% 100%, 0% 100%)",
        x: 0,
        duration: 0.44,
        ease: "expo.out",
        onComplete: () => gsap.set(n.kinWipes, { clearProps: "clipPath" }),
      },
      textT0 + 0.09
    );
  }

  return tl;
}

export function animateCardToSurfboardExit(tl, shellEl, startTime = 0) {
  const outDir = shellEl?.dataset?.surfDir || "left";
  const variant = shellEl?.dataset?.surfVariant === "slim" ? "slim" : "tall";
  const paths = SURF_MORPH_PATHS[variant];
  const outSign = outDir === "left" ? -1 : 1;
  const clipId = shellEl?.dataset?.surfClipId;
  const n = querySurfShellNodes(shellEl);
  if (!n) return tl;

  if (n.bodyWrap && clipId) {
    tl.set(n.bodyWrap, { clipPath: `url(#${clipId})` }, startTime);
  }
  if (n.clipPathNode) {
    tl.to(n.clipPathNode, { attr: { d: paths.boardClip }, duration: 0.2, ease: "power2.in" }, startTime);
  }
  if (n.hullFill) {
    tl.to(n.hullFill, { attr: { d: paths.boardSvg }, autoAlpha: 0.88, duration: 0.18, ease: "power2.in" }, startTime);
  }
  if (n.hullStroke) {
    tl.to(n.hullStroke, { attr: { d: paths.boardSvg }, autoAlpha: 1, duration: 0.18, ease: "power2.in" }, startTime);
  }
  tl.to(
    shellEl,
    {
      autoAlpha: 0,
      x: outSign * 260,
      y: -18,
      z: -160,
      rotationX: 46,
      rotationY: outSign * 28,
      skewX: outSign * 14,
      scaleY: variant === "slim" ? 0.78 : 0.56,
      duration: 0.28,
      ease: "power2.in",
    },
    startTime + 0.02
  );
  return tl;
}
