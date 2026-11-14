import gsap from "gsap";

/**
 * 100% GPU-Composited Radial Mini-Firework Boom Badges:
 * Animates ONLY transform (scale, y) + opacity on badge, .badge-boom-glow, and .fx-burst!
 * Zero CSS custom-property recalculations or box-shadow repaints.
 */
export function triggerRadialFireworks(
  tl,
  badges,
  startTime,
  staggerStep = 0.046
) {
  badges.forEach((badge, bIdx) => {
    const burst = badge.querySelector(".fx-burst");
    const glow = badge.querySelector(".badge-boom-glow");
    const tb = startTime + bIdx * staggerStep;

    tl.fromTo(
      badge,
      { autoAlpha: 0, scale: 0.14, y: 8, x: 0, skewX: 0 },
      {
        autoAlpha: 1,
        scale: 1,
        y: 0,
        duration: 0.34,
        ease: "back.out(2.7)",
      },
      tb
    );

    if (glow) {
      tl.fromTo(
        glow,
        { autoAlpha: 0, scale: 0.7 },
        { autoAlpha: 1, scale: 1.08, duration: 0.16, ease: "power2.out" },
        tb
      );
      tl.to(
        glow,
        { autoAlpha: 0, scale: 1.25, duration: 0.32, ease: "power2.out" },
        tb + 0.16
      );
    }

    if (burst) {
      tl.fromTo(
        burst,
        { autoAlpha: 0, scale: 0.22 },
        {
          autoAlpha: 1,
          scale: 1.32,
          duration: 0.18,
          ease: "power2.out",
        },
        tb + 0.01
      );
      tl.to(
        burst,
        {
          autoAlpha: 0,
          scale: 1.85,
          duration: 0.28,
          ease: "power2.out",
        },
        tb + 0.19
      );
    }
  });
}

/**
 * Variant 1: Orthographic Quadrant Iris
 */
export function resetBlueprintStage(stage) {
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  cards.forEach((card, idx) => {
    const pullX = idx % 2 === 0 ? 22 : -22;
    const pullY = idx < 2 ? 14 : -14;
    gsap.set(card, {
      autoAlpha: 0,
      x: pullX,
      y: pullY,
      scale: 0.94,
      clipPath: "inset(44% 44% 44% 44% round 14px)",
    });
  });
}

export function playBlueprintStage(tl, sec, stage, baseTime) {
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  const badges = Array.from(sec.querySelectorAll(".fx-badge"));
  const order = cards.length === 4 ? [0, 1, 3, 2] : cards.map((_, i) => i);

  order.forEach((cardIdx, step) => {
    const card = cards[cardIdx];
    if (!card) return;
    const t0 = baseTime + step * 0.09;
    tl.to(
      card,
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0% round 14px)",
        duration: 0.48,
        ease: "expo.out",
      },
      t0
    );
    tl.set(card, { clipPath: "none" }, t0 + 0.5);
  });

  if (badges.length) {
    triggerRadialFireworks(tl, badges, baseTime + 0.26, 0.046);
  }
}

/**
 * Variant 2A (Scene 02 About 2x2 Metrics & 3D Slam Decks):
 * Butter-Smooth 60fps/120fps GPU-Only 3D Card Choreography:
 *   - Continuous 3D Oblique Drop & Slam-Down Flat onto Z=0 (rotX: 40->0, rotY: -30->0, z: 140->0)
 *   - Overlapping Horizontal Table-Pivot Straight-On (rotZ: -18->0, x: -18->0) with ZERO mid-air pause
 *   - Pure GPU .card-slam-flash opacity pulse on flat impact
 *   - Synchronized 12-Spark Boom Badges firing alongside the camera zoom!
 */
export function getObliquePose(idx, total) {
  const cols =
    total >= 6 ? 3 : total === 4 ? 2 : Math.max(1, Math.min(3, total));
  const col = idx % cols;
  const row = Math.floor(idx / cols);
  const centerCol = (cols - 1) * 0.5;
  const colDelta = col - centerCol;
  const flatYaw = col === 0 ? -19 : -15;

  return {
    x: colDelta * 22 - 22,
    y: -38 - row * 14,
    z: 142 - row * 14 + Math.abs(colDelta) * 16,
    rotationY: -32 + col * 6,
    rotationX: 40 - row * 4,
    rotationZ: flatYaw - 3,
    flatX: -18 + col * 4,
    flatYaw,
  };
}

export function resetObliqueSlamStage(stage) {
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  cards.forEach((card, idx) => {
    const p = getObliquePose(idx, cards.length);
    const flash = card.querySelector(".card-slam-flash");
    if (flash) gsap.set(flash, { autoAlpha: 0 });
    gsap.set(card, {
      autoAlpha: 0,
      x: p.x,
      y: p.y,
      z: p.z,
      rotationY: p.rotationY,
      rotationX: p.rotationX,
      rotationZ: p.rotationZ,
      scale: 0.92,
      transformOrigin: "50% 55%",
    });
  });
}

export function playObliqueSlamStage(tl, sec, stage, baseTime) {
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  const badges = Array.from((sec || stage).querySelectorAll(".fx-badge"));

  cards.forEach((card, idx) => {
    const p = getObliquePose(idx, cards.length);
    const flash = card.querySelector(".card-slam-flash");
    const t0 = baseTime + idx * 0.095;

    // Fast GPU fade-in so the 3D oblique card is immediately visible in mid-air
    tl.fromTo(
      card,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.14, ease: "power2.out" },
      t0
    );

    // Beat 1: Continuous 3D drop & slam down flat onto Z=0 plane (rotX -> 0, rotY -> 0, z -> 0)
    // while still angled horizontally (rotationZ = p.flatYaw)
    tl.fromTo(
      card,
      {
        x: p.x,
        y: p.y,
        z: p.z,
        rotationY: p.rotationY,
        rotationX: p.rotationX,
        rotationZ: p.rotationZ,
        scale: 0.92,
      },
      {
        x: p.flatX,
        y: 0,
        z: 0,
        rotationY: 0,
        rotationX: 0,
        rotationZ: p.flatYaw,
        scale: 1.025,
        duration: 0.34,
        ease: "power2.inOut",
      },
      t0
    );

    if (flash) {
      tl.fromTo(
        flash,
        { autoAlpha: 0 },
        { autoAlpha: 0.95, duration: 0.14, ease: "power2.in" },
        t0 + 0.2
      );
      tl.to(
        flash,
        { autoAlpha: 0, duration: 0.36, ease: "power2.out" },
        t0 + 0.34
      );
    }

    // Beat 2: Seamless horizontal table-pivot into straight-on view (rotZ -> 0, x -> 0)
    tl.to(
      card,
      {
        x: 0,
        rotationZ: 0,
        scale: 1,
        duration: 0.46,
        ease: "expo.out",
      },
      t0 + 0.32
    );
  });

  if (badges.length) {
    triggerRadialFireworks(tl, badges, baseTime + 0.16, 0.038);
  }
}

/**
 * Variant 2B: Crisp 3D Top-Hinge Rolodex Flip-Cascade
 */
export function playRolodexDeckSwap(stageEl) {
  if (!stageEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return null;
  }
  const cards = Array.from(stageEl.querySelectorAll(".fx-card"));
  const badges = Array.from(stageEl.querySelectorAll(".fx-badge"));
  const tl = gsap.timeline();

  cards.forEach((card, idx) => {
    const t0 = idx * 0.075;
    tl.fromTo(
      card,
      {
        autoAlpha: 0,
        x: 0,
        y: -24,
        z: -68,
        rotationX: -72,
        rotationY: ((idx % 3) - 1) * 7,
        rotationZ: 0,
        scale: 0.94,
        transformOrigin: "50% 0%",
      },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        z: 0,
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        scale: 1,
        duration: 0.54,
        ease: "back.out(1.35)",
      },
      t0
    );
  });

  if (badges.length) {
    triggerRadialFireworks(tl, badges, 0.22, 0.038);
  }

  return tl;
}
