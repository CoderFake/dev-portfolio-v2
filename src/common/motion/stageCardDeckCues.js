import gsap from "gsap";
import {
  playBlueprintStage,
  playObliqueSlamStage,
  playRolodexDeckSwap,
  resetBlueprintStage,
  resetObliqueSlamStage,
} from "./stageCardUpperFx";
import {
  animateCardToSurfboardExit,
  cleanupHorizonStage,
  playChronoVaultStage,
  playHorizonStage,
  playMonolithStage,
  resetChronoVaultStage,
  resetHorizonStage,
  resetMonolithStage,
} from "./stageCardLowerFx";

export { playRolodexDeckSwap };

export function resetCardDeckPrimitives(sec, reducedMotion) {
  const cards = sec.querySelectorAll(".fx-card");
  const badges = sec.querySelectorAll(".fx-badge");
  const bursts = sec.querySelectorAll(".fx-burst");
  const glows = sec.querySelectorAll(".badge-boom-glow");

  if (reducedMotion) {
    gsap.set([cards, badges], { clearProps: "all", autoAlpha: 1 });
    return;
  }

  if (badges.length) {
    gsap.set(badges, { autoAlpha: 0, scale: 0.14, x: 0, y: 8, skewX: 0 });
  }
  if (glows.length) {
    gsap.set(glows, { autoAlpha: 0, scale: 0.7 });
  }
  if (bursts.length) {
    gsap.set(bursts, { autoAlpha: 0, scale: 0.22 });
  }

  const stages = sec.querySelectorAll(".fx-card-stage");
  stages.forEach((stage) => {
    const mode = stage.dataset.cardFx || "oblique-slam";
    if (mode === "blueprint") resetBlueprintStage(stage);
    else if (mode === "monolith-shutter") resetMonolithStage(stage);
    else if (mode === "chrono-vault") resetChronoVaultStage(stage);
    else if (mode === "horizon-extrude") resetHorizonStage(stage, sec);
    else resetObliqueSlamStage(stage);
  });
}

/**
 * Dispatches each scene's bespoke Cinema Card Entrance Choreography
 * so no two scenes share the same card motion physics.
 */
export function playCardDeckAndBadges(sec, targetTl = null, baseTime = 1.08) {
  if (!sec || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return null;
  }

  const tl = targetTl || gsap.timeline();
  const stages = sec.querySelectorAll(".fx-card-stage");

  stages.forEach((stage) => {
    const mode = stage.dataset.cardFx || "oblique-slam";
    if (mode === "blueprint") {
      playBlueprintStage(tl, sec, stage, baseTime);
    } else if (mode === "monolith-shutter") {
      playMonolithStage(tl, stage, baseTime);
    } else if (mode === "chrono-vault") {
      playChronoVaultStage(tl, stage, baseTime);
    } else if (mode === "horizon-extrude") {
      playHorizonStage(tl, sec, stage, baseTime);
    } else {
      playObliqueSlamStage(tl, sec, stage, baseTime);
    }
  });

  return tl;
}

/**
 * Matching per-variant card exit animations when leaving a scene
 */
export function appendCinemaCardExit(tl, sec) {
  const badges = sec.querySelectorAll(".fx-badge");
  const stages = sec.querySelectorAll(".fx-card-stage");

  if (badges.length) {
    tl.to(
      badges,
      {
        autoAlpha: 0,
        scale: 0.55,
        y: -4,
        duration: 0.24,
        stagger: { amount: 0.08 },
        ease: "power2.in",
      },
      0
    );
  }

  stages.forEach((stage) => {
    const mode = stage.dataset.cardFx || "oblique-slam";
    const cards = Array.from(stage.querySelectorAll(".fx-card"));
    if (!cards.length) return;

    if (mode === "blueprint") {
      tl.to(
        cards,
        {
          autoAlpha: 0,
          scale: 0.92,
          clipPath: "inset(44% 44% 44% 44% round 14px)",
          duration: 0.34,
          stagger: 0.04,
          ease: "power2.in",
        },
        0.03
      );
    } else if (mode === "monolith-shutter") {
      cards.forEach((card, idx) => {
        const up = idx % 2 === 0;
        tl.to(
          card,
          {
            autoAlpha: 0,
            y: up ? -34 : 34,
            clipPath: up
              ? "inset(0% 0% 100% 0% round 18px)"
              : "inset(100% 0% 0% 0% round 18px)",
            duration: 0.36,
            ease: "power2.in",
          },
          0.03 + idx * 0.04
        );
      });
    } else if (mode === "chrono-vault") {
      cards.forEach((card, idx) => {
        animateCardToSurfboardExit(tl, card, 0.02 + idx * 0.03);
      });
    } else if (mode === "horizon-extrude") {
      cleanupHorizonStage(stage);
      tl.to(
        cards,
        {
          autoAlpha: 0,
          y: -10,
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.3,
          stagger: 0.04,
          ease: "power2.in",
        },
        0.03
      );
    } else {
      tl.to(
        cards,
        {
          autoAlpha: 0,
          x: 20,
          y: -28,
          z: -75,
          rotationY: 22,
          rotationX: 14,
          scale: 0.92,
          duration: 0.38,
          stagger: 0.04,
          ease: "power2.in",
        },
        0.04
      );
    }
  });
}
